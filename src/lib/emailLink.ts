import type { EmailOtpType } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const EMAIL_LINK_TYPES: readonly EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

let pending: Promise<void> | null = null;

/**
 * Links in account emails (supabase/templates) carry ?token_hash=…&type=… instead of a Supabase redirect,
 * so they work in any browser, not only the one that asked for the email. This signs the visitor in from
 * such a link, once, and takes the token out of the address.
 */
export function consumeEmailLink(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  pending ??= (async () => {
    const url = new URL(window.location.href);
    const tokenHash = url.searchParams.get("token_hash");
    const type = url.searchParams.get("type") as EmailOtpType | null;
    if (!tokenHash || !type || !EMAIL_LINK_TYPES.includes(type)) return;
    url.searchParams.delete("token_hash");
    url.searchParams.delete("type");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    // A used or expired link leaves the visitor signed out; the page they land on handles that.
    await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  })();
  return pending;
}

/** For tests only. */
export function resetEmailLinkForTests() {
  pending = null;
}
