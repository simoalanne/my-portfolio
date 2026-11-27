import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  useParams,
} from "@tanstack/react-router";

import { ModeScript } from "@/theme/mode";
import { themeQuery } from "@/theme/query";
import { themeCss } from "@/theme/vars";

import appCss from "@/styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(themeQuery),
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
    styles: loaderData ? [{ children: themeCss(loaderData.body) }] : [],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const { locale } = useParams({ strict: false });
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <ModeScript />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
