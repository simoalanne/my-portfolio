import { sql } from "drizzle-orm";
import { boolean, check, integer, json, real, serial, snakeCase, text } from "drizzle-orm/pg-core";
import * as z from "zod";

import { localized } from "../i18n/locale.ts";
import type { ThemeVars } from "../theme/vars.ts";

// Only types that also exist in SQLite, so the schema can move to D1.

export const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected YYYY-MM");

export const localText = localized(z.string().min(1));
export const bullets = localized(z.array(z.string().min(1)));

export const link = z.object({ label: localText, url: z.url() });
export const links = z.array(link);

export const role = z.object({
  title: localText,
  start: yearMonth,
  end: yearMonth.nullable().describe("null while ongoing"),
  bullets,
});
export const roles = z.array(role).min(1).describe("Newest first");

type Text = z.infer<typeof localText>;
type Bullets = z.infer<typeof bullets>;

export const profile = snakeCase.table(
  "profile",
  {
    id: integer().primaryKey().default(1),
    name: text().notNull(),
    email: text().notNull(),
    phone: text(),
    location: json().$type<Text>().notNull(),
    headline: json().$type<Text>().notNull(),
    summary: json().$type<Text>().notNull(),
    links: json().$type<z.infer<typeof links>>().notNull(),
  },
  (t) => [check("profile_singleton", sql`${t.id} = 1`)],
);

export const experience = snakeCase.table("experience", {
  id: serial().primaryKey(),
  organization: text().notNull(),
  location: json().$type<Text>(),
  roles: json().$type<z.infer<typeof roles>>().notNull(),
});

export const project = snakeCase.table("project", {
  slug: text().primaryKey(),
  name: text().notNull(),
  tagline: json().$type<Text>().notNull(),
  role: json().$type<Text>(),
  start: text(),
  end: text(),
  url: text(),
  bullets: json().$type<Bullets>().notNull(),
  story: json().$type<Text>(),
  links: json().$type<z.infer<typeof links>>().notNull(),
  onResume: boolean().notNull().default(false),
  position: integer().notNull(),
});

export const education = snakeCase.table("education", {
  id: serial().primaryKey(),
  institution: json().$type<Text>().notNull(),
  location: json().$type<Text>(),
  degree: json().$type<Text>().notNull(),
  start: text(),
  end: text().notNull(),
  details: json().$type<Bullets>().notNull(),
});

export const skillGroup = snakeCase.table("skill_group", {
  id: serial().primaryKey(),
  label: json().$type<Text>().notNull(),
  items: json().$type<Bullets>().notNull(),
  position: integer().notNull(),
});

export const theme = snakeCase.table(
  "theme",
  {
    id: integer().primaryKey().default(1),
    light: json().$type<ThemeVars>().notNull().default({}),
    dark: json().$type<ThemeVars>().notNull().default({}),
    radius: real(),
  },
  (t) => [check("theme_singleton", sql`${t.id} = 1`)],
);
