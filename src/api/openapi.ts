import { createOpenApiDocument } from "@rest-rpc/server";
import * as z from "zod";

import { router } from "./router.ts";

export const openApiDocument = createOpenApiDocument(router, {
  info: { title: "Portfolio API", version: "1.0.0" },
  servers: [{ url: "/api" }],
  schemaConverter: (schema, io) => z.toJSONSchema(schema as z.ZodType, { io }),
});
