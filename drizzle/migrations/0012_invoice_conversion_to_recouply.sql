ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS converted_from_source text,
  ADD COLUMN IF NOT EXISTS converted_at timestamptz;

CREATE OR REPLACE FUNCTION public.protect_converted_invoices()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.converted_from_source IS NOT NULL
     AND NEW.integration_source IN ('stripe','quickbooks','xero')
     AND NEW.integration_source IS DISTINCT FROM OLD.integration_source THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_protect_converted_invoices ON public.invoices;
CREATE TRIGGER trg_protect_converted_invoices
BEFORE UPDATE ON public.invoices
FOR EACH ROW EXECUTE FUNCTION public.protect_converted_invoices();