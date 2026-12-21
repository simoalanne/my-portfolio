import { createApp, onError, RouteError } from "@better-rest/server";

import { principalOf } from "./api/base.ts";
import { mcp } from "./api/mcp.ts";
import { openApiDocument } from "./api/openapi.ts";
import { rateLimit } from "./api/rate-limit.ts";
import { router } from "./api/router.ts";
import { db } from "./db/index.ts";
import { buildAssets } from "./page/assets.ts";
import { pageRoutes } from "./page/routes.tsx";

const app = createApp(router, {
  interceptors: [
    onError((error) => {
      if (!(error instanceof RouteError && error.status < 500)) console.error(error);
    }),
    rateLimit,
  ],
  context: (request) => ({
    principal: principalOf(request.headers.get("authorization")),
    db,
    origin: new URL(request.url).origin,
    signal: request.signal,
  }),
});

Bun.serve({
  ...app,
  routes: {
    ...app.routes,
    ...pageRoutes(await buildAssets()),
    "/api/openapi.json": Response.json(openApiDocument),
    "/mcp": (request) => mcp.fetch(request),
  },
  error: (error) => {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  },
});
