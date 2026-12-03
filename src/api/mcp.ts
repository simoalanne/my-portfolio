import { createMcpHandler, fromJsonSchema, McpServer } from "@modelcontextprotocol/server";
import { createToolsFromRoutes } from "@rest-rpc/server";
import * as z from "zod";

import { db } from "../db/index.ts";
import { principalOf } from "./base.ts";
import { router } from "./router.ts";

const { resume: _pdf, tailoredResume: _tailoredPdf, chat: _chat, ...toolRoutes } = router;

const tools = createToolsFromRoutes(toolRoutes, {
  schemaConverter: (schema, io) => z.toJSONSchema(schema as z.ZodType, { io }),
});

export const mcp = createMcpHandler(({ requestInfo }) => {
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
      (args, { mcpReq }) =>
        call(args, { context: { principal, db, origin }, signal: mcpReq.signal }),
    );
  }
  return server;
});
