import { type DefaultMeta, interceptor, routeError } from "@rest-rpc/server";
import * as z from "zod";

export const TooManyRequests = routeError("TOO_MANY_REQUESTS", {
  status: 429,
  headers: z.object({ "retry-after": z.string() }),
});

// Behind Cloudflare, cf-connecting-ip is the visitor. x-forwarded-for is only
// trustworthy behind a proxy that sets it.
const clientOf = (request: Request) =>
  request.headers.get("cf-connecting-ip") ??
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  "unknown";

// Limits the routes whose meta names a limiter, per client and route. The
// limits themselves are the bindings' settings in wrangler.jsonc.
export const rateLimit = (limiters: Record<NonNullable<DefaultMeta["rateLimit"]>, RateLimit>) =>
  interceptor(async ({ request, route, next }) => {
    const name = route?.meta?.rateLimit;
    if (!route || !name) return next();
    const { success } = await limiters[name].limit({ key: `${route.path} ${clientOf(request)}` });
    if (!success) throw new TooManyRequests({ headers: { "retry-after": "60" } });
    return next();
  });
