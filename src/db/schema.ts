import { sql } from "drizzle-orm";
import { check, integer, real, snakeCase, text } from "drizzle-orm/sqlite-core";
import * as z from "zod";

import { localized } from "../i18n/locale.ts";
import type { ThemeVars } from "../theme/vars.ts";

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
    location: text({ mode: "json" }).$type<Text>(),
    headline: text({ mode: "json" }).$type<Text>().notNull(),
    summary: text({ mode: "json" }).$type<Text>().notNull(),
    links: text({ mode: "json" }).$type<z.infer<typeof links>>().notNull(),
  },
  (t) => [check("profile_singleton", sql`${t.id} = 1`)],
);

export const experience = snakeCase.table("experience", {
  id: integer().primaryKey({ autoIncrement: true }),
  organization: text().notNull(),
  location: text({ mode: "json" }).$type<Text>(),
  roles: text({ mode: "json" }).$type<z.infer<typeof roles>>().notNull(),
});

export const project = snakeCase.table("project", {
  slug: text().primaryKey(),
  name: text().notNull(),
  tagline: text({ mode: "json" }).$type<Text>().notNull(),
  role: text({ mode: "json" }).$type<Text>(),
  start: text(),
  end: text(),
  url: text(),
  bullets: text({ mode: "json" }).$type<Bullets>().notNull(),
  story: text({ mode: "json" }).$type<Text>(),
  links: text({ mode: "json" }).$type<z.infer<typeof links>>().notNull(),
  onResume: integer({ mode: "boolean" }).notNull().default(false),
  position: integer().notNull(),
});

export const education = snakeCase.table("education", {
  id: integer().primaryKey({ autoIncrement: true }),
  institution: text({ mode: "json" }).$type<Text>().notNull(),
  location: text({ mode: "json" }).$type<Text>(),
  degree: text({ mode: "json" }).$type<Text>().notNull(),
  start: text(),
  end: text().notNull(),
  details: text({ mode: "json" }).$type<Bullets>().notNull(),
});

export const skillGroup = snakeCase.table("skill_group", {
  id: integer().primaryKey({ autoIncrement: true }),
  label: text({ mode: "json" }).$type<Text>().notNull(),
  items: text({ mode: "json" }).$type<Bullets>().notNull(),
  position: integer().notNull(),
});

export const theme = snakeCase.table(
  "theme",
  {
    id: integer().primaryKey().default(1),
    light: text({ mode: "json" }).$type<ThemeVars>().notNull().default({}),
    dark: text({ mode: "json" }).$type<ThemeVars>().notNull().default({}),
    radius: real(),
  },
  (t) => [check("theme_singleton", sql`${t.id} = 1`)],
);
