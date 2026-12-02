import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../drizzle/migrations/0007_restrict_field_definitions_and_document_reads.sql", import.meta.url), "utf8");

test("field definitions require an authenticated caller rather than accepting every row", () => {
  expect(migration).toMatch(/ALTER POLICY "Authenticated users can view field definitions"\s+ON public\.data_center_field_definitions\s+TO authenticated\s+USING \(\(select auth\.uid\(\)\) IS NOT NULL\)/);
});

test("blanket public document access is removed without changing account and uploader policies", () => {
  expect(migration).toContain('DROP POLICY IF EXISTS "Public documents are accessible to everyone" ON storage.objects;');
  expect(migration.match(/(?:ALTER|DROP|CREATE) POLICY/g)?.length).toBe(2);
  expect(migration).not.toContain('"Uploaders read private document files"');
  expect(migration).not.toContain('"Users can view documents they have access to"');
});