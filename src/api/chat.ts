import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { sse, sseEvent } from "@rest-rpc/server";
import { streamText } from "ai";
import * as z from "zod";

import { base } from "./base.ts";
import { getPortfolio } from "./content.ts";

const message = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(2000),
});

async function* answer(
  model: { baseURL: string; name: string; apiKey: string | undefined },
  messages: z.infer<typeof message>[],
  signal: AbortSignal,
) {
  const portfolio = await getPortfolio();
  const provider = createOpenAICompatible({
    name: "chat",
    baseURL: model.baseURL,
    apiKey: model.apiKey,
  });
  const result = streamText({
    model: provider(model.name),
    system: `You answer visitors' questions about ${portfolio.profile.name}'s work on their portfolio site. Use only the portfolio below. If the answer isn't in it, say so. Keep answers short and plain, in the language the visitor writes in. The portfolio has each text in every language it supports.\n\n${JSON.stringify(portfolio)}`,
    messages,
    maxOutputTokens: 4096,
    abortSignal: signal,
  });
  for await (const part of result.fullStream) {
    if (part.type === "text-delta") yield sseEvent({ text: part.text });
    // The AI SDK logs the error. Rethrowing ends the stream, which is how the client learns.
    if (part.type === "error") throw part.error;
  }
}

export const chat = base
  .post("/chat")
  .meta({ access: "public" })
  .body(z.object({ messages: z.array(message).min(1).max(20) }))
  .error("CHAT_UNAVAILABLE", { status: 503 })
  .response(sse(z.object({ text: z.string() })))
  .openAPI({ summary: "Ask about the portfolio. Streams the answer." })
  .handler(({ body, signal, errors }) => {
    const { AI_BASE_URL, AI_MODEL, AI_API_KEY } = process.env;
    if (!AI_BASE_URL || !AI_MODEL) throw errors.CHAT_UNAVAILABLE();
    return answer(
      { baseURL: AI_BASE_URL, name: AI_MODEL, apiKey: AI_API_KEY },
      body.messages,
      signal,
    );
  });
