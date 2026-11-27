import { createFileRoute } from "@tanstack/react-router";

import { preferredLocale } from "@/i18n/locale";

export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(null, {
          status: 302,
          headers: {
            location: `/${preferredLocale(request.headers.get("accept-language"))}`,
            vary: "accept-language",
          },
        }),
    },
  },
});
