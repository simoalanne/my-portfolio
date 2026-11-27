import { route } from "@rest-rpc/server";
import { renderToReadableStream } from "react-dom/server";
import * as z from "zod";

import { root } from "@/api/base";
import { getPortfolio, type ResumeContent } from "@/api/content";
import { getVariant } from "@/api/resume";
import { getTheme } from "@/api/theme";
import type { Db } from "@/db";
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
  const page = root.meta({ access: "public" });
  const render = async (db: Db, locale: Locale, portfolio: ResumeContent, variant?: string) => {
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
    home: page
      .get("/")
      .headers(
        z.object({ cookie: z.string().optional(), "accept-language": z.string().optional() }),
      )
      .handler(
        ({ headers }) =>
          new Response(null, {
            status: 302,
            headers: {
              location: `/${requestLocale(headers.cookie, headers["accept-language"])}`,
              vary: "accept-language, cookie",
            },
          }),
      ),
    locale: page
      .get("/:locale")
      .params(z.object({ locale: z.string() }))
      .handler(async ({ params, context: { db } }) => {
        if (!isLocale(params.locale)) return Response.redirect("/en", 302);
        return render(db, params.locale, await getPortfolio(db));
      }),
    variant: page
      .get("/:locale/:id")
      .params(z.object({ locale: z.string(), id: z.string() }))
      .handler(async ({ params, context: { db } }) => {
        const locale = isLocale(params.locale) ? params.locale : "en";
        const content = await getVariant(db, params.id);
        if (!content) return Response.redirect(`/${locale}`, 302);
        if (locale !== params.locale) return Response.redirect(`/${locale}/${params.id}`, 302);
        return render(db, locale, content, params.id);
      }),
    robots: route.get("/robots.txt").static(
      new Response("User-agent: *\nDisallow: /api/\nDisallow: /mcp\n", {
        headers: { "content-type": "text/plain; charset=utf-8" },
      }),
    ),
    llms: page.get("/llms.txt").handler(
      async ({ context: { db } }) =>
        new Response(portfolioMarkdown(await getPortfolio(db), "en"), {
          headers: { "content-type": "text/markdown; charset=utf-8" },
        }),
    ),
    assets: Object.fromEntries(
      assets.paths.map((path) => [
        path,
        route
          .get(path)
          .handler(() => new Response(Bun.file(`public${path}`), { headers: cacheForever })),
      ]),
    ),
  };
}
