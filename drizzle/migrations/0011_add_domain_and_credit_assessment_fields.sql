ALTER TABLE public.branding_settings
  ADD COLUMN IF NOT EXISTS business_domain TEXT;

ALTER TABLE public.debtors
  ADD COLUMN IF NOT EXISTS domain TEXT,
  ADD COLUMN IF NOT EXISTS credit_limit_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS credit_limit_notes TEXT,
  ADD COLUMN IF NOT EXISTS credit_assessment_data JSONB;