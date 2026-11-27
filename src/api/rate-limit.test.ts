import { expect, it } from "bun:test";

import { createApp, createClient } from "@rest-rpc/server";

import { base } from "./base";
import { rateLimit, TooManyRequests } from "./rate-limit";

const router = {
  ping: base
    .get("/ping")
    .meta({ access: "public", rateLimit: { requests: 2, windowSeconds: 60 } })
    .error(TooManyRequests)
    .handler(() => "pong"),
};
const app = createApp(router, {
  interceptors: [rateLimit],
  context: { principal: "visitor" as const, db: undefined as never, origin: "http://localhost" },
});
const clientFrom = (ip: string) =>
  createClient(router, {
    origin: "http://localhost",
    fetch: app.fetch,
    globalHeaders: { "x-forwarded-for": ip },
  });

it("limits each client separately", async () => {
  const visitor = clientFrom("203.0.113.1");
  await visitor.ping();
  await visitor.ping();
  await expect(visitor.ping()).rejects.toMatchObject({
    code: "TOO_MANY_REQUESTS",
    status: 429,
    headers: { "retry-after": "60" },
  });
  await expect(clientFrom("203.0.113.2").ping()).resolves.toMatchObject({ body: "pong" });
});
