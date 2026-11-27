import { interceptor, routeError } from "@rest-rpc/server";
import * as z from "zod";

export const TooManyRequests = routeError("TOO_MANY_REQUESTS", {
  status: 429,
  headers: z.object({ "retry-after": z.string() }),
});

const windows = new Map<string, { count: number; resetAt: number }>();

// Behind Cloudflare, cf-connecting-ip is the visitor. x-forwarded-for is only
// trustworthy behind a proxy that sets it. Counts live in this process.
const clientOf = (request: Request) =>
  request.headers.get("cf-connecting-ip") ??
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  "unknown";

// Limits the routes whose meta sets `rateLimit`, per client and route.
export const rateLimit = interceptor(({ request, route, next }) => {
  const limit = route?.meta?.rateLimit;
  if (!route || !limit) return next();

  const now = Date.now();
  if (windows.size > 10_000) {
    for (const [key, window] of windows) if (window.resetAt <= now) windows.delete(key);
  }
  const key = `${route.path} ${clientOf(request)}`;
  const window = windows.get(key);
  if (!window || window.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + limit.windowSeconds * 1000 });
    return next();
  }
  if (window.count >= limit.requests) {
    const retryAfter = Math.ceil((window.resetAt - now) / 1000);
    throw new TooManyRequests({ headers: { "retry-after": String(retryAfter) } });
  }
  window.count += 1;
  return next();
});
