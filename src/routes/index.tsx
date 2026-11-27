import { createFileRoute } from "@tanstack/react-router";

import { requestLocale } from "@/i18n/locale";

export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(null, {
          status: 302,
          headers: {
            location: `/${requestLocale(request)}`,
            vary: "accept-language, cookie",
          },
        }),
    },
  },
});
