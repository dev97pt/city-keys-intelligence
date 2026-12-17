-- Email the team once when an applicant confirms their email address.
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- One row per applicant already announced. Only the service role can use it.
CREATE TABLE public.application_notices (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.application_notices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.application_notices FROM anon, authenticated;
GRANT ALL ON public.application_notices TO service_role;

CREATE FUNCTION public.notify_application_received()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  PERFORM net.http_post(
    url := 'https://pfosviuwssonofetgxnd.supabase.co/functions/v1/application-received',
    body := jsonb_build_object('user_id', NEW.id),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- A notification problem must never stop someone confirming their email.
  RAISE WARNING 'notify_application_received: %', SQLERRM;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.notify_application_received() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_auth_user_confirmed
AFTER UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW
WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
EXECUTE FUNCTION public.notify_application_received();
