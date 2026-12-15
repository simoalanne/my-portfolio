import json from "./messages.json" with { type: "json" };

export type Locale = keyof typeof json;

export const messages: Record<Locale, typeof json.en> = json;

export const locales = Object.keys(json) as Locale[];

export const isLocale = (value: unknown): value is Locale =>
  locales.some((locale) => locale === value);

export const localeCookie = "locale";

export function requestLocale(
  cookie: string | undefined,
  acceptLanguage: string | undefined,
): Locale {
  const chosen = cookie?.match(new RegExp(`(?:^|;\\s*)${localeCookie}=([^;]+)`))?.[1];
  return isLocale(chosen) ? chosen : preferredLocale(acceptLanguage);
}

export function preferredLocale(acceptLanguage: string | undefined): Locale {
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
    if (isLocale(language)) return language;
  }
  return "en";
}

const month = (yearMonth: string, locale: Locale) =>
  new Date(`${yearMonth}-01T00:00:00Z`).toLocaleDateString(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const numericMonth = (yearMonth: string) => yearMonth.split("-").reverse().join("/");

export function dateRange(
  locale: Locale,
  start: string | null | undefined,
  end: string | null | undefined,
  {
    today = new Date().toISOString().slice(0, 7),
    format = month,
  }: { today?: string; format?: typeof month } = {},
) {
  const t = messages[locale];
  if (!start)
    return end && end > today
      ? `${t.expected} ${format(end, locale)}`
      : end
        ? format(end, locale)
        : "";
  return `${format(start, locale)} – ${end ? format(end, locale) : t.present}`;
}
