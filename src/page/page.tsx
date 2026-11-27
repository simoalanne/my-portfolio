import type { ResumeContent } from "@/api/content";
import { ChatButton } from "@/chat/button";
import { Separator } from "@/components/ui/separator";
import { locales, messages, type Locale } from "@/i18n/locale";
import { LocaleSwitcher } from "@/i18n/locale-switcher";
import { LocaleContext } from "@/i18n/use-messages";
import { Education, Experience, Intro, Projects, Skills } from "@/portfolio/sections";
import { ModeScript, ModeToggle } from "@/theme/mode";

import type { Assets } from "./assets";

export function Page({
  locale,
  portfolio,
  variant,
  themeCss,
  assets,
}: {
  locale: Locale;
  portfolio: ResumeContent;
  variant?: string;
  themeCss: string;
  assets: Assets;
}) {
  const t = messages[locale];
  const { profile } = portfolio;
  const { website } = profile;
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <ModeScript />
        <title>{profile.name}</title>
        <meta name="description" content={`${profile.headline[locale]}. ${t.description}.`} />
        {variant && <meta name="robots" content="noindex" />}
        {!variant &&
          website &&
          locales.map((l) => (
            <link key={l} rel="alternate" hrefLang={l} href={new URL(`/${l}`, website).href} />
          ))}
        <link rel="preload" href={assets.font} as="font" type="font/woff2" crossOrigin="" />
        <link rel="stylesheet" href={assets.stylesheet} />
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script type="module" src={assets.script} />
      </head>
      <body>
        <LocaleContext value={locale}>
          <div className="fixed top-4 right-4 flex gap-1">
            <LocaleSwitcher path={variant && `/${variant}`} />
            <ModeToggle />
          </div>
          <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
            <Intro profile={profile} />
            <a
              href={
                variant
                  ? `/api/resume-variants/${variant}/resume.pdf?locale=${locale}`
                  : `/api/resume.pdf?locale=${locale}`
              }
              download
              className="text-sm underline underline-offset-4"
            >
              {t.downloadResume}
            </a>
            <Separator />
            <Experience items={portfolio.experience} />
            <Projects items={portfolio.projects} />
            <Education items={portfolio.education} />
            <Skills groups={portfolio.skills} />
          </main>
          <div>
            <ChatButton data-chat />
          </div>
        </LocaleContext>
      </body>
    </html>
  );
}
