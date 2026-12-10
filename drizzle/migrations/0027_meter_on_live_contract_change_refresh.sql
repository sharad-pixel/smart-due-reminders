CREATE OR REPLACE FUNCTION public.remeter_on_live_contract_change()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
IF NEW.status IN ('imported','published','active') AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
  PERFORM public.refresh_monthly_invoice_usage(NEW.user_id);
END IF;
RETURN NEW;
END $function$;