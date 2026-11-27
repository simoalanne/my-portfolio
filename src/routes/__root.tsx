import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Scripts } from "@tanstack/react-router";

import { ModeScript, ModeToggle } from "@/theme/mode";
import { themeQuery } from "@/theme/query";
import { themeCss } from "@/theme/vars";

import appCss from "@/styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(themeQuery),
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Simo Alanne" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
    styles: loaderData ? [{ children: themeCss(loaderData.body) }] : [],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ModeScript />
        <HeadContent />
      </head>
      <body>
        <ModeToggle className="fixed top-4 right-4 print:hidden" />
        {children}
        <Scripts />
      </body>
    </html>
  );
}
