// Disposable in-memory database only. No live credentials, URLs or network clients.
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO anon,authenticated,service_role;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
CREATE FUNCTION public.can_write_as_account(uuid,uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
CREATE TABLE public.profiles(id uuid PRIMARY KEY, email text, plan_type text, plan_id uuid, invoice_limit numeric, admin_override boolean DEFAULT false);
CREATE TABLE public.plans(id uuid PRIMARY KEY, name text, credit_allotment numeric);
CREATE TABLE public.asc606_credit_wallets(account_id uuid PRIMARY KEY, balance_credits numeric NOT NULL DEFAULT 0, pending_overage_credits numeric NOT NULL DEFAULT 0, lifetime_consumed numeric NOT NULL DEFAULT 0, overage_enabled boolean NOT NULL DEFAULT false);
CREATE TABLE public.asc606_credit_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), account_id uuid NOT NULL, delta numeric NOT NULL, kind text NOT NULL, service text, reference_id uuid, unit_price_cents integer, effective_unit_price_cents numeric, created_by uuid, note text, prepaid_credits numeric NOT NULL DEFAULT 0, overage_credits numeric NOT NULL DEFAULT 0, included_credits numeric NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.invoice_usage(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, month text NOT NULL, metering_version integer NOT NULL DEFAULT 1, monthly_invoice_count integer NOT NULL DEFAULT 0, live_contract_count integer NOT NULL DEFAULT 0, live_contract_credits numeric NOT NULL DEFAULT 0, credit_allowance numeric, included_invoices_used integer NOT NULL DEFAULT 0, overage_invoices integer NOT NULL DEFAULT 0, overage_charges_total numeric NOT NULL DEFAULT 0, prepaid_credits_used numeric NOT NULL DEFAULT 0, wallet_overage_credits numeric NOT NULL DEFAULT 0, wallet_metered_credits numeric NOT NULL DEFAULT 0);
CREATE TABLE public.live_contract_usage_entries(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), account_id uuid NOT NULL, contract_id uuid NOT NULL, month text NOT NULL, entry_reason text NOT NULL DEFAULT 'added_in_term', first_counted_at timestamptz NOT NULL DEFAULT now(), UNIQUE(account_id,month,contract_id));
CREATE TABLE public.live_contract_imports(id uuid PRIMARY KEY, user_id uuid NOT NULL, status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());`);
await db.exec(await Bun.file('drizzle/migrations/0038_ai_only_credit_usage.sql').text());
await db.exec(`CREATE TRIGGER meter_invoice_wallet_usage AFTER INSERT OR UPDATE OF monthly_invoice_count ON public.invoice_usage FOR EACH ROW EXECUTE FUNCTION public.meter_invoice_wallet_usage();`);
await db.exec(await Bun.file('tests/aiOnlyInvoiceMetering.sql').text());
await db.close();
console.log('Disposable AI-only metering checks passed. No production access.');
