import { route } from "@rest-rpc/server";

export const router = {
  health: route.get("/health").handler(() => ({ ok: true })),
};
