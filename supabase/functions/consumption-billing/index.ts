import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'https://esm.sh/zod@3.23.8';
import { getCaller, guardAdminClient, jsonError } from '../_shared/accessGuard.ts';
import { validateProposedPrice } from './money.ts';

const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('summary') }).strict(),
  z.object({ action: z.literal('propose_price'), service_key: z.string().min(1).max(80), unit_price_usd: z.string().max(30) }).strict(),
]);
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonError(405, 'Method not allowed');
  try {
    const admin = guardAdminClient();
    const caller = await getCaller(req, admin);
    if (!caller || caller.isService) return jsonError(401, 'Sign in as a platform administrator');
    // Check platform authority using the caller's authenticated client, not a client flag.
    const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization')! } }, auth: { persistSession: false },
    });
    const { data: authorized, error: roleError } = await userClient.rpc('is_recouply_admin', { _user_id: caller.userId });
    if (roleError || authorized !== true) return jsonError(403, 'Platform administrator access required');
    const body = schema.safeParse(await req.json());
    if (!body.success) return jsonError(400, 'Invalid consumption management request');
    if (body.data.action === 'propose_price') {
      try { validateProposedPrice(body.data.unit_price_usd); } catch { return jsonError(400, 'Enter a USD price greater than zero and at most $100,000, with up to six decimal places'); }
      const { data: service, error: serviceError } = await admin.from('consumption_services').select('service_key').eq('service_key', body.data.service_key).maybeSingle();
      if (serviceError) throw serviceError;
      if (!service) return jsonError(400, 'Unknown service');
      const { error } = await admin.from('consumption_price_versions').insert({
        service_key: service.service_key, unit_price_usd: body.data.unit_price_usd, approved: false, created_by: caller.userId,
      });
      if (error) throw error;
    }
    const { data, error } = await admin.rpc('consumption_admin_summary');
    if (error) throw error;
    return new Response(JSON.stringify(data), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch {
    return jsonError(500, 'Unable to manage consumption pricing. Existing billing is unchanged.');
  }
});
