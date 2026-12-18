/**
 * Asks the live Supabase auth server to send people somewhere it must not, and checks it refuses.
 * Talks to the real project, so it only runs when asked: LIVE_AUTH_TEST=1 npm test
 *
 * How: start Google sign-in with a return address, then answer the callback as if the person had
 * cancelled. The server then sends the browser to the return address it actually kept.
 */
import { describe, expect, it } from "vitest";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
const FALLBACK = "https://www.kingsncompany.com/KTTC";

async function keptReturnAddress(redirectTo: string) {
  const start = await fetch(
    `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`,
    { redirect: "manual", headers: { apikey: KEY } },
  );
  const state = new URL(start.headers.get("location")!).searchParams.get("state");
  expect(state).toBeTruthy();
  const back = await fetch(`${SUPABASE_URL}/auth/v1/callback?state=${state}&error=access_denied&error_description=test`, {
    redirect: "manual",
  });
  return back.headers.get("location")!.split(/[?#]/)[0];
}

describe.skipIf(!process.env.LIVE_AUTH_TEST)("live auth server redirects", () => {
  it.each([
    "https://evil.example/steal",
    "https://www.kingsncompany.com.evil.example/KTTC",
    "https://evil.example/?x=https://www.kingsncompany.com/KTTC/",
    "//evil.example/KTTC",
    "http://localhost:8080/login",
  ])("refuses %s", async (target) => {
    expect(await keptReturnAddress(target)).toBe(FALLBACK);
  });

  it("keeps an allowed address", async () => {
    expect(await keptReturnAddress(`${FALLBACK}/login`)).toBe(`${FALLBACK}/login`);
  });

  it("rejects a forged state", async () => {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/callback?state=00000000-0000-0000-0000-000000000000&code=abc`, {
      redirect: "manual",
    });
    expect(res.headers.get("location")).toContain("bad_oauth_state");
  });
}, 30_000);
