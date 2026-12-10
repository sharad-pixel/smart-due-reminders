import "../_shared/redactConsole.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCaller } from "../_shared/accessGuard.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

// The network address comes from the request itself, never from the caller's body,
// and locks apply only to that email from that address, so nobody can lock out someone else.
function requestIp(req: Request): string {
  return (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown').trim().slice(0, 64);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : '';
    const success = body?.success;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof success !== 'boolean') return json({ error: 'Invalid request' }, 400);
    const ip = requestIp(req);

    const { data: lock } = await admin.from('login_attempts').select('locked_until')
      .eq('email', email).eq('ip_address', ip).gt('locked_until', new Date().toISOString())
      .order('attempt_time', { ascending: false }).limit(1).maybeSingle();
    if (lock?.locked_until) {
      return json({ locked: true, message: 'Too many failed attempts. Please try again in a few minutes.' }, 429);
    }

    if (success) {
      // A success is only recorded for the signed-in owner of that email.
      const caller = await getCaller(req, admin);
      if (caller?.email?.toLowerCase() === email) {
        await admin.from('login_attempts').insert({ email, ip_address: ip, success: true, locked_until: null });
      }
      return json({ locked: false });
    }

    const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count } = await admin.from('login_attempts').select('id', { count: 'exact', head: true })
      .eq('email', email).eq('ip_address', ip).eq('success', false).gt('attempt_time', since);
    const attempts = count ?? 0;
    const lockedUntil = attempts >= 4 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
    const { error } = await admin.from('login_attempts').insert({ email, ip_address: ip, success: false, locked_until: lockedUntil });
    if (error) throw error;
    return json({ locked: false });
  } catch (error) {
    console.error('track-login-attempt failed:', error);
    return json({ error: 'Unable to process request' }, 500);
  }
});
