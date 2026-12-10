CREATE OR REPLACE FUNCTION public.invoice_open_balance(p_amount numeric, p_outstanding numeric, p_status text, p_archived boolean)
RETURNS numeric LANGUAGE sql IMMUTABLE PARALLEL SAFE SET search_path = public AS $$
  SELECT CASE WHEN coalesce(p_archived, false) OR lower(coalesce(p_status, '')) NOT IN ('open', 'inpaymentplan', 'partiallypaid', 'partially_paid') THEN 0::numeric
    ELSE greatest(0::numeric, least(coalesce(p_amount,0), coalesce(p_outstanding,p_amount,0))) END;
$$;
REVOKE ALL ON FUNCTION public.invoice_open_balance(numeric,numeric,text,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.invoice_open_balance(numeric,numeric,text,boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.update_debtor_balance()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_target_debtor_id uuid;
  v_old_debtor_id uuid;
  v_total numeric;
  v_count integer;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.debtor_id IS NOT DISTINCT FROM OLD.debtor_id
       AND NEW.status IS NOT DISTINCT FROM OLD.status
       AND NEW.amount_outstanding IS NOT DISTINCT FROM OLD.amount_outstanding
       AND NEW.amount IS NOT DISTINCT FROM OLD.amount
       AND NEW.is_archived IS NOT DISTINCT FROM OLD.is_archived
       AND NEW.user_id IS NOT DISTINCT FROM OLD.user_id THEN
      RETURN NEW;
    END IF;
    v_target_debtor_id := NEW.debtor_id;
    IF OLD.debtor_id IS DISTINCT FROM NEW.debtor_id THEN v_old_debtor_id := OLD.debtor_id; END IF;
  ELSIF TG_OP = 'DELETE' THEN v_target_debtor_id := OLD.debtor_id;
  ELSE v_target_debtor_id := NEW.debtor_id;
  END IF;

  IF v_target_debtor_id IS NOT NULL THEN
    SELECT coalesce(sum(b.balance),0), count(*) FILTER (WHERE b.balance > 0)::integer INTO v_total,v_count
    FROM public.invoices i JOIN public.debtors d ON d.id=i.debtor_id AND d.user_id=i.user_id
    CROSS JOIN LATERAL (SELECT public.invoice_open_balance(i.amount,i.amount_outstanding,i.status::text,i.is_archived) AS balance) b
    WHERE i.debtor_id=v_target_debtor_id;
    UPDATE public.debtors SET current_balance=v_total,total_open_balance=v_total,open_invoices_count=v_count WHERE id=v_target_debtor_id;
  END IF;
  IF v_old_debtor_id IS NOT NULL THEN
    SELECT coalesce(sum(b.balance),0), count(*) FILTER (WHERE b.balance > 0)::integer INTO v_total,v_count
    FROM public.invoices i JOIN public.debtors d ON d.id=i.debtor_id AND d.user_id=i.user_id
    CROSS JOIN LATERAL (SELECT public.invoice_open_balance(i.amount,i.amount_outstanding,i.status::text,i.is_archived) AS balance) b
    WHERE i.debtor_id=v_old_debtor_id;
    UPDATE public.debtors SET current_balance=v_total,total_open_balance=v_total,open_invoices_count=v_count WHERE id=v_old_debtor_id;
  END IF;
  RETURN coalesce(NEW,OLD);
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_debtor_invoice_totals()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  SELECT coalesce(sum(b.balance),0),count(*) FILTER (WHERE b.balance > 0)::integer
  INTO NEW.current_balance,NEW.open_invoices_count
  FROM public.invoices i
  CROSS JOIN LATERAL (SELECT public.invoice_open_balance(i.amount,i.amount_outstanding,i.status::text,i.is_archived) AS balance) b
  WHERE i.debtor_id=NEW.id AND i.user_id=NEW.user_id;
  NEW.total_open_balance:=NEW.current_balance;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.enforce_debtor_invoice_totals() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enforce_debtor_invoice_totals() TO service_role;
CREATE TRIGGER enforce_current_invoice_account_totals
BEFORE UPDATE OF current_balance,total_open_balance,open_invoices_count ON public.debtors
FOR EACH ROW EXECUTE FUNCTION public.enforce_debtor_invoice_totals();