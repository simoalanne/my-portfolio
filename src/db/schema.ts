import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  integer,
  jsonb,
  real,
  snakeCase,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import * as z from "zod";

import type { ResumeContent } from "../api/content.ts";
import { localized } from "../i18n/schema.ts";
import type { ThemeVars } from "../theme/vars.ts";

export const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected YYYY-MM");

export const localText = localized(z.string().min(1));
export const bullets = localized(z.array(z.string().min(1)));

export const link = z.object({ label: localText, url: z.url() });
export const links = z.array(link);

export const thesis = z.object({ title: localText, url: z.url().nullish() });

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
    website: text(),
    location: jsonb().$type<Text>(),
    headline: jsonb().$type<Text>().notNull(),
    summary: jsonb().$type<Text>().notNull(),
    links: jsonb().$type<z.infer<typeof links>>().notNull(),
  },
  (t) => [check("profile_singleton", sql`${t.id} = 1`)],
);

export const experience = snakeCase.table("experience", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  organization: text().notNull(),
  location: jsonb().$type<Text>(),
  roles: jsonb().$type<z.infer<typeof roles>>().notNull(),
});

export const project = snakeCase.table("project", {
  slug: text().primaryKey(),
  name: text().notNull(),
  tagline: jsonb().$type<Text>().notNull(),
  role: jsonb().$type<Text>(),
  start: text(),
  end: text(),
  url: text(),
  bullets: jsonb().$type<Bullets>().notNull(),
  story: jsonb().$type<Text>(),
  links: jsonb().$type<z.infer<typeof links>>().notNull(),
  onResume: boolean().notNull().default(false),
  position: integer().notNull(),
});

export const education = snakeCase.table("education", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  institution: jsonb().$type<Text>().notNull(),
  location: jsonb().$type<Text>(),
  degree: jsonb().$type<Text>().notNull(),
  start: text(),
  end: text().notNull(),
  details: jsonb().$type<Bullets>().notNull(),
  thesis: jsonb().$type<z.infer<typeof thesis>>(),
});

export const skillGroup = snakeCase.table("skill_group", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  label: jsonb().$type<Text>().notNull(),
  items: jsonb().$type<Bullets>().notNull(),
  position: integer().notNull(),
});

export const theme = snakeCase.table(
  "theme",
  {
    id: integer().primaryKey().default(1),
    light: jsonb().$type<ThemeVars>().notNull().default({}),
    dark: jsonb().$type<ThemeVars>().notNull().default({}),
    radius: real(),
  },
  (t) => [check("theme_singleton", sql`${t.id} = 1`)],
);

export const resumeVariant = snakeCase.table("resume_variant", {
  id: uuid().primaryKey().defaultRandom(),
  label: text().notNull(),
  content: jsonb().$type<ResumeContent>().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
