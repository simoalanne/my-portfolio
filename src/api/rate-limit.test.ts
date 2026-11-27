import { createApp, createClient } from "@rest-rpc/server";
import { expect, it } from "vitest";

import { base } from "./base";
import { rateLimit, TooManyRequests } from "./rate-limit";

const router = {
  ping: base
    .get("/ping")
    .meta({ access: "public", rateLimit: "chat" })
    .error(TooManyRequests)
    .handler(() => "pong"),
};
const counts = new Map<string, number>();
const twoPerClient = {
  limit: async ({ key }: { key: string }) => {
    counts.set(key, (counts.get(key) ?? 0) + 1);
    return { success: (counts.get(key) ?? 0) <= 2 };
  },
};
const app = createApp(router, {
  mountPath: "/api",
  interceptors: [rateLimit({ chat: twoPerClient })],
  context: { principal: "visitor" as const, db: undefined as never },
});
const clientFrom = (ip: string) =>
  createClient(router, {
    origin: "http://localhost",
    mountPath: "/api",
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
