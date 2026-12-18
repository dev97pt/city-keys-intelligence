import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  // PKCE: Google and Apple sign-in come back with a one-time code that only this browser can exchange, not with tokens in the address.
  { auth: { flowType: "pkce" } },
);
