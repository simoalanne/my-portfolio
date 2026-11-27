import { createApp, onError, RouteError } from "@rest-rpc/server";

import { principalOf } from "./api/base.ts";
import { mcpRoute } from "./api/mcp.ts";
import { openApiRoute } from "./api/openapi.ts";
import { rateLimit } from "./api/rate-limit.ts";
import { router } from "./api/router.ts";
import { db } from "./db/index.ts";
import { buildAssets } from "./page/assets.ts";
import { pageRoutes } from "./page/routes.tsx";

const app = createApp(
  { ...router, page: pageRoutes(await buildAssets()), mcp: mcpRoute, openapi: openApiRoute },
  {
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
      request,
    }),
  },
);

Bun.serve(app);
