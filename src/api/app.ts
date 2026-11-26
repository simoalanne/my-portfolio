import { createApp } from "@rest-rpc/server";

import { router } from "./router.ts";

export const app = createApp(router, { mountPath: "/api" });
