import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../drizzle/migrations/0015_contract_void_and_archive_lifecycle.sql", import.meta.url), "utf8");

test("archiving sets contract values and cached financial metrics to NULL", () => {
  expect(migration).toMatch(/NEW\.status IN \('archived', 'voided'\)[\s\S]*?NEW\.contract_value := NULL;[\s\S]*?NEW\.metrics_jsonb := NULL;/);
  expect(migration).toContain("'historical_contract_value', OLD.contract_value");
});

test("voiding removes both assessment types and their extracted analysis", () => {
  for (const statement of [
    "DELETE FROM public.asc606_assessments WHERE contract_id = NEW.id;",
    "DELETE FROM public.ai_assessments WHERE subject_type = 'contract' AND subject_id = NEW.id::text;",
    "DELETE FROM public.live_contract_extracted_fields WHERE import_id = NEW.id;",
    "DELETE FROM public.live_contract_extractions WHERE import_id = NEW.id;",
  ]) expect(migration).toContain(statement);
  expect(migration).not.toMatch(/DELETE FROM public\.(invoices|payments|asc606_credit_ledger)\b/);
});

test("voided contracts cannot be restored or receive new assessments", () => {
  expect(migration).toMatch(/TG_OP = 'UPDATE' AND OLD\.status = 'voided' THEN\s+RAISE EXCEPTION/);
  expect(migration).toMatch(/contract_status IN \('archived','voided'\) THEN RAISE EXCEPTION/);
  expect(migration).toMatch(/BEFORE INSERT OR UPDATE ON public\.asc606_assessments/);
});

test("voiding requires confirmation and existing contract write access", () => {
  expect(migration).toMatch(/p_status = 'voided' AND NOT coalesce\(p_confirm_void, false\) THEN RAISE EXCEPTION/);
  expect(migration).toContain("NOT public.can_write_as_account(auth.uid(), c.account_id)");
  expect(migration).toContain("SECURITY INVOKER");
});