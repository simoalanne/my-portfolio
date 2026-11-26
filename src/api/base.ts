import { timingSafeEqual } from "node:crypto";

import { route } from "@rest-rpc/server";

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

// Routes are owner-only unless their meta says otherwise.
export const base = route
  .$meta<{ access: "public" | "owner" }>()
  .$context<{ principal: Principal }>()
  .error("UNAUTHORIZED", { status: 401 })
  .use(({ route, context, errors, next }) => {
    if (route.meta?.access !== "public" && context.principal !== "owner") {
      throw errors.UNAUTHORIZED();
    }
    return next();
  });
