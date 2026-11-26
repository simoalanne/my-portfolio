import { createFileRoute } from "@tanstack/react-router";

import { openApiDocument } from "@/api/openapi";

export const Route = createFileRoute("/api/openapi.json")({
  server: { handlers: { GET: () => Response.json(openApiDocument) } },
});
