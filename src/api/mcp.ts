import { createToolsFromRoutes } from "@better-rest/server";
import { createMcpHandler, fromJsonSchema, McpServer } from "@modelcontextprotocol/server";

import { db } from "../db/index.ts";
import { principalOf } from "./base.ts";
import { logServerError } from "./log.ts";
import { router } from "./router.ts";

const { resume: _pdf, tailoredResume: _tailoredPdf, chat: _chat, ...toolRoutes } = router;

const tools = createToolsFromRoutes(toolRoutes, { onError: logServerError });

export const mcp = createMcpHandler(({ requestInfo }) => {
  const principal = principalOf(requestInfo?.headers.get("authorization") ?? null);
  const origin = requestInfo ? new URL(requestInfo.url).origin : "";
  // Tools only change on deploy. Advertising listChanged makes clients hold a stream open, which
  // keeps a Vercel function alive and billed for as long as they are connected.
  const server = new McpServer(
    { name: "portfolio", version: "1.0.0" },
    { capabilities: { tools: { listChanged: false } } },
  );
  for (const { definition, call } of tools) {
    const { name, inputSchema, outputSchema, ...config } = definition;
    server.registerTool(
      name,
      {
        ...config,
        inputSchema: fromJsonSchema<Record<string, unknown>>(inputSchema),
        ...(outputSchema && { outputSchema: fromJsonSchema(outputSchema) }),
      },
      (args, { mcpReq }) =>
        call(args, { context: { principal, db, origin, signal: mcpReq.signal } }),
    );
  }
  return server;
});
