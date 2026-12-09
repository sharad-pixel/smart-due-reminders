CREATE OR REPLACE FUNCTION public.enforce_contract_lifecycle()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status = 'voided' THEN RAISE EXCEPTION 'A voided contract cannot be deleted or restored'; END IF;
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'voided' THEN
    RAISE EXCEPTION 'Voiding is permanent. This contract cannot be changed or restored';
  END IF;
  IF NEW.status = 'voided' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'voided') THEN
    IF coalesce(current_setting('app.contract_void_confirmed', true), '') <> NEW.id::text THEN
      RAISE EXCEPTION 'Explicit confirmation is required to permanently void a contract';
    END IF;
  END IF;
  IF NEW.status IN ('archived', 'voided') THEN
    NEW.contract_value := NULL;
    NEW.metrics_jsonb := NULL;
    NEW.metrics_computed_at := NULL;
    NEW.staged_fields := NULL;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.enforce_contract_lifecycle() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER enforce_contract_lifecycle BEFORE INSERT OR UPDATE OR DELETE ON public.live_contract_imports FOR EACH ROW EXECUTE FUNCTION public.enforce_contract_lifecycle();

CREATE OR REPLACE FUNCTION public.apply_contract_lifecycle()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status NOT IN ('archived', 'voided') OR OLD.status = NEW.status THEN RETURN NEW; END IF;
  INSERT INTO public.live_contract_audit_log(account_id, user_id, import_id, event_type, event_details)
    VALUES (NEW.account_id, coalesce(auth.uid(), NEW.user_id), NEW.id,
      CASE WHEN NEW.status = 'voided' THEN 'contract_voided' ELSE 'contract_archived' END,
      CASE WHEN NEW.status = 'archived' THEN jsonb_build_object('previous_status', OLD.status, 'historical_contract_value', OLD.contract_value, 'historical_metrics', OLD.metrics_jsonb)
      ELSE jsonb_build_object('previous_status', OLD.status, 'irreversible', true) END);
  IF NEW.status = 'archived' THEN
    UPDATE public.contract_critical_dates SET alert_enabled = false WHERE import_id = NEW.id;
  ELSE
    DELETE FROM public.asc606_guidance_messages WHERE contract_id = NEW.id;
    DELETE FROM public.asc606_assessments WHERE contract_id = NEW.id;
    DELETE FROM public.ai_assessments WHERE subject_type = 'contract' AND subject_id = NEW.id::text;
    DELETE FROM public.live_contract_extracted_fields WHERE import_id = NEW.id;
    DELETE FROM public.live_contract_extractions WHERE import_id = NEW.id;
    DELETE FROM public.contract_risk_flags WHERE import_id = NEW.id;
    DELETE FROM public.contract_poc_details WHERE import_id = NEW.id;
    DELETE FROM public.contract_revenue_items WHERE import_id = NEW.id;
    DELETE FROM public.contract_critical_dates WHERE import_id = NEW.id;
    DELETE FROM public.contract_invoice_schedules WHERE import_id = NEW.id;
    DELETE FROM public.contract_custom_triggers WHERE import_id = NEW.id;
    DELETE FROM public.live_contract_review_queue WHERE import_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.apply_contract_lifecycle() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER apply_contract_lifecycle AFTER UPDATE OF status ON public.live_contract_imports FOR EACH ROW EXECUTE FUNCTION public.apply_contract_lifecycle();

CREATE OR REPLACE FUNCTION public.set_contract_lifecycle(p_import_id uuid, p_status text, p_confirm_void boolean DEFAULT false)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE c public.live_contract_imports;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF p_status NOT IN ('archived','voided') THEN RAISE EXCEPTION 'Invalid lifecycle action'; END IF;
  SELECT * INTO c FROM public.live_contract_imports WHERE id = p_import_id FOR UPDATE;
  IF NOT FOUND OR NOT public.can_write_as_account(auth.uid(), c.account_id) THEN RAISE EXCEPTION 'Not authorized to change this contract'; END IF;
  IF c.status = 'voided' THEN RAISE EXCEPTION 'This contract is already permanently voided'; END IF;
  IF p_status = 'voided' AND NOT coalesce(p_confirm_void, false) THEN RAISE EXCEPTION 'Confirm permanent assessment removal before voiding'; END IF;
  IF p_status = 'voided' THEN PERFORM set_config('app.contract_void_confirmed', c.id::text, true); END IF;
  UPDATE public.live_contract_imports SET status = p_status, updated_at = now() WHERE id = p_import_id;
END;
$$;
REVOKE ALL ON FUNCTION public.set_contract_lifecycle(uuid,text,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_contract_lifecycle(uuid,text,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.reject_inactive_contract_analysis()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE contract_id_value uuid; contract_status text;
BEGIN
  IF TG_TABLE_NAME = 'ai_assessments' THEN
    IF NEW.subject_type <> 'contract' THEN RETURN NEW; END IF;
    contract_id_value := NEW.subject_id::uuid;
  ELSIF TG_TABLE_NAME IN ('asc606_assessments','asc606_guidance_messages') THEN
    contract_id_value := NEW.contract_id;
  ELSE
    contract_id_value := NEW.import_id;
  END IF;
  SELECT status INTO contract_status FROM public.live_contract_imports WHERE id = contract_id_value FOR SHARE;
  IF contract_status IN ('archived','voided') THEN RAISE EXCEPTION 'Archived or voided contracts cannot receive new assessments or analysis'; END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.reject_inactive_contract_analysis() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT OR UPDATE ON public.asc606_assessments FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT OR UPDATE ON public.asc606_guidance_messages FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT OR UPDATE ON public.ai_assessments FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT OR UPDATE ON public.live_contract_extracted_fields FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT OR UPDATE ON public.live_contract_extractions FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT ON public.contract_invoice_schedules FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT ON public.contract_critical_dates FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();
CREATE TRIGGER reject_inactive_contract_analysis BEFORE INSERT OR UPDATE ON public.contract_revenue_items FOR EACH ROW EXECUTE FUNCTION public.reject_inactive_contract_analysis();

UPDATE public.live_contract_imports SET contract_value = NULL, metrics_jsonb = NULL, metrics_computed_at = NULL, staged_fields = NULL WHERE status = 'archived';