import { afterEach, describe, expect, it, vi } from "vitest";
import { streamAiChat } from "@/lib/aiChat";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: "member-token" } } }) } },
}));

const respond = (chunks: string[], status = 200) => {
  const bytes = chunks.map((c) => new TextEncoder().encode(c));
  const read = async () => (bytes.length ? { done: false, value: bytes.shift() } : { done: true, value: undefined });
  const fetchMock = vi.fn(async () => ({
    ok: status < 400, body: { getReader: () => ({ read }) }, json: async () => JSON.parse(chunks.join("")),
  }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

describe("streamAiChat", () => {
  it("joins text split across chunks and sends the member's own token", async () => {
    const fetchMock = respond(['data: {"te', 'xt":"Olá"}\n\ndata: {"text":" Lisboa"}\n\n', "data: [DONE]\n\n"]);
    const seen: string[] = [];
    expect(await streamAiChat([{ role: "user", content: "Hi" }], (t) => seen.push(t))).toBe("Olá Lisboa");
    expect(seen).toEqual(["Olá", "Olá Lisboa"]);
    const init = (fetchMock.mock.calls as unknown as [string, RequestInit][])[0][1];
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer member-token");
  });
  it("reports errors sent mid-answer, in the response body, and as a dropped connection", async () => {
    respond(['data: {"error":"Busy"}\n\n']);
    await expect(streamAiChat([], () => {})).rejects.toThrow("Busy");
    respond(['{"error":"Not active"}'], 403);
    await expect(streamAiChat([], () => {})).rejects.toThrow("Not active");
    respond(['data: {"text":"Half"}\n\n']);
    await expect(streamAiChat([], () => {})).rejects.toThrow("cut off");
  });
});
