CREATE OR REPLACE FUNCTION public.refresh_monthly_invoice_usage(p_account_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_month text := to_char(now() AT TIME ZONE 'UTC','YYYY-MM'); v_count integer;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_account_id::text || v_month, 0));
 INSERT INTO public.invoice_usage_entries(account_id,invoice_id,month,invoice_number,currency,entry_reason)
 SELECT user_id,id,v_month,invoice_number,coalesce(currency,'USD'),CASE WHEN created_at < date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' THEN 'opening_snapshot' ELSE 'added_in_term' END FROM public.invoices
 WHERE user_id=p_account_id AND lower(replace(status::text,'_','')) IN ('open','inpaymentplan','partiallypaid') AND coalesce(amount_outstanding,amount,0)>0
 ON CONFLICT(account_id,month,invoice_id) DO NOTHING;
 SELECT count(*)::integer INTO v_count FROM public.invoice_usage_entries WHERE account_id=p_account_id AND month=v_month;
 INSERT INTO public.invoice_usage(user_id,month,monthly_invoice_count,metering_version)
 VALUES(p_account_id,v_month,v_count,1)
 ON CONFLICT(user_id,month) DO UPDATE SET monthly_invoice_count=greatest(invoice_usage.monthly_invoice_count,excluded.monthly_invoice_count),metering_version=1,last_updated_at=now();
 RETURN v_count;
END $$;
CREATE OR REPLACE FUNCTION public.audit_monthly_invoice_activity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_row public.invoices%ROWTYPE; v_month text:=to_char(now() AT TIME ZONE 'UTC','YYYY-MM'); v_previous_status text; v_previous_balance numeric; v_event text; v_name text;
BEGIN
 IF TG_OP='UPDATE' AND NEW.status IS NOT DISTINCT FROM OLD.status AND NEW.amount_outstanding IS NOT DISTINCT FROM OLD.amount_outstanding AND NEW.user_id IS NOT DISTINCT FROM OLD.user_id THEN RETURN NEW; END IF;
 IF TG_OP='DELETE' THEN v_row:=OLD; ELSE v_row:=NEW; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_row.user_id::text || v_month,0));
 IF TG_OP<>'INSERT' THEN
   v_previous_status:=OLD.status::text; v_previous_balance:=OLD.amount_outstanding;
   IF lower(replace(OLD.status::text,'_','')) IN ('open','inpaymentplan','partiallypaid') AND coalesce(OLD.amount_outstanding,OLD.amount,0)>0 THEN
     INSERT INTO public.invoice_usage_entries(account_id,invoice_id,month,invoice_number,currency,entry_reason)
     VALUES(OLD.user_id,OLD.id,v_month,OLD.invoice_number,coalesce(OLD.currency,'USD'),CASE WHEN OLD.created_at < date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' THEN 'opening_snapshot' ELSE 'added_in_term' END) ON CONFLICT(account_id,month,invoice_id) DO NOTHING;
   END IF;
 END IF;
 IF TG_OP<>'DELETE' AND lower(replace(NEW.status::text,'_','')) IN ('open','inpaymentplan','partiallypaid') AND coalesce(NEW.amount_outstanding,NEW.amount,0)>0 THEN
   INSERT INTO public.invoice_usage_entries(account_id,invoice_id,month,invoice_number,currency,entry_reason)
   VALUES(NEW.user_id,NEW.id,v_month,NEW.invoice_number,coalesce(NEW.currency,'USD'),CASE WHEN NEW.created_at < date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' THEN 'opening_snapshot' ELSE 'added_in_term' END) ON CONFLICT(account_id,month,invoice_id) DO NOTHING;
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.invoice_usage WHERE user_id=v_row.user_id AND month=v_month AND metering_version=1) THEN PERFORM public.refresh_monthly_invoice_usage(v_row.user_id);
 ELSE UPDATE public.invoice_usage SET monthly_invoice_count=(SELECT count(*) FROM public.invoice_usage_entries WHERE account_id=v_row.user_id AND month=v_month),last_updated_at=now() WHERE user_id=v_row.user_id AND month=v_month; END IF;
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
UPDATE public.invoice_usage_entries e SET entry_reason=CASE WHEN i.created_at < (e.month || '-01')::date THEN 'opening_snapshot' ELSE 'added_in_term' END FROM public.invoices i WHERE i.id=e.invoice_id AND e.entry_reason IN ('active_in_month','active_before_change');
INSERT INTO public.invoice_usage_activity(account_id,invoice_id,invoice_number,month,occurred_at,event_type,status,balance,currency,actor_kind,source,payment_method,reason,notes,historical)
SELECT i.user_id,i.id,i.invoice_number,coalesce(to_char(coalesce(i.payment_date,i.paid_date),'YYYY-MM'),'unknown'),coalesce(coalesce(i.payment_date,i.paid_date)::timestamptz,now()),'settlement_snapshot',i.status::text,i.amount_outstanding,coalesce(i.currency,'USD'),'unknown',coalesce(i.integration_source,i.source_system,'recouply'),i.payment_method,i.terminal_reason,i.notes,true
FROM public.invoices i WHERE lower(replace(i.status::text,'_','')) IN ('paid','settled','canceled','cancelled','voided','void','writtenoff','credited') AND NOT EXISTS(SELECT 1 FROM public.invoice_usage_activity a WHERE a.invoice_id=i.id AND (a.event_type IN ('settled','cleared','settlement_snapshot') OR a.balance=0));