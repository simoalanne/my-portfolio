import * as z from "zod";

import json from "./messages.json" with { type: "json" };

export type Locale = keyof typeof json;

// Fails typecheck if a locale is missing a key that en has.
export const messages: Record<Locale, typeof json.en> = json;

export const locale = z.enum(Object.keys(json) as Locale[]);

export const localized = <T extends z.ZodType>(value: T) =>
  z.object(Object.fromEntries(locale.options.map((l) => [l, value])) as Record<Locale, T>);

// Set when a visitor picks a language, so it wins over the browser's preference.
export const localeCookie = "locale";

export function requestLocale(request: Request): Locale {
  const cookie = request.headers
    .get("cookie")
    ?.match(new RegExp(`(?:^|;\\s*)${localeCookie}=([^;]+)`))?.[1];
  const chosen = locale.safeParse(cookie);
  return chosen.success ? chosen.data : preferredLocale(request.headers.get("accept-language"));
}

// The first supported language in the visitor's Accept-Language order, else English.
export function preferredLocale(acceptLanguage: string | null): Locale {
  const ranked = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { language: tag.split("-")[0]?.toLowerCase(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter(({ q }) => q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { language } of ranked) {
    const match = locale.safeParse(language);
    if (match.success) return match.data;
  }
  return "en";
}

const month = (yearMonth: string, locale: Locale) =>
  new Date(`${yearMonth}-01T00:00:00Z`).toLocaleDateString(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

// "Jan 2024 – Present", or "Expected Nov 2026" for an end alone that is still ahead.
export function dateRange(
  locale: Locale,
  start: string | null,
  end: string | null,
  today = new Date().toISOString().slice(0, 7),
) {
  const t = messages[locale];
  if (!start)
    return end && end > today
      ? `${t.expected} ${month(end, locale)}`
      : end
        ? month(end, locale)
        : "";
  return `${month(start, locale)} – ${end ? month(end, locale) : t.present}`;
}
