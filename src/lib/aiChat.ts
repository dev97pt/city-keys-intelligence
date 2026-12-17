import { supabase } from "@/integrations/supabase/client";

const AI_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`;

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/** Streams an answer from the ai-chat function. Calls onText with the full answer so far. */
export async function streamAiChat(messages: ChatMessage[], onText: (answer: string) => void, signal?: AbortSignal) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Please sign in and try again.");

  const resp = await fetch(AI_URL, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ messages }),
  });
  if (!resp.ok || !resp.body) {
    const body = await resp.json().catch(() => ({}));
    throw new Error(body.error || "The assistant couldn't be reached.");
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let answer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) throw new Error("The answer was cut off. Please try again.");
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") return answer;
      const event = JSON.parse(data) as { text?: string; error?: string };
      if (event.error) throw new Error(event.error);
      if (event.text) {
        answer += event.text;
        onText(answer);
      }
    }
  }
}
