import { guardAdminClient, safeRedirect } from "../_shared/accessGuard.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { encryptToken } from "../_shared/tokenCrypto.ts";

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const clientId = Deno.env.get('GOOGLE_DRIVE_CLIENT_ID')!;
    const clientSecret = Deno.env.get('GOOGLE_DRIVE_CLIENT_SECRET')!;

    // Parse state to extract origin and userId
    let stateData: { userId?: string; origin?: string; nonce?: string } = {};
    let effectiveSiteUrl = 'https://recouply.ai';

    if (state) {
      try {
        stateData = JSON.parse(atob(state));
        console.log('[DRIVE-CALLBACK] State decoded:', JSON.stringify({ 
          userId: stateData.userId, 
          origin: stateData.origin 
        }));
        if (stateData.origin) {
          effectiveSiteUrl = new URL(safeRedirect(`${stateData.origin}/`, `${effectiveSiteUrl}/`)).origin;
        }
      } catch (parseErr) {
        console.error('[DRIVE-CALLBACK] Failed to parse state:', parseErr);
      }
    }

    if (error || !code || !state) {
      console.error('[DRIVE-CALLBACK] OAuth error or missing params:', { error, hasCode: !!code, hasState: !!state });
      const errUrl = `${effectiveSiteUrl}/data-center?drive_status=error&drive_message=${encodeURIComponent(error || 'Missing authorization code')}`;
      return Response.redirect(errUrl, 302);
    }

    const userId = stateData.userId;
    if (!userId) {
      console.error('[DRIVE-CALLBACK] No userId in state');
      const errUrl = `${effectiveSiteUrl}/data-center?drive_status=error&drive_message=${encodeURIComponent('Invalid state: missing user')}`;
      return Response.redirect(errUrl, 302);
    }

    // The state must carry an unused, unexpired nonce issued to this same user.
    {
      const guard = guardAdminClient();
      const { data: claimed } = await guard.from('oauth_states')
        .update({ used_at: new Date().toISOString() })
        .eq('provider', 'google_drive').eq('state', stateData.nonce ?? '').eq('user_id', userId)
        .is('used_at', null).gt('expires_at', new Date().toISOString())
        .select('id');
      if (!stateData.nonce || !claimed?.length) {
        const errUrl = `${effectiveSiteUrl}/data-center?drive_status=error&drive_message=${encodeURIComponent('Connection link expired. Please try again.')}`;
        return Response.redirect(errUrl, 302);
      }
    }

    const redirectUri = `${supabaseUrl}/functions/v1/google-drive-callback`;

    // Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      console.error('[DRIVE-CALLBACK] Token exchange failed:', tokenData);
      const errUrl = `${effectiveSiteUrl}/data-center?drive_status=error&drive_message=${encodeURIComponent('Token exchange failed: ' + (tokenData.error_description || tokenData.error || 'unknown'))}`;
      return Response.redirect(errUrl, 302);
    }

    console.log('[DRIVE-CALLBACK] Token exchange successful for user:', userId);

    const supabase = createClient(supabaseUrl, serviceKey);

    // Get user's org
    const { data: orgId } = await supabase.rpc('get_user_organization_id', { p_user_id: userId });

    // Encrypt tokens at rest
    const accessTokenEnc = await encryptToken(tokenData.access_token);
    const refreshTokenEnc = tokenData.refresh_token
      ? await encryptToken(tokenData.refresh_token)
      : null;

    // Upsert drive connection
    const { error: upsertError } = await supabase
      .from('drive_connections')
      .upsert({
        user_id: userId,
        organization_id: orgId,
        provider: 'google_drive',
        access_token: null,
        refresh_token: null,
        access_token_encrypted: accessTokenEnc,
        refresh_token_encrypted: refreshTokenEnc,
        token_expires_at: new Date(Date.now() + tokenData.expires_in * 1000).toISOString(),
        is_active: true,
      }, { onConflict: 'user_id' })
      .select();

    if (upsertError) {
      console.warn('[DRIVE-CALLBACK] Upsert failed, trying insert/update:', upsertError.message);
      const { error: insertError } = await supabase
        .from('drive_connections')
        .insert({
          user_id: userId,
          organization_id: orgId,
          provider: 'google_drive',
          access_token: null,
          refresh_token: null,
          access_token_encrypted: accessTokenEnc,
          refresh_token_encrypted: refreshTokenEnc,
          token_expires_at: new Date(Date.now() + tokenData.expires_in * 1000).toISOString(),
          is_active: true,
        });
      
      if (insertError) {
        const updatePayload: Record<string, unknown> = {
          access_token: null,
          access_token_encrypted: accessTokenEnc,
          token_expires_at: new Date(Date.now() + tokenData.expires_in * 1000).toISOString(),
          is_active: true,
          updated_at: new Date().toISOString(),
        };
        if (refreshTokenEnc) {
          updatePayload.refresh_token = null;
          updatePayload.refresh_token_encrypted = refreshTokenEnc;
        }
        await supabase
          .from('drive_connections')
          .update(updatePayload)
          .eq('user_id', userId);
      }
    }

    const redirectUrl = `${effectiveSiteUrl}/data-center?drive_status=success&drive_message=${encodeURIComponent('Google Drive connected successfully')}`;
    console.log('[DRIVE-CALLBACK] Success, redirecting to:', redirectUrl);
    return Response.redirect(redirectUrl, 302);
  } catch (err) {
    console.error('[DRIVE-CALLBACK] Unhandled error:', err);
    return Response.redirect(`https://recouply.ai/data-center?drive_status=error&drive_message=${encodeURIComponent(String(err))}`, 302);
  }
});
