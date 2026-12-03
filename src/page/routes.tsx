import type { BunRequest } from "bun";
import { renderToReadableStream } from "react-dom/server";

import { getPortfolio, type ResumeContent } from "@/api/content";
import { getVariant } from "@/api/resume";
import { getTheme } from "@/api/theme";
import { db } from "@/db";
import { isLocale, localeCookie, requestLocale, type Locale } from "@/i18n/locale";
import { portfolioMarkdown } from "@/portfolio/markdown";
import { themeCss } from "@/theme/vars";

import type { Assets } from "./assets";
import { Page } from "./page";

const cacheForever = {
  "cache-control": "public, max-age=31536000, immutable",
  "cdn-cache-control": "max-age=31536000",
};

export function pageRoutes(assets: Assets) {
  const render = async (locale: Locale, portfolio: ResumeContent, variant?: string) => {
    const html = await renderToReadableStream(
      <Page
        locale={locale}
        portfolio={portfolio}
        variant={variant}
        themeCss={themeCss(await getTheme(db))}
        assets={assets}
      />,
    );
    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "set-cookie": `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`,
      },
    });
  };
  return {
    ...Object.fromEntries(
      assets.paths.map((path) => [
        path,
        new Response(Bun.file(`public${path}`), { headers: cacheForever }),
      ]),
    ),
    "/": (request: Request) => {
      const { headers } = request;
      const locale = requestLocale(
        headers.get("cookie") ?? undefined,
        headers.get("accept-language") ?? undefined,
      );
      return new Response(null, {
        status: 302,
        headers: { location: `/${locale}`, vary: "accept-language, cookie" },
      });
    },
    "/:locale": async ({ params }: BunRequest<"/:locale">) => {
      if (!isLocale(params.locale)) return Response.redirect("/en", 302);
      return render(params.locale, await getPortfolio(db));
    },
    "/:locale/:id": async ({ params }: BunRequest<"/:locale/:id">) => {
      const locale = isLocale(params.locale) ? params.locale : "en";
      const content = await getVariant(db, params.id);
      if (!content) return Response.redirect(`/${locale}`, 302);
      if (locale !== params.locale) return Response.redirect(`/${locale}/${params.id}`, 302);
      return render(locale, content, params.id);
    },
    "/robots.txt": new Response("User-agent: *\nDisallow: /api/\nDisallow: /mcp\n", {
      headers: { "content-type": "text/plain; charset=utf-8" },
    }),
    "/llms.txt": async () =>
      new Response(portfolioMarkdown(await getPortfolio(db), "en"), {
        headers: { "content-type": "text/markdown; charset=utf-8" },
      }),
  };
}
