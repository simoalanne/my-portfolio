import { route, routeError } from "@better-rest/server";
import * as z from "zod";

export const TooManyRequests = routeError("TOO_MANY_REQUESTS", {
  status: 429,
  headers: z.object({ "retry-after": z.string() }),
});

export function rateLimit(limit: { requests: number; windowSeconds: number }) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return route.defineGuard(({ request }) => {
    const now = Date.now();
    if (windows.size > 10_000) {
      for (const [key, window] of windows) if (window.resetAt <= now) windows.delete(key);
    }
    const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const window = windows.get(client);
    if (!window || window.resetAt <= now) {
      windows.set(client, { count: 1, resetAt: now + limit.windowSeconds * 1000 });
      return;
    }
    if (window.count >= limit.requests) {
      const retryAfter = Math.ceil((window.resetAt - now) / 1000);
      throw new TooManyRequests({ headers: { "retry-after": String(retryAfter) } });
    }
    window.count += 1;
  });
}
