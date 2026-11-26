import { createClient } from "@rest-rpc/core";
import { createTanstackQueryUtils } from "@rest-rpc/tanstack-query";
import { createIsomorphicFn } from "@tanstack/react-start";

import { getContract } from "./contract.ts" with { type: "macro" };

// During SSR, requests go to the app in-process instead of over HTTP.
const send = createIsomorphicFn()
  .server(async (request: Request) => {
    const { app } = await import("./app.ts");
    return app.fetch(request);
  })
  .client((request: Request) => fetch(request));

export const client = createClient(getContract(), {
  origin: createIsomorphicFn()
    .server(() => "http://localhost")
    .client(() => window.location.origin)(),
  mountPath: "/api",
  fetch: send,
});

export const queryUtils = createTanstackQueryUtils(client);
