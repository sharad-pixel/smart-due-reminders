ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS credit_allotment numeric;
UPDATE public.plans SET credit_allotment = CASE name WHEN 'launch' THEN 50 WHEN 'starter' THEN 150 WHEN 'growth' THEN 500 WHEN 'professional' THEN 1500 WHEN 'solo_pro' THEN 25 ELSE credit_allotment END;
COMMENT ON COLUMN public.plans.invoice_limit IS 'DEPRECATED: replaced by credit_allotment (2 credits per invoice)';

CREATE OR REPLACE FUNCTION public.invoice_credit_allowance(p_account_id uuid)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE p public.profiles%ROWTYPE; v_base numeric; v_contracts integer;
BEGIN
SELECT * INTO p FROM public.profiles WHERE id=p_account_id;
IF lower(coalesce(p.email,''))='demo@recouply.ai' THEN RETURN 999999999; END IF;
IF p.admin_override AND p.invoice_limit IS NOT NULL THEN v_base:=p.invoice_limit;
ELSE
SELECT credit_allotment INTO v_base FROM public.plans WHERE id=p.plan_id;
IF v_base IS NULL THEN SELECT credit_allotment INTO v_base FROM public.plans WHERE name=p.plan_type::text; END IF;
IF v_base IS NULL THEN v_base:=CASE p.plan_type::text WHEN 'launch' THEN 50 WHEN 'solo_pro' THEN 25 WHEN 'starter' THEN 150 WHEN 'growth' THEN 500 WHEN 'professional' THEN 1500 WHEN 'pro' THEN 1500 WHEN 'enterprise' THEN -1 ELSE 5 END; END IF;
END IF;
IF v_base<0 THEN RETURN 999999999; END IF;
SELECT count(*) INTO v_contracts FROM public.live_contract_imports WHERE user_id=p_account_id AND status NOT IN ('archived','rejected','deleted','duplicate');
RETURN v_base+v_contracts*5;
END $function$;