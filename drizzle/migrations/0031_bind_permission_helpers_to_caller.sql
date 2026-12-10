CREATE OR REPLACE FUNCTION public.is_self_or_trusted_caller(p_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT p_user_id = auth.uid()
      OR coalesce(auth.role(), '') = 'service_role'
      OR (auth.uid() IS NULL AND coalesce(auth.role(), '') NOT IN ('anon', 'authenticated'));
$$;

CREATE OR REPLACE FUNCTION public.accessible_account_ids(p_user_id uuid)
 RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT x FROM (
  SELECT p_user_id AS x WHERE p_user_id IS NOT NULL
  UNION
  SELECT au.account_id FROM public.account_users au WHERE au.user_id = p_user_id AND au.status = 'active'
  UNION
  SELECT g.account_id FROM public.support_access_grants g
  WHERE g.revoked_at IS NULL AND g.expires_at > now()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user_id AND p.is_admin = true)
  UNION
  SELECT g.account_id FROM public.support_access_assignments a
  JOIN public.support_users su ON su.id = a.support_user_id AND su.auth_user_id = p_user_id AND su.is_active = true
  JOIN public.support_access_grants g ON g.id = a.grant_id AND g.revoked_at IS NULL AND g.expires_at > now()
  ) s WHERE public.is_self_or_trusted_caller(p_user_id);
$function$;

CREATE OR REPLACE FUNCTION public.can_access_organization(p_user_id uuid, p_org_id uuid)
 RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_self_or_trusted_caller(p_user_id) THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM organizations WHERE id = p_org_id AND owner_user_id = p_user_id) THEN RETURN true; END IF;
  RETURN EXISTS (SELECT 1 FROM account_users WHERE user_id = p_user_id AND organization_id = p_org_id AND status = 'active');
END;
$function$;

CREATE OR REPLACE FUNCTION public.can_write_as_account(p_user_id uuid, p_account_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT public.is_self_or_trusted_caller(p_user_id) AND (
    p_user_id = p_account_id
    OR public.is_support_with_write_access(p_user_id, p_account_id)
    OR EXISTS (SELECT 1 FROM public.account_users WHERE user_id = p_user_id AND account_id = p_account_id
               AND status = 'active' AND role IN ('owner', 'admin', 'member')));
$function$;

CREATE OR REPLACE FUNCTION public.clm_instance_role(p_user_id uuid, p_instance_id uuid)
 RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_email text; v_role text; v_account_id uuid; v_created_by uuid;
BEGIN
  IF p_user_id IS NULL OR p_instance_id IS NULL THEN RETURN NULL; END IF;
  IF NOT public.is_self_or_trusted_caller(p_user_id) THEN RETURN NULL; END IF;
  SELECT account_id, created_by INTO v_account_id, v_created_by FROM public.clm_template_instances WHERE id = p_instance_id;
  IF v_account_id IS NULL THEN RETURN NULL; END IF;
  IF public.can_write_as_account(p_user_id, v_account_id) THEN RETURN 'owner'; END IF;
  IF v_created_by = p_user_id THEN RETURN 'owner'; END IF;
  SELECT lower(email) INTO v_email FROM auth.users WHERE id = p_user_id;
  SELECT lower(role) INTO v_role FROM public.clm_instance_contacts
   WHERE instance_id = p_instance_id AND email IS NOT NULL AND lower(email) = v_email LIMIT 1;
  IF v_role IS NOT NULL THEN RETURN v_role; END IF;
  SELECT lower(role) INTO v_role FROM public.clm_external_access
   WHERE instance_id = p_instance_id AND lower(email) = v_email AND revoked_at IS NULL LIMIT 1;
  RETURN v_role;
END $function$;

CREATE OR REPLACE FUNCTION public.can_view_clm_instance(p_user_id uuid, p_instance_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT public.is_self_or_trusted_caller(p_user_id) AND (
    public.clm_instance_role(p_user_id, p_instance_id) IS NOT NULL OR public.is_recouply_admin(p_user_id));
$function$;

CREATE OR REPLACE FUNCTION public.get_available_referral_credits(p_user_id uuid)
 RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN public.is_self_or_trusted_caller(p_user_id) THEN COALESCE(SUM(credits_amount - credits_used), 0)::INTEGER ELSE 0 END
  FROM referral_credits WHERE user_id = p_user_id AND expires_at > now() AND credits_used < credits_amount;
$function$;

CREATE OR REPLACE FUNCTION public.accept_team_invite(p_token text, p_user_id uuid)
 RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_invite RECORD;
BEGIN
  IF p_user_id IS NULL OR NOT public.is_self_or_trusted_caller(p_user_id) THEN
    RETURN json_build_object('success', false, 'error', 'Not authorized');
  END IF;
  SELECT * INTO v_invite FROM public.account_users
  WHERE invite_token = p_token AND status = 'pending' AND invite_expires_at > now();
  IF v_invite IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Invalid or expired invite token');
  END IF;
  UPDATE public.account_users SET user_id = p_user_id, status = 'active', accepted_at = now(),
    invite_token = NULL, invite_expires_at = NULL, updated_at = now() WHERE id = v_invite.id;
  RETURN json_build_object('success', true, 'account_id', v_invite.account_id, 'role', v_invite.role, 'email', v_invite.email);
END;
$function$;

CREATE OR REPLACE FUNCTION public.clm_can_final_approve(p_user_id uuid, p_instance_id uuid)
 RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_account uuid; v_created_by uuid; v_email text;
BEGIN
  IF p_user_id IS NULL OR NOT public.is_self_or_trusted_caller(p_user_id) THEN RETURN false; END IF;
  SELECT account_id, created_by INTO v_account, v_created_by FROM public.clm_template_instances WHERE id = p_instance_id;
  IF v_account IS NULL THEN RETURN false; END IF;
  IF p_user_id = v_account OR v_created_by = p_user_id OR public.is_account_manager(p_user_id, v_account)
     OR public.is_support_with_write_access(p_user_id, v_account) THEN RETURN true; END IF;
  SELECT lower(email) INTO v_email FROM auth.users WHERE id = p_user_id;
  RETURN EXISTS (SELECT 1 FROM public.clm_instance_contacts WHERE instance_id = p_instance_id AND lower(email) = v_email AND lower(role) IN ('approver','legal','signer'))
      OR EXISTS (SELECT 1 FROM public.clm_external_access WHERE instance_id = p_instance_id AND revoked_at IS NULL AND lower(email) = v_email AND lower(role) IN ('approver','legal','signer'));
END $function$;
REVOKE ALL ON FUNCTION public.clm_can_final_approve(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.clm_can_final_approve(uuid, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.clm_finalize_instance(p_instance_id uuid, p_note text DEFAULT NULL::text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_account uuid; v_readiness jsonb; v_user uuid := auth.uid(); v_name text; v_version_id uuid;
BEGIN
  SELECT account_id INTO v_account FROM public.clm_template_instances WHERE id = p_instance_id;
  IF v_account IS NULL OR NOT public.clm_can_final_approve(v_user, p_instance_id) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  v_readiness := public.clm_compute_readiness(p_instance_id);
  IF (v_readiness->>'score')::int < 100 THEN
    RAISE EXCEPTION 'workspace not ready: score=%', v_readiness->>'score';
  END IF;
  SELECT coalesce(raw_user_meta_data->>'full_name', email) INTO v_name FROM auth.users WHERE id = v_user;
  UPDATE public.clm_section_revisions SET sealed_at = now()
    WHERE instance_id = p_instance_id AND approval_status = 'approved' AND sealed_at IS NULL;
  INSERT INTO public.clm_document_versions (instance_id, version_number, label, status, snapshot_sections, created_by, created_by_name, lifecycle_label, signed_sealed)
  SELECT p_instance_id,
    coalesce((SELECT max(version_number) FROM public.clm_document_versions WHERE instance_id = p_instance_id),0)+1,
    'Final Executable', 'approved',
    coalesce((SELECT jsonb_agg(row_to_json(s)) FROM public.clm_instance_sections s WHERE s.instance_id = p_instance_id),'[]'::jsonb),
    v_user, v_name, 'Ready for Signature', true
  RETURNING id INTO v_version_id;
  INSERT INTO public.clm_instance_finalization (instance_id, account_id, ready_for_signature, final_approved_at, final_approved_by, final_approved_by_name, locked_version_id, readiness_score, blockers, updated_at)
    VALUES (p_instance_id, v_account, true, now(), v_user, v_name, v_version_id, 100, '[]'::jsonb, now())
    ON CONFLICT (instance_id) DO UPDATE SET ready_for_signature = true, final_approved_at = now(), final_approved_by = v_user,
      final_approved_by_name = v_name, locked_version_id = v_version_id, readiness_score = 100, blockers = '[]'::jsonb, updated_at = now();
  UPDATE public.clm_template_instances SET status = 'approved', updated_at = now() WHERE id = p_instance_id;
  INSERT INTO public.clm_audit_log (instance_id, event_type, actor_id, actor_name, payload)
    VALUES (p_instance_id, 'final_approval', v_user, v_name, jsonb_build_object('version_id', v_version_id, 'note', p_note));
  RETURN jsonb_build_object('ok', true, 'version_id', v_version_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.prevent_owner_self_promotion()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.role = 'owner' AND (TG_OP = 'INSERT' OR OLD.role IS DISTINCT FROM 'owner')
     AND auth.uid() IS NOT NULL AND coalesce(auth.role(), '') <> 'service_role'
     AND auth.uid() <> NEW.account_id
     AND NOT EXISTS (SELECT 1 FROM public.account_users WHERE account_id = NEW.account_id AND user_id = auth.uid() AND role = 'owner' AND status = 'active') THEN
    RAISE EXCEPTION 'Only an account owner can assign the owner role';
  END IF;
  RETURN NEW;
END $function$;
DROP TRIGGER IF EXISTS prevent_owner_self_promotion ON public.account_users;
CREATE TRIGGER prevent_owner_self_promotion BEFORE INSERT OR UPDATE OF role ON public.account_users
  FOR EACH ROW EXECUTE FUNCTION public.prevent_owner_self_promotion();

REVOKE EXECUTE ON FUNCTION public.clm_finalize_instance(uuid, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.accept_team_invite(text, uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_available_referral_credits(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.clean_old_login_attempts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_dismissed_user_alerts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_action_rate_limit(text, text, integer, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_daily_usage(uuid, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clean_old_login_attempts() TO service_role;
GRANT EXECUTE ON FUNCTION public.cleanup_dismissed_user_alerts() TO service_role;
GRANT EXECUTE ON FUNCTION public.check_action_rate_limit(text, text, integer, integer, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.check_daily_usage(uuid, text, integer) TO service_role;