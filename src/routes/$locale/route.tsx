import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { ChatLauncher } from "@/chat/launcher";
import { locale, messages } from "@/i18n/locale";
import { LocaleSwitcher } from "@/i18n/locale-switcher";
import { portfolioQuery } from "@/portfolio/query";
import { ModeToggle } from "@/theme/mode";

const origin = createIsomorphicFn()
  .server(() => new URL(getRequest().url).origin)
  .client(() => window.location.origin);

export const Route = createFileRoute("/$locale")({
  params: {
    parse: (raw) => {
      const parsed = locale.safeParse(raw.locale);
      if (!parsed.success) throw notFound();
      return { locale: parsed.data };
    },
    stringify: (params) => params,
  },
  loader: async ({ context }) => ({
    origin: origin(),
    portfolio: await context.queryClient.ensureQueryData(portfolioQuery),
  }),
  head: ({ params, loaderData }) => ({
    meta: loaderData
      ? [
          { title: loaderData.portfolio.body.profile.name },
          {
            name: "description",
            content: `${loaderData.portfolio.body.profile.headline[params.locale]}. ${messages[params.locale].description}.`,
          },
        ]
      : [],
    links: loaderData
      ? locale.options.map((l) => ({
          rel: "alternate",
          hrefLang: l,
          href: `${loaderData.origin}/${l}`,
        }))
      : [],
  }),
  component: Layout,
});

function Layout() {
  return (
    <>
      <div className="fixed top-4 right-4 flex gap-1">
        <LocaleSwitcher />
        <ModeToggle />
      </div>
      <Outlet />
      <ChatLauncher />
    </>
  );
}
