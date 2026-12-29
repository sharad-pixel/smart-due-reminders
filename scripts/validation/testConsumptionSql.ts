// Disposable in-memory database only. No live credentials, URLs or network clients.
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO anon,authenticated,service_role; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
CREATE TABLE public.organizations(id uuid PRIMARY KEY, owner_user_id uuid NOT NULL);
CREATE FUNCTION public.can_access_organization(p_user uuid,p_org uuid) RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM organizations WHERE id=p_org AND owner_user_id=p_user) $$;
CREATE FUNCTION public.is_recouply_admin(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;`);
await db.exec(await Bun.file('drizzle/migrations/0036_consumption_billing_disabled_foundation.sql').text());
await db.exec(await Bun.file('drizzle/migrations/0037_consumption_admin_read_summary.sql').text());
await db.exec(await Bun.file('tests/consumptionLedger.sql').text());
const org = '00000000-0000-0000-0000-000000000002';
const results = await Promise.all(Array.from({length:100}, (_,i) => db.query(
  `select consumption_reserve($1,$2,'agent_execution',1,null) as result`, [org, `concurrent-${i}`]
).then(() => true, () => false)));
if (results.filter(Boolean).length !== 40) throw new Error('100 competing requests must reserve at most forty $0.25 actions from $10');
await db.exec(`DO $$ DECLARE e record; BEGIN FOR e IN SELECT id FROM consumption_events WHERE organization_id='${org}' LOOP PERFORM consumption_complete(e.id,1,'provider-'||e.id::text); END LOOP;
IF (SELECT balance_usd FROM consumption_wallets WHERE organization_id='${org}')<>0 OR (SELECT reserved_usd FROM consumption_wallets WHERE organization_id='${org}')<>0 THEN RAISE EXCEPTION 'Concurrent settlement did not reconcile'; END IF; END $$;`);
await db.close();
console.log('Disposable SQL financial and permission checks passed. No production access.');
