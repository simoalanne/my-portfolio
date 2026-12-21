import { timingSafeEqual } from "node:crypto";

import { route } from "@better-rest/server";

import type { Db } from "../db/index.ts";

export type Principal = "visitor" | "owner";

export function principalOf(authorization: string | null): Principal {
  const token = process.env.OWNER_TOKEN;
  if (!token || !authorization) return "visitor";
  const expected = Buffer.from(`Bearer ${token}`);
  const actual = Buffer.from(authorization);
  return expected.length === actual.length && timingSafeEqual(expected, actual)
    ? "owner"
    : "visitor";
}

declare module "@better-rest/server" {
  interface DefaultMeta {
    access: "public" | "owner";
    rateLimit?: { requests: number; windowSeconds: number };
  }
}

export const base = route
  .$context<{ principal: Principal; db: Db; origin: string; signal: AbortSignal }>()
  .error("UNAUTHORIZED", { status: 401 })
  .use(({ route, context, errors, next }) => {
    if (route.meta?.access !== "public" && context.principal !== "owner") {
      throw errors.UNAUTHORIZED();
    }
    return next();
  })
  .prefix("/api");
