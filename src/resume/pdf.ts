import pdfmake from "pdfmake";
import type { Content } from "pdfmake/interfaces";

import type { ResumeContent } from "../api/content.ts";
import { dateRange, messages, numericMonth, type Locale } from "../i18n/locale.ts";

pdfmake.setFonts({
  Times: {
    normal: "Times-Roman",
    bold: "Times-Bold",
    italics: "Times-Italic",
    bolditalics: "Times-BoldItalic",
  },
});

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const resumeDates = (
  locale: Locale,
  start: string | null | undefined,
  end: string | null | undefined,
) => dateRange(locale, start, end, locale === "fi" ? { format: numericMonth } : {});

const line = (...parts: (Content | undefined)[]): Content => ({
  text: parts
    .filter((part) => part !== undefined)
    .flatMap((part, i) => (i === 0 ? [part] : [" | ", part])),
  headlineLevel: 2,
});

const urlText = (url: string): Content => ({ text: bare(url), link: url });

const heading = (text: string): Content => [
  { text: text.toUpperCase(), bold: true, margin: [0, 12, 0, 2], headlineLevel: 1 },
  { canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5 }] },
];

const bullets = (items: string[]): Content => ({
  stack: items.map((item) => ({ text: `• ${item}`, leadingIndent: -4 })),
  margin: [4, 2, 0, 0],
});

function projectLines(item: ResumeContent["projects"][number], locale: Locale): Content[] {
  const name: Content = { text: item.name, bold: true };
  const role = item.role ? { text: item.role[locale], italics: true } : undefined;
  const link = item.url ? urlText(item.url) : undefined;
  return [
    ...(item.start
      ? [
          line(name, resumeDates(locale, item.start, item.end)),
          ...(role || link ? [line(role, link)] : []),
        ]
      : [line(name, link), ...(role ? [line(role)] : [])]),
    bullets(item.bullets[locale]),
  ];
}

export function resumeDocument(
  { profile, experience, projects, education, skills }: ResumeContent,
  locale: Locale,
) {
  const t = messages[locale];
  const contact: Content[] = [
    ...(profile.location ? [profile.location[locale]] : []),
    { text: profile.email, link: `mailto:${profile.email}` },
    ...(profile.phone ? [profile.phone] : []),
    ...(profile.website ? [{ text: bare(profile.website), link: profile.website }] : []),
    ...profile.links.map((link) => ({ text: bare(link.url), link: link.url })),
  ].flatMap((part, i) => (i === 0 ? [part] : [" · ", part]));

  const content: Content[] = [
    { text: profile.name, fontSize: 18, bold: true, alignment: "center" },
    { text: profile.headline[locale], fontSize: 12, alignment: "center", margin: [0, 2, 0, 0] },
    { text: contact, alignment: "center", margin: [0, 2, 0, 0] },

    heading(t.profile),
    { text: profile.summary[locale], margin: [0, 6, 0, 0] },

    heading(t.experience),
    ...experience.map((item): Content => ({
      stack: [
        line({ text: item.organization, bold: true }, item.location?.[locale]),
        ...item.roles.map((role): Content => ({
          stack: [
            line(
              { text: role.title[locale], italics: true },
              resumeDates(locale, role.start, role.end),
            ),
            bullets(role.bullets[locale]),
          ],
          margin: [0, 2, 0, 0],
        })),
      ],
      margin: [0, 6, 0, 0],
    })),
  ];

  const resumeProjects = projects.filter((project) => project.onResume);
  if (resumeProjects.length > 0) {
    content.push(
      heading(t.projects),
      ...resumeProjects.map((item): Content => ({
        stack: projectLines(item, locale),
        margin: [0, 6, 0, 0],
      })),
    );
  }

  content.push(
    heading(t.education),
    ...education.map((item): Content => ({
      stack: [
        line({ text: item.institution[locale], bold: true }, item.location?.[locale]),
        line(
          { text: item.degree[locale], italics: true },
          resumeDates(locale, item.start, item.end),
        ),
        ...item.details[locale].map((detail): Content => ({ text: detail })),
        ...(item.thesis
          ? [
              { text: `${t.thesis}: ${item.thesis.title[locale]}` },
              ...(item.thesis.url ? [urlText(item.thesis.url)] : []),
            ]
          : []),
      ],
      margin: [0, 6, 0, 0],
    })),

    heading(t.skills),
    ...skills.map((group): Content => ({
      text: [{ text: `${group.label[locale]}: `, bold: true }, group.items[locale].join(", ")],
      margin: [0, 4, 0, 0],
    })),
  );

  return pdfmake.createPdf({
    pageSize: "A4",
    pageMargins: 40,
    info: { title: `${profile.name} – ${t.resume}`, author: profile.name },
    defaultStyle: { font: "Times", fontSize: 10.5, lineHeight: 1.1 },
    language: locale,
    pageBreakBefore: (node, nodes) =>
      node.headlineLevel !== undefined &&
      nodes.getFollowingNodesOnPage().every((next) => !next.text || next.headlineLevel) &&
      nodes.getNodesOnNextPage().length > 0,
    content,
  });
}
