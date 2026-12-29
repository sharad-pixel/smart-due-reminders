CREATE FUNCTION public.consumption_admin_summary() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_build_object('services',coalesce((SELECT jsonb_agg(jsonb_build_object('service_key',s.service_key,'name',s.name,'billing_unit',s.billing_unit,'enabled',s.enabled,'bundle_policy',s.bundle_policy,'unit_price_usd',p.unit_price_usd::text,'price_version_id',p.id,'approved',coalesce(p.approved,false),'effective_from',p.effective_from) ORDER BY s.name) FROM consumption_services s LEFT JOIN LATERAL(SELECT * FROM consumption_price_versions WHERE service_key=s.service_key ORDER BY created_at DESC,id DESC LIMIT 1)p ON true),'[]'::jsonb),
 'enabled_organizations',(SELECT count(*) FROM consumption_rollouts WHERE enabled),
 'wallet_count',(SELECT count(*) FROM consumption_wallets),
 'posted_balance_usd',coalesce((SELECT sum(balance_usd) FROM consumption_wallets),0)::text,
 'held_balance_usd',coalesce((SELECT sum(reserved_usd) FROM consumption_wallets),0)::text,
 'settled_usage_usd',coalesce((SELECT -sum(amount_usd) FROM consumption_ledger WHERE kind='settle'),0)::text,
 'activation_ready',false);
$$;
REVOKE ALL ON FUNCTION public.consumption_admin_summary() FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.consumption_admin_summary() TO service_role;
