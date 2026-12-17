import { FunctionsHttpError } from "@supabase/supabase-js";

/** Reads the message our edge functions return, with a fallback for network failures. */
export async function functionErrorMessage(error: unknown, fallback: string) {
  if (error instanceof FunctionsHttpError) {
    const body = await (error.context as Response).json().catch(() => null);
    if (typeof body?.error === "string") return body.error;
  }
  return fallback;
}
