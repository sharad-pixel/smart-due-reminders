CREATE OR REPLACE FUNCTION public.remeter_on_live_contract_change()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
IF NEW.status IN ('imported','published','active') AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM NEW.status)
   AND EXISTS (SELECT 1 FROM auth.users WHERE id=NEW.user_id) THEN
  BEGIN
    PERFORM public.refresh_monthly_invoice_usage(NEW.user_id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'live contract re-meter skipped for %: %', NEW.user_id, SQLERRM;
  END;
END IF;
RETURN NEW;
END $function$;