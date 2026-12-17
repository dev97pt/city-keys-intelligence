import { createClient } from "npm:@supabase/supabase-js@2.57.2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function requireUser(req: Request) {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );
  if (!token) return { error: json({ error: "Please sign in and try again." }, 401) };

  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return { error: json({ error: "Please sign in and try again." }, 401) };
  return { user: data.user, admin };
}

/** Returns the signed-in, approved member, or a ready-made error response. */
export async function requireMember(req: Request) {
  const caller = await requireUser(req);
  if (caller.error) return caller;
  const { data: approved } = await caller.admin.rpc("is_approved_member", { _user_id: caller.user.id });
  return approved ? caller : { error: json({ error: "Your membership isn't active yet." }, 403) };
}

/** Returns the signed-in admin, or a ready-made error response. */
export async function requireAdmin(req: Request) {
  const caller = await requireUser(req);
  if (caller.error) return caller;
  const { data: isAdmin } = await caller.admin.rpc("has_role", { _user_id: caller.user.id, _role: "admin" });
  return isAdmin ? caller : { error: json({ error: "Admins only." }, 403) };
}
