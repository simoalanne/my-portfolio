import type { Portfolio } from "../api/content.ts";
import { dateRange, locales, messages, type Locale } from "../i18n/locale.ts";

const list = (items: string[]) => items.map((item) => `- ${item}`);
const links = (items: Portfolio["profile"]["links"], locale: Locale) =>
  items.map((link) => `[${link.label[locale]}](${link.url})`).join(" · ");

export function portfolioMarkdown(
  { profile, experience, projects, education, skills }: Portfolio,
  locale: Locale,
) {
  const t = messages[locale];
  const { website } = profile;
  return [
    `# ${profile.name}`,
    `> ${profile.headline[locale]}`,
    profile.summary[locale],
    [
      ...(profile.location ? [profile.location[locale]] : []),
      `[${profile.email}](mailto:${profile.email})`,
      ...(profile.links.length > 0 ? [links(profile.links, locale)] : []),
    ].join(" · "),
    ...(website
      ? [
          locales
            .map((l) => `[${messages[l].languageName}](${new URL(`/${l}`, website).href})`)
            .join(" · "),
        ]
      : []),

    `## ${t.experience}`,
    ...experience.flatMap((item) => [
      `### ${item.organization}${item.location ? `, ${item.location[locale]}` : ""}`,
      ...item.roles.map((role) =>
        [
          `**${role.title[locale]}** · ${dateRange(locale, role.start, role.end)}`,
          ...list(role.bullets[locale]),
        ].join("\n"),
      ),
    ]),

    `## ${t.projects}`,
    ...projects.flatMap((item) => [
      `### ${item.name}`,
      item.tagline[locale],
      list(item.bullets[locale]).join("\n"),
      ...(item.story ? [item.story[locale]] : []),
      ...(item.links.length > 0 ? [links(item.links, locale)] : []),
    ]),

    `## ${t.education}`,
    ...education.flatMap((item) => [
      `### ${item.institution[locale]}`,
      [
        `${item.degree[locale]} · ${dateRange(locale, item.start, item.end)}`,
        ...list(item.details[locale]),
        ...(item.thesis
          ? [
              `- ${t.thesis}: ${item.thesis.url ? `[${item.thesis.title[locale]}](${item.thesis.url})` : item.thesis.title[locale]}`,
            ]
          : []),
      ].join("\n"),
    ]),

    `## ${t.skills}`,
    skills
      .map((group) => `- **${group.label[locale]}:** ${group.items[locale].join(", ")}`)
      .join("\n"),
  ].join("\n\n");
}
