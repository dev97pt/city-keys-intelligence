import nodemailer from "npm:nodemailer@10.6.7";
import { corsHeaders, json, requireAdmin } from "../_shared/member.ts";
import { escapeHtml } from "../_shared/email.ts";

const SITE_URL = Deno.env.get("SITE_URL") ?? "https://city-keys-intelligence.vercel.app";
const SMTP_PORT = Number(Deno.env.get("SMTP_PORT") ?? 465);
const SMTP_USER = Deno.env.get("SMTP_USER") ?? "services@kingsncompany.com";

// Same design as supabase/templates
const html = (hello: string) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Welcome to Keys to the City</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f1ea;">
<div style="display:none;max-height:0;overflow:hidden;">Your membership application has been approved.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f1ea;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
<tr><td align="center" style="background-color:#0a0a0a;padding:28px 32px;border-radius:8px 8px 0 0;font-family:'Playfair Display',Georgia,'Times New Roman',serif;font-size:22px;font-weight:600;color:#e7cc98;">Keys to the City</td></tr>
<tr><td style="background-color:#ffffff;padding:40px 32px;border-radius:0 0 8px 8px;font-family:Inter,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#33312c;">
<h1 style="margin:0 0 16px;font-family:'Playfair Display',Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;font-weight:600;color:#0a0a0a;">Welcome to Keys to the City</h1>
<p style="margin:0 0 12px;">${hello}</p>
<p style="margin:0 0 12px;">Your membership application has been approved. You can now sign in with the email and password you chose when you applied.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0;"><tr><td style="background-color:#0a0a0a;border-radius:6px;"><a href="${SITE_URL}/login" style="display:inline-block;padding:14px 28px;font-family:Inter,Helvetica,Arial,sans-serif;font-size:16px;font-weight:600;color:#e7cc98;text-decoration:none;">Sign in to your account</a></td></tr></table>
</td></tr>
<tr><td align="center" style="padding:24px 32px;font-family:Inter,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.6;color:#66625a;">Keys to the City, by Kings &amp; Company<br>Questions? Email <a href="mailto:services@kingsncompany.com" style="color:#66625a;">services@kingsncompany.com</a></td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { admin, error } = await requireAdmin(req);
    if (error) return error;

    const { user_id } = await req.json().catch(() => ({}));
    if (typeof user_id !== "string") return json({ error: "user_id is required" }, 400);

    const { data: profile } = await admin.from("profiles").select("full_name, email, status").eq("id", user_id).maybeSingle();
    if (!profile?.email || profile.status !== "active") return json({ error: "This person is not an approved member." }, 400);

    const pass = Deno.env.get("SMTP_PASSWORD");
    if (!pass) {
      console.error("member-approved: SMTP_PASSWORD is not set; email not sent");
      return json({ sent: false });
    }

    const name = (profile.full_name ?? "").trim();
    const hello = name ? `Hello ${name},` : "Hello,";
    try {
      await nodemailer.createTransport({
        host: Deno.env.get("SMTP_HOST") ?? "mail.privateemail.com",
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: { user: SMTP_USER, pass },
      }).sendMail({
        from: { name: "Keys to the City", address: SMTP_USER },
        to: profile.email,
        subject: "Your Keys to the City membership is approved",
        text: `${hello}\n\nYour membership application has been approved. You can now sign in with the email and password you chose when you applied.\n\n${SITE_URL}/login\n\nQuestions? Email services@kingsncompany.com`,
        html: html(escapeHtml(hello)),
      });
    } catch (e) {
      console.error("member-approved: SMTP error", e);
      return json({ sent: false });
    }
    return json({ sent: true });
  } catch (e) {
    console.error("member-approved error:", e);
    return json({ error: "Something went wrong" }, 500);
  }
});
