import { supabase } from "@/integrations/supabase/client";

/** Emails a newly approved member and returns the toast describing what happened. */
export async function sendApprovalEmail(userId: string) {
  const { data, error } = await supabase.functions.invoke("member-approved", { body: { user_id: userId } });
  return !error && data?.sent
    ? { title: "Member approved", description: "We've emailed them to say they can sign in." }
    : { title: "Member approved", description: "The email to them couldn't be sent, so please let them know yourself." };
}
