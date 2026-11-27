import { createMcpHandler, fromJsonSchema, McpServer } from "@modelcontextprotocol/server";
import { createToolsFromRoutes, route } from "@rest-rpc/server";
import * as z from "zod";

import { db } from "../db/index.ts";
import { principalOf } from "./base.ts";
import { router } from "./router.ts";

const { resume: _pdf, tailoredResume: _tailoredPdf, chat: _chat, ...toolRoutes } = router;

const tools = createToolsFromRoutes(toolRoutes, {
  schemaConverter: (schema, io) => z.toJSONSchema(schema as z.ZodType, { io }),
});

const mcp = createMcpHandler(({ requestInfo }) => {
  const principal = principalOf(requestInfo?.headers.get("authorization") ?? null);
  const origin = requestInfo ? new URL(requestInfo.url).origin : "";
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
      (args) => call(args, { context: { principal, db, origin } }),
    );
  }
  return server;
});

export const mcpRoute = route
  .$context<{ request: Request }>()
  .post("/mcp")
  .handler(({ context }) => mcp.fetch(context.request));
