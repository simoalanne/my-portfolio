import type { RouteError } from "@better-rest/server";

export function logServerError(error: RouteError) {
  if (error.status >= 500) console.error(error);
}
