import { createApp } from "@rest-rpc/server";

import { principalOf } from "./base.ts";
import { rateLimit } from "./rate-limit.ts";
import { router } from "./router.ts";

export const app = createApp(router, {
  mountPath: "/api",
  interceptors: [rateLimit],
  context: (request) => ({ principal: principalOf(request.headers.get("authorization")) }),
});
