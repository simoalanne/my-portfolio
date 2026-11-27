import { registerStdFonts } from "pdfkit";
import TimesBold from "pdfkit/standard-fonts/TimesBold";
import TimesBoldItalic from "pdfkit/standard-fonts/TimesBoldItalic";
import TimesItalic from "pdfkit/standard-fonts/TimesItalic";
import TimesRoman from "pdfkit/standard-fonts/TimesRoman";
import pdfmake from "pdfmake";
import type { Content } from "pdfmake/interfaces";

import type { getPortfolio } from "../api/content.ts";
import { dateRange, messages, type Locale } from "../i18n/locale.ts";

type Portfolio = Awaited<ReturnType<typeof getPortfolio>>;

// Bundled, pdfkit can't load its font data from disk, so it is imported here.
registerStdFonts(TimesRoman, TimesBold, TimesItalic, TimesBoldItalic);

pdfmake.setFonts({
  Times: {
    normal: "Times-Roman",
    bold: "Times-Bold",
    italics: "Times-Italic",
    bolditalics: "Times-BoldItalic",
  },
});

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// Left text with right-aligned text on the same line: the Harvard entry line.
const line = (left: Content, right: string | { text: string; link: string } = ""): Content => ({
  columns: [left, { text: [right], alignment: "right", width: "auto" }],
  columnGap: 12,
});

const heading = (text: string): Content => [
  { text: text.toUpperCase(), bold: true, margin: [0, 12, 0, 2] },
  { canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5 }] },
];

const bullets = (items: string[]): Content => ({ ul: items, margin: [0, 2, 0, 0] });

// Dates and the link share the right edge: the link moves up when there are no dates,
// and the second line is dropped when it would be empty.
function projectLines(item: Portfolio["projects"][number], locale: Locale): Content[] {
  const dates = item.start ? dateRange(locale, item.start, item.end) : "";
  const link = item.url ? { text: bare(item.url), link: item.url } : "";
  const second = item.role || (dates && link);
  return [
    line({ text: item.name, bold: true }, dates || link),
    ...(second
      ? [line({ text: item.role?.[locale] ?? "", italics: true }, dates ? link : "")]
      : []),
    bullets(item.bullets[locale]),
  ];
}

export function resumeDocument(
  { profile, experience, projects, education, skills }: Portfolio,
  locale: Locale,
  site: string,
) {
  const t = messages[locale];
  const contact: Content[] = [
    ...(profile.location ? [profile.location[locale]] : []),
    { text: profile.email, link: `mailto:${profile.email}` },
    ...(profile.phone ? [profile.phone] : []),
    { text: site, link: `https://${site}` },
    ...profile.links.map((link) => ({ text: bare(link.url), link: link.url })),
  ].flatMap((part, i) => (i === 0 ? [part] : [" · ", part]));

  const content: Content[] = [
    { text: profile.name, fontSize: 18, bold: true, alignment: "center" },
    { text: contact, alignment: "center", margin: [0, 2, 0, 0] },

    heading(t.profile),
    { text: profile.summary[locale], margin: [0, 6, 0, 0] },

    heading(t.education),
    ...education.map((item): Content => ({
      stack: [
        line({ text: item.institution[locale], bold: true }, item.location?.[locale]),
        line({ text: item.degree[locale], italics: true }, dateRange(locale, item.start, item.end)),
        ...item.details[locale].map((detail): Content => ({ text: detail })),
      ],
      margin: [0, 6, 0, 0],
    })),

    heading(t.experience),
    ...experience.map((item): Content => ({
      stack: [
        line({ text: item.organization, bold: true }, item.location?.[locale]),
        ...item.roles.map((role): Content => ({
          stack: [
            line(
              { text: role.title[locale], italics: true },
              dateRange(locale, role.start, role.end),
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
    content,
  });
}
