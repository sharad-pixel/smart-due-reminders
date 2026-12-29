-- All fixtures exist only inside the disposable local driver, never on live Cloud.
INSERT INTO organizations VALUES ('00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002');
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM consumption_services WHERE enabled) OR EXISTS(SELECT 1 FROM consumption_price_versions WHERE approved) THEN RAISE EXCEPTION 'Catalog must start disabled and provisional'; END IF;
 IF has_function_privilege('authenticated','public.consumption_reserve(uuid,text,text,numeric,uuid,uuid)','execute') OR has_function_privilege('anon','public.consumption_apply_payment(uuid,text,text,numeric,text)','execute') THEN RAISE EXCEPTION 'Financial functions exposed'; END IF;
 IF has_table_privilege('authenticated','consumption_wallets','insert') OR has_table_privilege('authenticated','consumption_ledger','update') THEN RAISE EXCEPTION 'Client financial writes exposed'; END IF;
END $$;
INSERT INTO consumption_purchases(id,organization_id,amount_usd) VALUES ('20000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',10),('20000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002',10);
DO $$ DECLARE rejected boolean:=false; BEGIN
 BEGIN PERFORM consumption_apply_payment('20000000-0000-0000-0000-000000000001','cs_a','pi_a',10,'usd'); EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected OR EXISTS(SELECT 1 FROM consumption_wallets) THEN RAISE EXCEPTION 'Disabled rollout accepted payment'; END IF;
END $$;
INSERT INTO consumption_rollouts(organization_id,enabled) SELECT id,true FROM organizations;
UPDATE consumption_services SET enabled=true;
-- Prices are immutable even for service writes; add an approved version in the local fixture only.
INSERT INTO consumption_price_versions(service_key,unit_price_usd,approved) SELECT service_key,unit_price_usd,true FROM consumption_price_versions;
SELECT consumption_apply_payment('20000000-0000-0000-0000-000000000001','cs_a','pi_a',10,'usd');
SELECT consumption_apply_payment('20000000-0000-0000-0000-000000000001','cs_a','pi_a',10,'usd');
SELECT consumption_apply_payment('20000000-0000-0000-0000-000000000002','cs_b','pi_b',10,'usd');
DO $$ DECLARE e uuid; v numeric; rejected boolean:=false; BEGIN
 IF (SELECT balance_usd FROM consumption_wallets WHERE organization_id='00000000-0000-0000-0000-000000000001')<>10 OR (SELECT count(*) FROM consumption_ledger WHERE kind='deposit')<>2 THEN RAISE EXCEPTION 'Duplicate deposit charged'; END IF;
 e:=(consumption_reserve('00000000-0000-0000-0000-000000000001','success','collections_generation',2,null)->>'event_id')::uuid;
 PERFORM consumption_reserve('00000000-0000-0000-0000-000000000001','success','collections_generation',2,null);
 IF (SELECT reserved_usd FROM consumption_wallets WHERE organization_id='00000000-0000-0000-0000-000000000001')<>0.20 THEN RAISE EXCEPTION 'Retry duplicated hold'; END IF;
 BEGIN PERFORM consumption_reserve('00000000-0000-0000-0000-000000000001','success','collections_generation',3,null); EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'Conflicting retry accepted'; END IF;
 PERFORM consumption_complete(e,1,'accepted-a'); PERFORM consumption_complete(e,1,'accepted-a');
 IF (SELECT balance_usd FROM consumption_wallets WHERE organization_id='00000000-0000-0000-0000-000000000001')<>9.90 OR (SELECT reserved_usd FROM consumption_wallets WHERE organization_id='00000000-0000-0000-0000-000000000001')<>0 THEN RAISE EXCEPTION 'Partial success/retry not reconciled'; END IF;
 e:=(consumption_reserve('00000000-0000-0000-0000-000000000001','failed','contract_analysis',1,null)->>'event_id')::uuid;
 PERFORM consumption_release(e,'Failed extraction'); PERFORM consumption_release(e,'Retry release');
 IF (SELECT balance_usd FROM consumption_wallets WHERE organization_id='00000000-0000-0000-0000-000000000001')<>9.90 THEN RAISE EXCEPTION 'Failure charged'; END IF;
 rejected:=false; BEGIN PERFORM consumption_complete(e,1,'bad-outcome'); EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'Released failure settled'; END IF;
 IF (SELECT sum(amount_usd) FROM consumption_ledger WHERE organization_id='00000000-0000-0000-0000-000000000001')<>9.90 OR (SELECT sum(reservation_delta_usd) FROM consumption_ledger WHERE organization_id='00000000-0000-0000-0000-000000000001')<>0 THEN RAISE EXCEPTION 'Ledger not reconciled'; END IF;
 rejected:=false; BEGIN DELETE FROM consumption_ledger WHERE event_id=e; EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'History deleted'; END IF;
END $$;
UPDATE consumption_wallets SET daily_limit_usd=0.20 WHERE organization_id='00000000-0000-0000-0000-000000000001';
DO $$ DECLARE rejected boolean:=false; BEGIN
 BEGIN PERFORM consumption_reserve('00000000-0000-0000-0000-000000000001','budget','agent_execution',1,null); EXCEPTION WHEN raise_exception THEN rejected:=true; END;
 IF NOT rejected THEN RAISE EXCEPTION 'Daily budget ignored'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',false);
SET ROLE authenticated;
DO $$ BEGIN
 IF (SELECT count(*) FROM consumption_wallets)<>1 OR (SELECT count(*) FROM consumption_wallets WHERE organization_id='00000000-0000-0000-0000-000000000002')<>0 THEN RAISE EXCEPTION 'Cross-tenant wallet read'; END IF;
END $$;
RESET ROLE;
