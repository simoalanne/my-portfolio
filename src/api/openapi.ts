import { createOpenApiDocument, route } from "@rest-rpc/server";
import * as z from "zod";

import { router } from "./router.ts";

const openApiDocument = createOpenApiDocument(router, {
  info: { title: "Portfolio API", version: "1.0.0" },
  schemaConverter: (schema, io) => z.toJSONSchema(schema as z.ZodType, { io }),
});

export const openApiRoute = route.get("/api/openapi.json").static(openApiDocument);
