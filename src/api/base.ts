import { timingSafeEqual } from "node:crypto";

import { route } from "@rest-rpc/server";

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

declare module "@rest-rpc/server" {
  interface DefaultMeta {
    access: "public" | "owner";
    rateLimit?: { requests: number; windowSeconds: number };
  }
}

export const root = route
  .$context<{ principal: Principal; db: Db; origin: string }>()
  .error("UNAUTHORIZED", { status: 401 })
  .use(({ route, context, errors, next }) => {
    if (route.meta?.access !== "public" && context.principal !== "owner") {
      throw errors.UNAUTHORIZED();
    }
    return next();
  });

export const base = root.prefix("/api");
