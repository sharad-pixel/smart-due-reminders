CREATE OR REPLACE FUNCTION public.log_linkedin_post_event() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_OP = 'INSERT' THEN
  INSERT INTO public.linkedin_post_events(post_id,actor_id,event,to_status) VALUES(NEW.id,NEW.updated_by,'created',NEW.status);
 ELSE
  INSERT INTO public.linkedin_post_events(post_id,actor_id,event,from_status,to_status) VALUES(NEW.id,NEW.updated_by,CASE WHEN OLD.status <> NEW.status THEN 'status_changed' ELSE 'edited' END,OLD.status,NEW.status);
 END IF;
 RETURN NEW;
END;
$$;
DROP TRIGGER linkedin_post_history ON public.linkedin_posts;
CREATE TRIGGER linkedin_post_history AFTER INSERT OR UPDATE ON public.linkedin_posts FOR EACH ROW EXECUTE FUNCTION public.log_linkedin_post_event();
CREATE FUNCTION public.linkedin_post_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.updated_at := clock_timestamp(); RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.linkedin_post_updated_at() FROM public,anon,authenticated;
CREATE TRIGGER linkedin_post_update_timestamp BEFORE UPDATE ON public.linkedin_posts FOR EACH ROW EXECUTE FUNCTION public.linkedin_post_updated_at();