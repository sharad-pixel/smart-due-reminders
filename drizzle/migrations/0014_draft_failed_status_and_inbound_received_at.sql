ALTER TYPE public.draft_status ADD VALUE IF NOT EXISTS 'failed';
ALTER TABLE public.inbound_emails ADD COLUMN IF NOT EXISTS received_at timestamptz DEFAULT now();
UPDATE public.inbound_emails SET received_at = created_at WHERE received_at IS NULL OR received_at <> created_at;
CREATE INDEX IF NOT EXISTS inbound_emails_received_at_idx ON public.inbound_emails (received_at DESC);