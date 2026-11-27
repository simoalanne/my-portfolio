import * as z from "zod";

import type { Db } from "../db/index.ts";
import { theme } from "../db/schema.ts";
import { themeVars } from "../theme/vars.ts";
import { base } from "./base.ts";

const columns = { light: theme.light, dark: theme.dark, radius: theme.radius };

export async function getTheme(db: Db) {
  const [row] = await db.select(columns).from(theme);
  return row ?? { light: {}, dark: {}, radius: null };
}

export const themeRoutes = {
  get: base
    .get("/theme")
    .meta({ access: "public" })
    .openAPI({
      summary:
        "Get the color and radius overrides on top of the default shadcn theme, per light and dark mode",
    })
    .handler(({ context: { db } }) => getTheme(db)),
  update: base
    .meta({ access: "owner" })
    .patch("/theme")
    .body(
      z
        .object({
          light: themeVars.describe("Replaces all light mode color overrides"),
          dark: themeVars.describe("Replaces all dark mode color overrides"),
          radius: z.number().min(0).max(2).nullable().describe("Base corner radius in rem"),
        })
        .partial()
        .refine((body) => Object.keys(body).length > 0, "Nothing to update"),
    )
    .openAPI({
      summary:
        "Update the theme. Each given field replaces its current value; unset tokens and a null radius fall back to the defaults",
    })
    .handler(async ({ body, context: { db } }) => {
      const [row] = await db
        .insert(theme)
        .values(body)
        .onConflictDoUpdate({ target: theme.id, set: body })
        .returning(columns);
      if (!row) throw new Error("Upsert returned no row");
      return row;
    }),
};
