import * as z from "zod";

import { locale, messages } from "../i18n/locale.ts";
import { resumeDocument } from "../resume/pdf.ts";
import { base } from "./base.ts";
import { getPortfolio } from "./content.ts";

export const resume = base
  .get("/resume.pdf")
  .meta({ access: "public" })
  .query(z.object({ locale }))
  .headers(z.object({ host: z.string() }))
  .openAPI({ summary: "Download the résumé as a PDF" })
  .handler(async ({ query, headers, context }) => {
    const portfolio = await getPortfolio(context.db);
    const pdf = await resumeDocument(portfolio, query.locale, headers.host).getBuffer();
    const filename = `${portfolio.profile.name} – ${messages[query.locale].resume}.pdf`;
    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    });
  });
