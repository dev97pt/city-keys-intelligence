import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const root = path.resolve(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

/** The only places sign-in may send people back to. */
const ALLOWED_HOSTS = ["www.kingsncompany.com", "kingsncompany.com", "city-keys-intelligence.vercel.app"];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === "test" ? [] : sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

describe("auth redirect allowlist (supabase/config.toml)", () => {
  const config = read("supabase/config.toml");
  const siteUrl = config.match(/^site_url\s*=\s*"([^"]+)"/m)?.[1];
  const allowList = JSON.parse(config.match(/^additional_redirect_urls\s*=\s*(\[.*\])/m)?.[1] ?? "null") as string[];

  it("is declared", () => {
    expect(siteUrl).toBeTruthy();
    expect(allowList.length).toBeGreaterThan(0);
  });

  it.each([...[siteUrl ?? ""], ...(allowList ?? [])])("%s is https on one of our own hosts", (entry) => {
    const url = new URL(entry.replace(/\*+/g, "x"));
    expect(url.protocol).toBe("https:");
    expect(ALLOWED_HOSTS).toContain(url.hostname);
  });

  it("has no wildcard in a host name and no localhost", () => {
    for (const entry of allowList) {
      const host = entry.replace(/^https?:\/\//, "").split("/")[0];
      expect(host).not.toMatch(/\*/);
      expect(host).not.toMatch(/localhost|127\.0\.0\.1/);
    }
  });
});

describe("redirects the app asks for", () => {
  it("are always built by appUrl(), never taken from the address or the request", () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(path.join(root, "src"))) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(/\b(?:emailR|r)edirectTo\s*:\s*([^,}\n]+)/g)) {
        if (!m[1].trim().startsWith("appUrl(")) offenders.push(`${path.relative(root, file)}: ${m[0]}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("appUrl() stays on the current origin, under the app's base path", async () => {
    const { appUrl } = await import("@/config/site");
    const url = new URL(appUrl("login"));
    expect(url.origin).toBe(window.location.origin);
    expect(url.pathname).toBe(`${import.meta.env.BASE_URL}login`);
  });

  it("after password sign-in, Login goes to a fixed page", () => {
    const login = read("src/pages/Login.tsx");
    expect(login).toMatch(/navigate\("\/dashboard"/);
    expect(login).not.toMatch(/searchParams\.get\(|location\.state/);
  });
});

describe("sign-in flow", () => {
  it("uses PKCE", () => {
    expect(read("src/integrations/supabase/client.ts")).toMatch(/flowType:\s*"pkce"/);
  });

  it.each(["confirmation", "recovery", "email_change", "magic_link", "invite"])(
    "%s email links carry a token hash, not a Supabase redirect",
    (name) => {
      const html = read(`supabase/templates/${name}.html`);
      expect(html).not.toContain("ConfirmationURL");
      expect(html).toContain("{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=");
    },
  );
});

const verifyOtp = vi.fn().mockResolvedValue({ data: {}, error: null });
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { verifyOtp } } }));

describe("consumeEmailLink", () => {
  beforeEach(async () => {
    verifyOtp.mockClear();
    (await import("@/lib/emailLink")).resetEmailLinkForTests();
  });

  it("signs in from the link once and removes the token from the address", async () => {
    window.history.replaceState(null, "", "/KTTC/reset-password?token_hash=abc123&type=recovery");
    const { consumeEmailLink } = await import("@/lib/emailLink");
    await Promise.all([consumeEmailLink(), consumeEmailLink()]);
    expect(verifyOtp).toHaveBeenCalledTimes(1);
    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: "abc123", type: "recovery" });
    expect(window.location.pathname + window.location.search).toBe("/KTTC/reset-password");
  });

  it("ignores an unknown link type", async () => {
    window.history.replaceState(null, "", "/KTTC/?token_hash=abc123&type=evil");
    const { consumeEmailLink } = await import("@/lib/emailLink");
    await consumeEmailLink();
    expect(verifyOtp).not.toHaveBeenCalled();
  });
});
