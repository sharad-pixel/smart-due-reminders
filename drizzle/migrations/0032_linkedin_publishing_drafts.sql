CREATE TABLE public.linkedin_posts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL,
 body text NOT NULL DEFAULT '',
 source_url text,
 source_title text,
 image_url text,
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending_approval','approved','scheduled','published','cancelled')),
 scheduled_at timestamptz,
 approved_at timestamptz,
 approved_by uuid,
 published_at timestamptz,
 published_url text,
 created_by uuid NOT NULL,
 updated_by uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX linkedin_posts_status_created_idx ON public.linkedin_posts(status,created_at DESC,id);
CREATE INDEX linkedin_posts_created_by_idx ON public.linkedin_posts(created_by);
CREATE INDEX linkedin_posts_approved_by_idx ON public.linkedin_posts(approved_by);
CREATE INDEX linkedin_posts_updated_by_idx ON public.linkedin_posts(updated_by);
GRANT SELECT ON public.linkedin_posts TO authenticated;
GRANT ALL ON public.linkedin_posts TO service_role;
ALTER TABLE public.linkedin_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Platform admins read LinkedIn drafts" ON public.linkedin_posts FOR SELECT TO authenticated USING ((select public.is_recouply_admin((select auth.uid()))));
CREATE TABLE public.linkedin_post_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 post_id uuid NOT NULL REFERENCES public.linkedin_posts(id) ON DELETE RESTRICT,
 actor_id uuid NOT NULL,
 event text NOT NULL,
 from_status text,
 to_status text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX linkedin_post_events_post_created_idx ON public.linkedin_post_events(post_id,created_at DESC);
CREATE INDEX linkedin_post_events_actor_idx ON public.linkedin_post_events(actor_id);
GRANT SELECT ON public.linkedin_post_events TO authenticated;
GRANT ALL ON public.linkedin_post_events TO service_role;
ALTER TABLE public.linkedin_post_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Platform admins read LinkedIn history" ON public.linkedin_post_events FOR SELECT TO authenticated USING ((select public.is_recouply_admin((select auth.uid()))));
CREATE FUNCTION public.log_linkedin_post_event() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_OP = 'INSERT' THEN
  INSERT INTO public.linkedin_post_events(post_id,actor_id,event,to_status) VALUES(NEW.id,NEW.updated_by,'created',NEW.status);
 ELSE
  NEW.updated_at := now();
  INSERT INTO public.linkedin_post_events(post_id,actor_id,event,from_status,to_status) VALUES(NEW.id,NEW.updated_by,CASE WHEN OLD.status <> NEW.status THEN 'status_changed' ELSE 'edited' END,OLD.status,NEW.status);
 END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.log_linkedin_post_event() FROM public,anon,authenticated;
CREATE TRIGGER linkedin_post_history BEFORE INSERT OR UPDATE ON public.linkedin_posts FOR EACH ROW EXECUTE FUNCTION public.log_linkedin_post_event();