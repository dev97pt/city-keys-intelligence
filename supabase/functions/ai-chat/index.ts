import Anthropic from "npm:@anthropic-ai/sdk@1.22.0";
import { corsHeaders, json, requireMember } from "../_shared/member.ts";

const SYSTEM = `You are the KTTC Relocation Assistant for Keys to the City, helping internationals relocate to and invest in Portugal (Lisbon, Porto, Algarve). You help with:
- NIF registration, tax residency and tax regimes
- The property buying process, costs, renovation and rentals
- Areas to live in and lifestyle fit
- Visa types (such as D7 and Digital Nomad)
- Cost of living
- Which kind of professional to speak to (lawyers, accountants, brokers)

Be direct, practical and honest. Give specific numbers and timelines when you are confident in them, and say when a figure is an estimate. Tax, visa and property rules change, so tell members to confirm anything they will act on with a qualified professional. They can ask for an introduction on the Partners page. If you don't know, say so. Keep answers concise.`;

const MAX_MESSAGES = 30;
const MAX_CHARS = 8000;

function parseMessages(input: unknown): Anthropic.Beta.BetaMessageParam[] | null {
  if (!Array.isArray(input)) return null;
  const messages: Anthropic.Beta.BetaMessageParam[] = [];
  for (const m of input.slice(-MAX_MESSAGES)) {
    if ((m?.role !== "user" && m?.role !== "assistant") || typeof m.content !== "string") return null;
    if (m.content.length > (m.role === "user" ? MAX_CHARS : MAX_CHARS * 4)) return null;
    if (m.content.trim()) messages.push({ role: m.role, content: m.content });
  }
  while (messages.length && messages[0].role !== "user") messages.shift();
  return messages.length && messages[messages.length - 1].role === "user" ? messages : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const { error } = await requireMember(req);
  if (error) return error;

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "The assistant isn't set up yet. Please check back soon." }, 503);

  const messages = parseMessages((await req.json().catch(() => ({}))).messages);
  if (!messages) return json({ error: "That message couldn't be read. Try a shorter one." }, 400);

  const stream = new Anthropic({ apiKey }).beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    output_config: { effort: "low" },
    system: SYSTEM,
    messages,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

  // Server-sent events: {text} while answering, {error} on failure, then [DONE].
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      const send = (data: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ text: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") send({ error: "I can't help with that one. Try asking about relocating or property." });
      } catch (e) {
        if (e instanceof Anthropic.APIUserAbortError) return;
        console.error("ai-chat error:", e);
        send({
          error: e instanceof Anthropic.RateLimitError
            ? "The assistant is busy. Please try again shortly."
            : "The assistant couldn't answer. Please try again.",
        });
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
    cancel() {
      stream.abort();
    },
  });
  return new Response(body, { headers: { ...corsHeaders, "Content-Type": "text/event-stream" } });
});
