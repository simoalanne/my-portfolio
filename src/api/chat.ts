import Anthropic from "@anthropic-ai/sdk";
import { sse, sseEvent } from "@rest-rpc/server";
import * as z from "zod";

import { base } from "./base.ts";
import { getPortfolio } from "./content.ts";

const message = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(2000),
});

export const chat = base
  .post("/chat")
  .meta({ access: "public" })
  .body(z.object({ messages: z.array(message).min(1).max(20) }))
  .response(sse(z.object({ text: z.string() })))
  .openAPI({ summary: "Ask about the portfolio. Streams the answer." })
  .handler(async function* ({ body, signal }) {
    const portfolio = await getPortfolio();
    const stream = new Anthropic().messages.stream(
      {
        model: "claude-opus-5-5",
        max_tokens: 1024,
        system: `You answer visitors' questions about ${portfolio.profile.name}'s work on their portfolio site. Use only the portfolio below. If the answer isn't in it, say so. Keep answers short and plain.\n\n${JSON.stringify(portfolio)}`,
        messages: body.messages,
      },
      { signal },
    );
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        yield sseEvent({ text: event.delta.text });
      }
    }
  });
