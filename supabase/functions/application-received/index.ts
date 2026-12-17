import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { json } from "../_shared/member.ts";
import { emailTeam } from "../_shared/email.ts";

// Called by a database trigger once an applicant has confirmed their email and accepted the terms. It needs no secret:
// it only accepts an id, checks everything itself, and emails the team once per applicant.
Deno.serve(async (req) => {
  try {
    const { user_id } = await req.json().catch(() => ({}));
    if (typeof user_id !== "string" || !/^[0-9a-f-]{36}$/i.test(user_id)) return json({ error: "Invalid request" }, 400);

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const { data } = await admin.auth.admin.getUserById(user_id);
    const user = data?.user;
    const { data: profile } = await admin.from("profiles").select("full_name, status").eq("id", user_id).maybeSingle();
    if (!user?.email || !user.email_confirmed_at || !user.user_metadata?.terms_version || profile?.status !== "pending") return json({ success: true });

    // The primary key makes this the one and only claim for this applicant.
    const { error: claimError } = await admin.from("application_notices").insert({ user_id });
    if (claimError) return json({ success: true });

    const name = profile.full_name || user.email;
    const sent = await emailTeam(`New membership application: ${name}`, [
      ["Name", name],
      ["Email", user.email],
      ["Review it", `${Deno.env.get("SITE_URL") ?? "https://www.kingsncompany.com/KTTC"}/dashboard/admin`],
    ], user.email);
    if (!sent) await admin.from("application_notices").delete().eq("user_id", user_id);
    return json({ success: true });
  } catch (e) {
    console.error("application-received error:", e);
    return json({ error: "Something went wrong" }, 500);
  }
});
