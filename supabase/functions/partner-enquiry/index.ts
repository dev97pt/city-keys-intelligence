import { corsHeaders, json, requireMember } from "../_shared/member.ts";

// Keep these lists in step with src/config/partnerEnquiry.ts
const PROFESSIONALS = ["Lawyer", "Accountant", "Architect", "Mortgage Broker", "Real Estate Agent", "Property Manager", "Contractor / Construction", "Other"];
const STAGES = ["Just curious / exploring options", "Already done some research", "Ready for a consultation", "Ready to move forward immediately", "Other / Not sure yet"];
const TIMELINES = ["As soon as possible", "Within the next 3 months", "Within the next 6 months", "Within the next year", "Within the next 3 years"];
const DAILY_LIMIT = 5;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function sendEmail(subject: string, rows: [string, string][], replyTo: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("ENQUIRY_FROM_EMAIL");
  if (!key || !from) {
    console.error("partner-enquiry: RESEND_API_KEY or ENQUIRY_FROM_EMAIL is not set; email not sent");
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [Deno.env.get("ENQUIRY_TO_EMAIL") ?? "services@kingsncompany.com"],
        reply_to: replyTo,
        subject,
        text: rows.map(([k, v]) => `${k}: ${v}`).join("\n\n"),
        html: `<table cellpadding="8" style="font-family:sans-serif;font-size:14px">${rows
          .map(([k, v]) => `<tr><td valign="top"><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
          .join("")}</table>`,
      }),
    });
    if (!res.ok) console.error("partner-enquiry: Resend error", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("partner-enquiry: Resend request failed", e);
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { user, admin, error } = await requireMember(req);
    if (error) return error;

    const body = await req.json().catch(() => ({}));
    const professional = text(body.professional_type, 60);
    const other = text(body.professional_other, 200);
    const stage = text(body.stage, 60);
    const timeline = text(body.timeline, 60);
    const notes = text(body.notes, 4000);
    const phone = text(body.phone, 40);
    if (!PROFESSIONALS.includes(professional) || !STAGES.includes(stage) || !TIMELINES.includes(timeline)) {
      return json({ error: "Please answer every required question." }, 400);
    }
    if (professional === "Other" && !other) {
      return json({ error: "Please tell us which professional or service you need." }, 400);
    }

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await admin.from("partner_enquiries")
      .select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
    if ((count ?? 0) >= DAILY_LIMIT) {
      return json({ error: "You've sent several requests today. Please try again tomorrow." }, 429);
    }

    const { data: profile } = await admin.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    const fullName = profile?.full_name || user.email!;

    // Save first, so an email problem never loses an enquiry.
    const { data: saved, error: insertError } = await admin.from("partner_enquiries").insert({
      user_id: user.id,
      full_name: fullName,
      email: user.email!,
      phone: phone || null,
      professional_type: professional,
      professional_other: professional === "Other" ? other : null,
      stage,
      timeline,
      notes: notes || null,
    }).select("id").single();
    if (insertError) throw insertError;

    const needed = professional === "Other" ? `Other: ${other}` : professional;
    const sent = await sendEmail(`Partner enquiry: ${needed} (${fullName})`.replace(/[\r\n]+/g, " "), [
      ["Name", fullName],
      ["Email", user.email!],
      ["Phone", phone || "Not provided"],
      ["Professional needed", needed],
      ["Where they are in the process", stage],
      ["How soon", timeline],
      ["Notes", notes || "None"],
    ], user.email!);
    if (sent) await admin.from("partner_enquiries").update({ email_sent: true }).eq("id", saved.id);

    return json({ success: true });
  } catch (e) {
    console.error("partner-enquiry error:", e);
    return json({ error: "We couldn't send your request. Please try again." }, 500);
  }
});
