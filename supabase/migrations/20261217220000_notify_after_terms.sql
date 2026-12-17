-- Google and Apple confirm the email address straight away, before the person has accepted the terms.
-- So tell the team once an applicant has done both, in whichever order.
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;

CREATE TRIGGER on_auth_user_applied
AFTER UPDATE ON auth.users
FOR EACH ROW
WHEN (
  NEW.email_confirmed_at IS NOT NULL
  AND NEW.raw_user_meta_data->>'terms_version' IS NOT NULL
  AND (OLD.email_confirmed_at IS NULL OR OLD.raw_user_meta_data->>'terms_version' IS NULL)
)
EXECUTE FUNCTION public.notify_application_received();
