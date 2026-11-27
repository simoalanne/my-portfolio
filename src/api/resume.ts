import * as z from "zod";

import { messages } from "../i18n/locale.ts";
import { locale } from "../i18n/schema.ts";
import { resumeDocument } from "../resume/pdf.ts";
import { base } from "./base.ts";
import { getPortfolio } from "./content.ts";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const resume = base
  .get("/resume.pdf")
  .meta({ access: "public" })
  .query(z.object({ locale }))
  .openAPI({ summary: "Download the resume as a PDF" })
  .handler(async ({ query, context }) => {
    const portfolio = await getPortfolio(context.db);
    const pdf = await resumeDocument(portfolio, query.locale).getBuffer();
    const filename = `${slugify(portfolio.profile.name)}-${messages[query.locale].resume}.pdf`;
    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    });
  });
