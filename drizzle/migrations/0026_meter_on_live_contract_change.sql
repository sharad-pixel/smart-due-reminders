CREATE OR REPLACE FUNCTION public.remeter_on_live_contract_change()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
IF NEW.status IN ('imported','published','active') AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
  UPDATE public.invoice_usage SET monthly_invoice_count=monthly_invoice_count
  WHERE user_id=NEW.user_id AND month=to_char(now() AT TIME ZONE 'UTC','YYYY-MM') AND metering_version=1;
END IF;
RETURN NEW;
END $function$;
REVOKE EXECUTE ON FUNCTION public.remeter_on_live_contract_change() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS remeter_on_live_contract_change ON public.live_contract_imports;
CREATE TRIGGER remeter_on_live_contract_change AFTER INSERT OR UPDATE OF status ON public.live_contract_imports
FOR EACH ROW EXECUTE FUNCTION public.remeter_on_live_contract_change();