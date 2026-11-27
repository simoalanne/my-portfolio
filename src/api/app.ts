import { createApp, onError } from "@rest-rpc/server";
import { env } from "cloudflare:workers";

import { db } from "../db/index.ts";
import { principalOf } from "./base.ts";
import { rateLimit } from "./rate-limit.ts";
import { router } from "./router.ts";

export const app = createApp(router, {
  mountPath: "/api",
  interceptors: [
    onError((error) => console.error(error)),
    rateLimit({ chat: env.CHAT_RATE_LIMIT }),
  ],
  context: (request) => ({ principal: principalOf(request.headers.get("authorization")), db }),
});
