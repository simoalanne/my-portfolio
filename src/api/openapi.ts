import { createOpenApiDocument } from "@better-rest/server";

import { router } from "./router.ts";

export const openApiDocument = createOpenApiDocument(router, {
  info: { title: "Portfolio API", version: "1.0.0" },
});
