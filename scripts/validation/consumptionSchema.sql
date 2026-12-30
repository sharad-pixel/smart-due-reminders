-- Additive, default-off USD consumption foundation. Never converts legacy credits.
CREATE TABLE public.consumption_services (
 service_key text PRIMARY KEY, name text NOT NULL, billing_unit text NOT NULL,
 enabled boolean NOT NULL DEFAULT false, bundle_policy text NOT NULL DEFAULT 'approval_required'
);
CREATE TABLE public.consumption_price_versions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), service_key text NOT NULL REFERENCES public.consumption_services(service_key),
 unit_price_usd numeric(20,6) NOT NULL CHECK(unit_price_usd>0 AND unit_price_usd<'Infinity'::numeric),
 effective_from timestamptz NOT NULL DEFAULT now(), approved boolean NOT NULL DEFAULT false,
 created_by uuid, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX consumption_prices_service_time ON public.consumption_price_versions(service_key,effective_from DESC);
CREATE TABLE public.consumption_rollouts (
 organization_id uuid PRIMARY KEY REFERENCES public.organizations(id), enabled boolean NOT NULL DEFAULT false,
 updated_by uuid, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.consumption_wallets (
 organization_id uuid PRIMARY KEY REFERENCES public.organizations(id), currency text NOT NULL DEFAULT 'usd' CHECK(currency='usd'),
 balance_usd numeric(20,6) NOT NULL DEFAULT 0, reserved_usd numeric(20,6) NOT NULL DEFAULT 0,
 daily_limit_usd numeric(20,6), monthly_limit_usd numeric(20,6),
 CHECK(balance_usd>=0 AND balance_usd<'Infinity'::numeric), CHECK(reserved_usd>=0 AND reserved_usd<=balance_usd),
 CHECK(daily_limit_usd IS NULL OR (daily_limit_usd>=0 AND daily_limit_usd<'Infinity'::numeric)),
 CHECK(monthly_limit_usd IS NULL OR (monthly_limit_usd>=0 AND monthly_limit_usd<'Infinity'::numeric))
);
CREATE TABLE public.consumption_purchases (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id),
 amount_usd numeric(20,6) NOT NULL CHECK(amount_usd>0 AND amount_usd<'Infinity'::numeric),
 currency text NOT NULL DEFAULT 'usd' CHECK(currency='usd'), status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','refunded')),
 stripe_checkout_session_id text UNIQUE, stripe_payment_intent_id text UNIQUE,
 created_by uuid, created_at timestamptz NOT NULL DEFAULT now(), verified_at timestamptz
);
CREATE INDEX consumption_purchases_org_time ON public.consumption_purchases(organization_id,created_at DESC);
CREATE TABLE public.consumption_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id),
 idempotency_key text NOT NULL CHECK(length(idempotency_key) BETWEEN 1 AND 200),
 service_key text NOT NULL REFERENCES public.consumption_services(service_key), price_version_id uuid NOT NULL REFERENCES public.consumption_price_versions(id),
 actor_user_id uuid, agent_id uuid, quantity numeric(20,6) NOT NULL CHECK(quantity>0 AND quantity<'Infinity'::numeric),
 unit_price_usd numeric(20,6) NOT NULL, reserved_usd numeric(20,6) NOT NULL CHECK(reserved_usd>0),
 charged_usd numeric(20,6) NOT NULL DEFAULT 0 CHECK(charged_usd>=0 AND charged_usd<=reserved_usd),
 status text NOT NULL DEFAULT 'reserved' CHECK(status IN ('reserved','settled','released')),
 provider_reference text, release_reason text, created_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz,
 UNIQUE(organization_id,idempotency_key)
);
CREATE INDEX consumption_events_org_time ON public.consumption_events(organization_id,created_at DESC);
CREATE INDEX consumption_events_service ON public.consumption_events(service_key);
CREATE INDEX consumption_events_price ON public.consumption_events(price_version_id);
CREATE INDEX consumption_events_actor ON public.consumption_events(actor_user_id);
CREATE INDEX consumption_events_agent ON public.consumption_events(agent_id);
CREATE TABLE public.consumption_ledger (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id),
 event_id uuid REFERENCES public.consumption_events(id), purchase_id uuid REFERENCES public.consumption_purchases(id),
 kind text NOT NULL CHECK(kind IN ('deposit','reserve','settle','release','adjustment','refund')),
 amount_usd numeric(20,6) NOT NULL DEFAULT 0, reservation_delta_usd numeric(20,6) NOT NULL DEFAULT 0,
 corrects_id uuid REFERENCES public.consumption_ledger(id), created_by uuid, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK((event_id IS NOT NULL)::int+(purchase_id IS NOT NULL)::int<=1)
);
CREATE INDEX consumption_ledger_org_time ON public.consumption_ledger(organization_id,created_at DESC);
CREATE INDEX consumption_ledger_event ON public.consumption_ledger(event_id);
CREATE INDEX consumption_ledger_purchase ON public.consumption_ledger(purchase_id);
CREATE INDEX consumption_ledger_corrects ON public.consumption_ledger(corrects_id);
CREATE UNIQUE INDEX consumption_ledger_event_kind ON public.consumption_ledger(event_id,kind) WHERE event_id IS NOT NULL;
CREATE UNIQUE INDEX consumption_ledger_purchase_deposit ON public.consumption_ledger(purchase_id) WHERE kind='deposit';
CREATE TABLE public.consumption_provider_costs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL REFERENCES public.consumption_events(id),
 provider text NOT NULL, cost_usd numeric(20,6), reconciliation_status text NOT NULL DEFAULT 'unverified',
 created_at timestamptz NOT NULL DEFAULT now(), CHECK(cost_usd IS NULL OR (cost_usd>=0 AND cost_usd<'Infinity'::numeric))
);
CREATE INDEX consumption_costs_event ON public.consumption_provider_costs(event_id);
GRANT SELECT ON public.consumption_services,public.consumption_price_versions,public.consumption_rollouts,public.consumption_wallets,public.consumption_purchases,public.consumption_events,public.consumption_ledger TO authenticated;
GRANT ALL ON public.consumption_services,public.consumption_price_versions,public.consumption_rollouts,public.consumption_wallets,public.consumption_purchases,public.consumption_events,public.consumption_ledger,public.consumption_provider_costs TO service_role;
ALTER TABLE public.consumption_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consumption_price_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consumption_rollouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consumption_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consumption_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consumption_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consumption_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consumption_provider_costs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read consumption services" ON public.consumption_services FOR SELECT TO authenticated USING(enabled OR (SELECT public.is_recouply_admin((SELECT auth.uid()))));
CREATE POLICY "Members read consumption prices" ON public.consumption_price_versions FOR SELECT TO authenticated USING(approved OR (SELECT public.is_recouply_admin((SELECT auth.uid()))));
CREATE POLICY "Members read consumption rollout" ON public.consumption_rollouts FOR SELECT TO authenticated USING(public.can_access_organization((SELECT auth.uid()),organization_id));
CREATE POLICY "Members read consumption wallet" ON public.consumption_wallets FOR SELECT TO authenticated USING(public.can_access_organization((SELECT auth.uid()),organization_id));
CREATE POLICY "Members read consumption purchases" ON public.consumption_purchases FOR SELECT TO authenticated USING(public.can_access_organization((SELECT auth.uid()),organization_id));
CREATE POLICY "Members read consumption events" ON public.consumption_events FOR SELECT TO authenticated USING(public.can_access_organization((SELECT auth.uid()),organization_id));
CREATE POLICY "Members read consumption ledger" ON public.consumption_ledger FOR SELECT TO authenticated USING(public.can_access_organization((SELECT auth.uid()),organization_id));
CREATE FUNCTION public.consumption_immutable() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN RAISE EXCEPTION 'Consumption financial history is immutable'; END $$;
CREATE TRIGGER consumption_ledger_immutable BEFORE UPDATE OR DELETE ON public.consumption_ledger FOR EACH ROW EXECUTE FUNCTION public.consumption_immutable();
CREATE TRIGGER consumption_price_immutable BEFORE UPDATE OR DELETE ON public.consumption_price_versions FOR EACH ROW EXECUTE FUNCTION public.consumption_immutable();

CREATE FUNCTION public.consumption_apply_payment(p_purchase_id uuid,p_session_id text,p_payment_id text,p_amount_usd numeric,p_currency text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.consumption_purchases%ROWTYPE; w public.consumption_wallets%ROWTYPE;
BEGIN
 SELECT * INTO p FROM public.consumption_purchases WHERE id=p_purchase_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown purchase'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.consumption_rollouts WHERE organization_id=p.organization_id AND enabled) THEN RAISE EXCEPTION 'Consumption rollout disabled'; END IF;
 IF p_amount_usd IS NULL OR p_amount_usd<>p.amount_usd OR p_currency IS DISTINCT FROM p.currency OR coalesce(length(p_session_id),0)<1 OR coalesce(length(p_payment_id),0)<1 THEN RAISE EXCEPTION 'Payment verification mismatch'; END IF;
 INSERT INTO public.consumption_wallets(organization_id) VALUES(p.organization_id) ON CONFLICT DO NOTHING;
 SELECT * INTO w FROM public.consumption_wallets WHERE organization_id=p.organization_id FOR UPDATE;
 SELECT * INTO p FROM public.consumption_purchases WHERE id=p_purchase_id FOR UPDATE;
 IF p.status='paid' THEN
  IF p.stripe_checkout_session_id IS DISTINCT FROM p_session_id OR p.stripe_payment_intent_id IS DISTINCT FROM p_payment_id THEN RAISE EXCEPTION 'Payment replay mismatch'; END IF;
  RETURN jsonb_build_object('already_applied',true);
 END IF;
 IF p.status<>'pending' THEN RAISE EXCEPTION 'Purchase not payable'; END IF;
 UPDATE public.consumption_purchases SET status='paid',stripe_checkout_session_id=p_session_id,stripe_payment_intent_id=p_payment_id,verified_at=now() WHERE id=p.id;
 UPDATE public.consumption_wallets SET balance_usd=balance_usd+p.amount_usd WHERE organization_id=p.organization_id;
 INSERT INTO public.consumption_ledger(organization_id,purchase_id,kind,amount_usd,created_by) VALUES(p.organization_id,p.id,'deposit',p.amount_usd,p.created_by);
 RETURN jsonb_build_object('already_applied',false,'amount_usd',p.amount_usd);
END $$;

CREATE FUNCTION public.consumption_reserve(p_organization_id uuid,p_key text,p_service text,p_quantity numeric,p_actor uuid,p_agent uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.consumption_wallets%ROWTYPE; e public.consumption_events%ROWTYPE; price public.consumption_price_versions%ROWTYPE; cost numeric; daily numeric; monthly numeric;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.consumption_rollouts WHERE organization_id=p_organization_id AND enabled) THEN RAISE EXCEPTION 'Consumption rollout disabled'; END IF;
 IF p_key IS NULL OR length(p_key) NOT BETWEEN 1 AND 200 OR p_quantity IS NULL OR p_quantity<=0 OR p_quantity>10000 THEN RAISE EXCEPTION 'Invalid consumption request'; END IF;
 SELECT * INTO w FROM public.consumption_wallets WHERE organization_id=p_organization_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient usage balance'; END IF;
 SELECT * INTO e FROM public.consumption_events WHERE organization_id=p_organization_id AND idempotency_key=p_key;
 IF FOUND THEN
  IF e.service_key IS DISTINCT FROM p_service OR e.quantity IS DISTINCT FROM p_quantity OR e.actor_user_id IS DISTINCT FROM p_actor OR e.agent_id IS DISTINCT FROM p_agent THEN RAISE EXCEPTION 'Idempotency key reused for different work'; END IF;
  RETURN jsonb_build_object('event_id',e.id,'status',e.status,'reserved_usd',e.reserved_usd,'already_reserved',true);
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.consumption_services WHERE service_key=p_service AND enabled) THEN RAISE EXCEPTION 'Service disabled'; END IF;
 SELECT * INTO price FROM public.consumption_price_versions WHERE service_key=p_service AND approved AND effective_from<=now() ORDER BY effective_from DESC,created_at DESC,id DESC LIMIT 1;
 IF NOT FOUND THEN RAISE EXCEPTION 'No approved price'; END IF;
 cost:=round(price.unit_price_usd*p_quantity,6);
 IF cost<=0 OR w.balance_usd-w.reserved_usd<cost THEN RAISE EXCEPTION 'Insufficient usage balance'; END IF;
 SELECT coalesce(sum(CASE WHEN status='settled' THEN charged_usd ELSE reserved_usd END) FILTER(WHERE created_at>=date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'),0),coalesce(sum(CASE WHEN status='settled' THEN charged_usd ELSE reserved_usd END),0) INTO daily,monthly FROM public.consumption_events WHERE organization_id=p_organization_id AND status IN ('reserved','settled') AND created_at>=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
 IF (w.daily_limit_usd IS NOT NULL AND daily+cost>w.daily_limit_usd) OR (w.monthly_limit_usd IS NOT NULL AND monthly+cost>w.monthly_limit_usd) THEN RAISE EXCEPTION 'Spending limit reached'; END IF;
 INSERT INTO public.consumption_events(organization_id,idempotency_key,service_key,price_version_id,actor_user_id,agent_id,quantity,unit_price_usd,reserved_usd) VALUES(p_organization_id,p_key,p_service,price.id,p_actor,p_agent,p_quantity,price.unit_price_usd,cost) RETURNING * INTO e;
 UPDATE public.consumption_wallets SET reserved_usd=reserved_usd+cost WHERE organization_id=p_organization_id;
 INSERT INTO public.consumption_ledger(organization_id,event_id,kind,reservation_delta_usd,created_by) VALUES(p_organization_id,e.id,'reserve',cost,p_actor);
 RETURN jsonb_build_object('event_id',e.id,'status',e.status,'reserved_usd',cost,'already_reserved',false);
END $$;

CREATE FUNCTION public.consumption_complete(p_event_id uuid,p_successful_quantity numeric,p_provider_reference text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e public.consumption_events%ROWTYPE; cost numeric;
BEGIN
 SELECT * INTO e FROM public.consumption_events WHERE id=p_event_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown event'; END IF;
 PERFORM 1 FROM public.consumption_wallets WHERE organization_id=e.organization_id FOR UPDATE;
 SELECT * INTO e FROM public.consumption_events WHERE id=p_event_id FOR UPDATE;
 IF p_successful_quantity IS NULL OR p_successful_quantity<=0 OR p_successful_quantity>e.quantity OR coalesce(length(p_provider_reference),0) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Invalid successful outcome'; END IF;
 cost:=round(e.unit_price_usd*p_successful_quantity,6);
 IF cost>e.reserved_usd OR cost<=0 THEN RAISE EXCEPTION 'Settlement exceeds reservation'; END IF;
 IF e.status='settled' THEN
  IF cost<>e.charged_usd OR e.provider_reference IS DISTINCT FROM p_provider_reference THEN RAISE EXCEPTION 'Settlement replay mismatch'; END IF;
  RETURN jsonb_build_object('already_settled',true,'charged_usd',cost);
 END IF;
 IF e.status<>'reserved' THEN RAISE EXCEPTION 'Event no longer reserved'; END IF;
 UPDATE public.consumption_wallets SET balance_usd=balance_usd-cost,reserved_usd=reserved_usd-e.reserved_usd WHERE organization_id=e.organization_id;
 UPDATE public.consumption_events SET status='settled',charged_usd=cost,provider_reference=p_provider_reference,completed_at=now() WHERE id=e.id;
 INSERT INTO public.consumption_ledger(organization_id,event_id,kind,amount_usd,reservation_delta_usd,created_by) VALUES(e.organization_id,e.id,'settle',-cost,-e.reserved_usd,e.actor_user_id);
 RETURN jsonb_build_object('already_settled',false,'charged_usd',cost);
END $$;

CREATE FUNCTION public.consumption_release(p_event_id uuid,p_reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e public.consumption_events%ROWTYPE;
BEGIN
 SELECT * INTO e FROM public.consumption_events WHERE id=p_event_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown event'; END IF;
 PERFORM 1 FROM public.consumption_wallets WHERE organization_id=e.organization_id FOR UPDATE;
 SELECT * INTO e FROM public.consumption_events WHERE id=p_event_id FOR UPDATE;
 IF e.status='released' THEN RETURN jsonb_build_object('already_released',true); END IF;
 IF e.status<>'reserved' OR coalesce(length(p_reason),0) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Event cannot be released'; END IF;
 UPDATE public.consumption_wallets SET reserved_usd=reserved_usd-e.reserved_usd WHERE organization_id=e.organization_id;
 UPDATE public.consumption_events SET status='released',release_reason=p_reason,completed_at=now() WHERE id=e.id;
 INSERT INTO public.consumption_ledger(organization_id,event_id,kind,reservation_delta_usd,created_by) VALUES(e.organization_id,e.id,'release',-e.reserved_usd,e.actor_user_id);
 RETURN jsonb_build_object('already_released',false,'charged_usd',0);
END $$;
REVOKE ALL ON FUNCTION public.consumption_apply_payment(uuid,text,text,numeric,text),public.consumption_reserve(uuid,text,text,numeric,uuid,uuid),public.consumption_complete(uuid,numeric,text),public.consumption_release(uuid,text),public.consumption_immutable() FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.consumption_apply_payment(uuid,text,text,numeric,text),public.consumption_reserve(uuid,text,text,numeric,uuid,uuid),public.consumption_complete(uuid,numeric,text),public.consumption_release(uuid,text) TO service_role;
INSERT INTO public.consumption_services(service_key,name,billing_unit) VALUES
 ('collections_generation','AI collections email generation','successful generation'),('email_delivery','Automated email delivery','provider-accepted email'),('invoice_extraction','AI invoice extraction','successfully processed invoice'),('contract_analysis','AI contract analysis','successfully processed contract'),('risk_assessment','Customer risk assessment','completed assessment'),('agent_execution','AI agent execution','completed execution'),('executive_report','Executive intelligence report','generated report');
INSERT INTO public.consumption_price_versions(service_key,unit_price_usd) VALUES
 ('collections_generation',0.10),('email_delivery',0.05),('invoice_extraction',0.25),('contract_analysis',2.00),('risk_assessment',0.50),('agent_execution',0.25),('executive_report',1.00);
