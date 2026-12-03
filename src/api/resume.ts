import { desc, eq, sql } from "drizzle-orm";
import * as z from "zod";

import type { Db } from "../db/index.ts";
import { resumeVariant } from "../db/schema.ts";
import { messages, locales } from "../i18n/locale.ts";
import { anyLanguageText, locale } from "../i18n/schema.ts";
import { resumeDocument } from "../resume/pdf.ts";
import { base } from "./base.ts";
import { getPortfolio, NotFound, resumeContent, type ResumeContent } from "./content.ts";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const pdfHeaders = z.object({
  "content-type": z.literal("application/pdf"),
  "content-disposition": z.string(),
});

async function pdf(content: ResumeContent, query: { locale: z.infer<typeof locale> }) {
  const bytes = await resumeDocument(content, query.locale).getBuffer();
  const filename = `${slugify(content.profile.name)}-${messages[query.locale].resume}.pdf`;
  return [
    new File([new Uint8Array(bytes)], filename, { type: "application/pdf" }),
    {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    },
  ] as const;
}

export const resume = base
  .get("/resume.pdf")
  .meta({ access: "public" })
  .query(z.object({ locale }))
  .response(z.file(), { headers: pdfHeaders })
  .openAPI({ summary: "Download the resume as a PDF" })
  .handler(async ({ query, context, respond }) =>
    respond(...(await pdf(await getPortfolio(context.db), query))),
  );

const id = z.object({ id: z.uuid() });

export async function getVariant(db: Db, variantId: string) {
  if (!id.safeParse({ id: variantId }).success) return undefined;
  const [row] = await db
    .select({ content: resumeVariant.content })
    .from(resumeVariant)
    .where(eq(resumeVariant.id, variantId));
  return row?.content;
}

export const tailoredResume = base
  .get("/resume-variants/:id/resume.pdf")
  .meta({ access: "public" })
  .params(id)
  .query(z.object({ locale }))
  .error(NotFound)
  .response(z.file(), { headers: pdfHeaders })
  .openAPI({ summary: "Download a tailored resume as a PDF" })
  .handler(async ({ params, query, context, respond }) => {
    const content = await getVariant(context.db, params.id);
    if (!content) throw new NotFound();
    return respond(...(await pdf(content, query)));
  });

const summary = {
  id: resumeVariant.id,
  label: resumeVariant.label,
  createdAt: resumeVariant.createdAt,
};

const withUrls =
  (origin: string) =>
  <T extends { id: string }>(row: T) => ({
    ...row,
    pages: Object.fromEntries(locales.map((l) => [l, `${origin}/${l}/${row.id}`])),
    pdfs: Object.fromEntries(
      locales.map((l) => [l, `${origin}/api/resume-variants/${row.id}/resume.pdf?locale=${l}`]),
    ),
  });

const owner = base.meta({ access: "owner" }).error(NotFound);

export const resumeVariants = {
  create: owner
    .post("/resume-variants")
    .body(
      z.object({
        label: z
          .string()
          .min(1)
          .describe("Which job this is for, like 'Reaktor – Senior Frontend'"),
        overrides: anyLanguageText(resumeContent.partial()).describe(
          "Sections to replace, each as a whole; omitted sections are copied from the live portfolio. Only projects with onResume appear",
        ),
      }),
    )
    .openAPI({
      summary:
        "Save a resume tailored to a job without changing the site, and get links to its page and PDF",
    })
    .handler(async ({ body, context: { db, origin } }) => {
      const content = { ...(await getPortfolio(db)), ...body.overrides };
      const [row] = await db
        .insert(resumeVariant)
        .values({ label: body.label, content })
        .returning(summary);
      if (!row) throw new NotFound();
      return withUrls(origin)(row);
    }),
  list: owner
    .get("/resume-variants")
    .openAPI({ summary: "List the saved tailored resumes with their page and PDF links" })
    .handler(async ({ context: { db, origin } }) =>
      (await db.select(summary).from(resumeVariant).orderBy(desc(resumeVariant.createdAt))).map(
        withUrls(origin),
      ),
    ),
  get: owner
    .get("/resume-variants/:id")
    .params(id)
    .openAPI({ summary: "Get a tailored resume with its content and links" })
    .handler(async ({ params, context: { db, origin } }) => {
      const [row] = await db
        .select({ ...summary, content: resumeVariant.content })
        .from(resumeVariant)
        .where(eq(resumeVariant.id, params.id));
      if (!row) throw new NotFound();
      return withUrls(origin)(row);
    }),
  update: owner
    .patch("/resume-variants/:id")
    .params(id)
    .body(
      z.object({
        label: z.string().min(1).optional(),
        overrides: anyLanguageText(resumeContent.partial())
          .optional()
          .describe("Sections to replace, each as a whole; omitted sections stay as saved"),
      }),
    )
    .openAPI({ summary: "Update a tailored resume. Its links stay the same" })
    .handler(async ({ params, body, context: { db, origin } }) => {
      const [row] = await db
        .update(resumeVariant)
        .set({
          ...(body.label && { label: body.label }),
          content: sql`${resumeVariant.content} || ${JSON.stringify(body.overrides ?? {})}::jsonb`,
        })
        .where(eq(resumeVariant.id, params.id))
        .returning(summary);
      if (!row) throw new NotFound();
      return withUrls(origin)(row);
    }),
  delete: owner
    .delete("/resume-variants/:id")
    .params(id)
    .openAPI({ summary: "Delete a tailored resume" })
    .handler(async ({ params, context: { db } }) => {
      const [row] = await db
        .delete(resumeVariant)
        .where(eq(resumeVariant.id, params.id))
        .returning(summary);
      if (!row) throw new NotFound();
      return row;
    }),
};
