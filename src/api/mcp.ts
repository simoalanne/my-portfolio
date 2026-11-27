import { createMcpHandler, fromJsonSchema, McpServer } from "@modelcontextprotocol/server";
import { createToolsFromRoutes } from "@rest-rpc/server";
import * as z from "zod";

import { db } from "../db/index.ts";
import { principalOf } from "./base.ts";
import { router } from "./router.ts";

// The PDF and the chat stream are for browsers; an agent reads the portfolio directly.
const { resume: _pdf, chat: _chat, ...toolRoutes } = router;

const tools = createToolsFromRoutes(toolRoutes, {
  schemaConverter: (schema, io) => z.toJSONSchema(schema as z.ZodType, { io }),
});

const mcp = createMcpHandler(() => {
  const server = new McpServer({ name: "portfolio", version: "1.0.0" });
  for (const { definition, call } of tools) {
    const { name, inputSchema, outputSchema, ...config } = definition;
    server.registerTool(
      name,
      {
        ...config,
        inputSchema: fromJsonSchema<Record<string, unknown>>(inputSchema),
        ...(outputSchema && { outputSchema: fromJsonSchema(outputSchema) }),
      },
      (args) => call(args, { context: { principal: "owner", db } }),
    );
  }
  return server;
});

// The whole MCP server is the owner's content admin.
export function handleMcp(request: Request) {
  if (principalOf(request.headers.get("authorization")) !== "owner") {
    return new Response("Unauthorized", { status: 401, headers: { "www-authenticate": "Bearer" } });
  }
  return mcp.fetch(request);
}
