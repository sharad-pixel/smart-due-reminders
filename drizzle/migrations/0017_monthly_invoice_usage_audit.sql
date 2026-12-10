ALTER TABLE public.invoice_usage ADD COLUMN IF NOT EXISTS monthly_invoice_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.invoice_usage ADD COLUMN IF NOT EXISTS metering_version integer NOT NULL DEFAULT 0;
CREATE TABLE public.invoice_usage_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), account_id uuid NOT NULL, invoice_id uuid NOT NULL,
 month text NOT NULL, invoice_number text, currency text NOT NULL DEFAULT 'USD',
 first_counted_at timestamptz NOT NULL DEFAULT now(), entry_reason text NOT NULL,
 UNIQUE(account_id, month, invoice_id)
);
GRANT SELECT ON public.invoice_usage_entries TO authenticated;
GRANT ALL ON public.invoice_usage_entries TO service_role;
ALTER TABLE public.invoice_usage_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Account members read invoice usage" ON public.invoice_usage_entries FOR SELECT TO authenticated USING (account_id IN (SELECT public.accessible_account_ids((SELECT auth.uid()))));
CREATE INDEX invoice_usage_entries_invoice_idx ON public.invoice_usage_entries(invoice_id);
CREATE TABLE public.invoice_usage_activity (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), account_id uuid NOT NULL, invoice_id uuid NOT NULL,
 invoice_number text, occurred_at timestamptz NOT NULL DEFAULT now(), month text NOT NULL,
 event_type text NOT NULL, previous_status text, status text, previous_balance numeric, balance numeric,
 amount numeric, currency text NOT NULL DEFAULT 'USD', actor_id uuid, actor_name text,
 actor_kind text NOT NULL, source text, payment_method text, reference_number text, reason text, notes text,
 transaction_id uuid UNIQUE, historical boolean NOT NULL DEFAULT false
);
GRANT SELECT ON public.invoice_usage_activity TO authenticated;
GRANT ALL ON public.invoice_usage_activity TO service_role;
ALTER TABLE public.invoice_usage_activity ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Account members read invoice activity" ON public.invoice_usage_activity FOR SELECT TO authenticated USING (account_id IN (SELECT public.accessible_account_ids((SELECT auth.uid()))));
CREATE INDEX invoice_usage_activity_account_month_idx ON public.invoice_usage_activity(account_id, month, occurred_at DESC);
CREATE INDEX invoice_usage_activity_invoice_idx ON public.invoice_usage_activity(invoice_id);
CREATE INDEX invoice_usage_activity_actor_idx ON public.invoice_usage_activity(actor_id);
CREATE OR REPLACE FUNCTION public.refresh_monthly_invoice_usage(p_account_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_month text := to_char(now() AT TIME ZONE 'UTC','YYYY-MM'); v_count integer;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_account_id::text || v_month, 0));
 INSERT INTO public.invoice_usage_entries(account_id,invoice_id,month,invoice_number,currency,entry_reason)
 SELECT user_id,id,v_month,invoice_number,coalesce(currency,'USD'),'active_in_month' FROM public.invoices
 WHERE user_id=p_account_id AND lower(replace(status::text,'_','')) IN ('open','inpaymentplan','partiallypaid')
 ON CONFLICT(account_id,month,invoice_id) DO NOTHING;
 SELECT count(*)::integer INTO v_count FROM public.invoice_usage_entries WHERE account_id=p_account_id AND month=v_month;
 INSERT INTO public.invoice_usage(user_id,month,monthly_invoice_count,metering_version)
 VALUES(p_account_id,v_month,v_count,1)
 ON CONFLICT(user_id,month) DO UPDATE SET monthly_invoice_count=greatest(invoice_usage.monthly_invoice_count,excluded.monthly_invoice_count),metering_version=1,last_updated_at=now();
 RETURN v_count;
END $$;
REVOKE EXECUTE ON FUNCTION public.refresh_monthly_invoice_usage(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_monthly_invoice_usage(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.get_invoice_usage_month(p_account_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.can_access_account_data(auth.uid(),p_account_id) THEN RAISE EXCEPTION 'Account access required' USING ERRCODE='42501'; END IF;
 RETURN public.refresh_monthly_invoice_usage(p_account_id);
END $$;
REVOKE EXECUTE ON FUNCTION public.get_invoice_usage_month(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_invoice_usage_month(uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.audit_monthly_invoice_activity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_row public.invoices%ROWTYPE; v_month text:=to_char(now() AT TIME ZONE 'UTC','YYYY-MM'); v_previous_status text; v_previous_balance numeric; v_event text; v_name text;
BEGIN
 IF TG_OP='DELETE' THEN v_row:=OLD; ELSE v_row:=NEW; END IF;
 IF TG_OP<>'INSERT' THEN
   v_previous_status:=OLD.status::text; v_previous_balance:=OLD.amount_outstanding;
   IF lower(replace(OLD.status::text,'_','')) IN ('open','inpaymentplan','partiallypaid') THEN
     INSERT INTO public.invoice_usage_entries(account_id,invoice_id,month,invoice_number,currency,entry_reason)
     VALUES(OLD.user_id,OLD.id,v_month,OLD.invoice_number,coalesce(OLD.currency,'USD'),'active_before_change') ON CONFLICT(account_id,month,invoice_id) DO NOTHING;
   END IF;
 END IF;
 PERFORM public.refresh_monthly_invoice_usage(v_row.user_id);
 IF TG_OP='UPDATE' AND NEW.status IS NOT DISTINCT FROM OLD.status AND NEW.amount_outstanding IS NOT DISTINCT FROM OLD.amount_outstanding AND NEW.user_id IS NOT DISTINCT FROM OLD.user_id THEN RETURN NEW; END IF;
 IF TG_OP='DELETE' THEN v_event:='deleted';
 ELSIF TG_OP='INSERT' THEN v_event:='created';
 ELSIF lower(replace(NEW.status::text,'_','')) IN ('paid','settled','canceled','cancelled','voided','void','writtenoff','credited') AND NEW.status IS DISTINCT FROM OLD.status THEN v_event:='settled';
 ELSIF NEW.amount_outstanding=0 AND coalesce(OLD.amount_outstanding,0)>0 THEN v_event:='cleared';
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN v_event:='status_changed'; ELSE v_event:='balance_changed'; END IF;
 SELECT coalesce(nullif(name,''),email) INTO v_name FROM public.profiles WHERE id=auth.uid();
 INSERT INTO public.invoice_usage_activity(account_id,invoice_id,invoice_number,month,event_type,previous_status,status,previous_balance,balance,currency,actor_id,actor_name,actor_kind,source,payment_method,reason,notes)
 VALUES(v_row.user_id,v_row.id,v_row.invoice_number,v_month,v_event,v_previous_status,v_row.status::text,v_previous_balance,v_row.amount_outstanding,coalesce(v_row.currency,'USD'),auth.uid(),v_name,CASE WHEN auth.uid() IS NULL THEN 'system' ELSE 'user' END,coalesce(v_row.integration_source,v_row.source_system,'recouply'),v_row.payment_method,v_row.terminal_reason,v_row.notes);
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.audit_monthly_invoice_activity() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER audit_monthly_invoice_activity AFTER INSERT OR UPDATE OR DELETE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.audit_monthly_invoice_activity();
CREATE OR REPLACE FUNCTION public.audit_invoice_usage_transaction()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_invoice public.invoices%ROWTYPE; v_actor uuid; v_name text;
BEGIN
 SELECT * INTO v_invoice FROM public.invoices WHERE id=NEW.invoice_id AND user_id=NEW.user_id;
 IF NOT FOUND THEN RETURN NEW; END IF;
 v_actor:=auth.uid();
 IF v_actor IS NULL THEN v_actor:=NEW.created_by; END IF;
 SELECT coalesce(nullif(name,''),email) INTO v_name FROM public.profiles WHERE id=v_actor;
 INSERT INTO public.invoice_usage_activity(account_id,invoice_id,invoice_number,month,event_type,status,balance,amount,currency,actor_id,actor_name,actor_kind,source,payment_method,reference_number,reason,notes,transaction_id)
 VALUES(v_invoice.user_id,v_invoice.id,v_invoice.invoice_number,to_char(now() AT TIME ZONE 'UTC','YYYY-MM'),NEW.transaction_type,v_invoice.status::text,NEW.balance_after,NEW.amount,coalesce(v_invoice.currency,'USD'),v_actor,v_name,CASE WHEN v_actor IS NULL THEN 'system' ELSE 'user' END,coalesce(NEW.source_system,v_invoice.integration_source,'recouply'),NEW.payment_method,NEW.reference_number,NEW.reason,NEW.notes,NEW.id)
 ON CONFLICT(transaction_id) DO NOTHING;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.audit_invoice_usage_transaction() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER audit_invoice_usage_transaction AFTER INSERT ON public.invoice_transactions FOR EACH ROW EXECUTE FUNCTION public.audit_invoice_usage_transaction();
-- Backfill only settlement dates supported by payment dates or transaction evidence, never mutable updated_at.
INSERT INTO public.invoice_usage_entries(account_id,invoice_id,month,invoice_number,currency,entry_reason,first_counted_at)
SELECT i.user_id,i.id,to_char(now() AT TIME ZONE 'UTC','YYYY-MM'),i.invoice_number,coalesce(i.currency,'USD'),'verified_existing_settlement',now()
FROM public.invoices i WHERE lower(replace(i.status::text,'_','')) IN ('paid','settled','canceled','cancelled','voided','void','writtenoff','credited')
AND (to_char(coalesce(i.payment_date,i.paid_date),'YYYY-MM')=to_char(now() AT TIME ZONE 'UTC','YYYY-MM') OR EXISTS(SELECT 1 FROM public.invoice_transactions t WHERE t.invoice_id=i.id AND t.balance_after=0 AND to_char(t.created_at AT TIME ZONE 'UTC','YYYY-MM')=to_char(now() AT TIME ZONE 'UTC','YYYY-MM')))
ON CONFLICT(account_id,month,invoice_id) DO NOTHING;
INSERT INTO public.invoice_usage_activity(account_id,invoice_id,invoice_number,month,occurred_at,event_type,status,balance,amount,currency,actor_id,actor_name,actor_kind,source,payment_method,reference_number,reason,notes,transaction_id,historical)
SELECT i.user_id,i.id,i.invoice_number,to_char(t.created_at AT TIME ZONE 'UTC','YYYY-MM'),t.created_at,t.transaction_type,i.status::text,t.balance_after,t.amount,coalesce(i.currency,'USD'),t.created_by,coalesce(nullif(p.name,''),p.email),CASE WHEN t.created_by IS NULL THEN 'unknown' ELSE 'user' END,coalesce(t.source_system,i.integration_source,'recouply'),t.payment_method,t.reference_number,t.reason,t.notes,t.id,true
FROM public.invoice_transactions t JOIN public.invoices i ON i.id=t.invoice_id AND i.user_id=t.user_id LEFT JOIN public.profiles p ON p.id=t.created_by
WHERE t.created_at>=date_trunc('month',now())-interval '24 months' ON CONFLICT(transaction_id) DO NOTHING;
DO $$ DECLARE a uuid; BEGIN FOR a IN SELECT DISTINCT user_id FROM public.invoices LOOP PERFORM public.refresh_monthly_invoice_usage(a); END LOOP; END $$;
CREATE OR REPLACE FUNCTION public.seed_monthly_invoice_usage()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a uuid; BEGIN FOR a IN SELECT DISTINCT user_id FROM public.invoices WHERE lower(replace(status::text,'_','')) IN ('open','inpaymentplan','partiallypaid') LOOP PERFORM public.refresh_monthly_invoice_usage(a); END LOOP; END $$;
REVOKE EXECUTE ON FUNCTION public.seed_monthly_invoice_usage() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.seed_monthly_invoice_usage() TO service_role;
SELECT cron.schedule('seed-monthly-invoice-usage','0 0 1 * *','SELECT public.seed_monthly_invoice_usage()');