import { createApp, defineAppMiddleware } from "@better-rest/server";

import { principalOf } from "./api/base.ts";
import { logServerError } from "./api/log.ts";
import { mcp } from "./api/mcp.ts";
import { router } from "./api/router.ts";
import { db } from "./db/index.ts";
import { buildAssets } from "./page/assets.ts";
import { pageRoutes } from "./page/routes.tsx";

const app = createApp(router, {
  middleware: [
    defineAppMiddleware(async ({ next }) => {
      const response = await next();
      if (response.error) logServerError(response.error);
      return response;
    }),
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
    "/mcp": (request) => mcp.fetch(request),
  },
  error: (error) => {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  },
});
