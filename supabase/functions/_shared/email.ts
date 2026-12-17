export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Emails the Kings 'n Company team through Resend. Returns false if it could not be sent. */
export async function emailTeam(subject: string, rows: [string, string][], replyTo: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("ENQUIRY_FROM_EMAIL");
  if (!key || !from) {
    console.error("emailTeam: RESEND_API_KEY or ENQUIRY_FROM_EMAIL is not set; email not sent");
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
        subject: subject.replace(/[\r\n]+/g, " "),
        text: rows.map(([k, v]) => `${k}: ${v}`).join("\n\n"),
        html: `<table cellpadding="8" style="font-family:sans-serif;font-size:14px">${rows
          .map(([k, v]) => `<tr><td valign="top"><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
          .join("")}</table>`,
      }),
    });
    if (!res.ok) console.error("emailTeam: Resend error", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("emailTeam: Resend request failed", e);
    return false;
  }
}
