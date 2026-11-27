import { sql } from "drizzle-orm";
import { check, date, integer, jsonb, real, serial, snakeCase, text } from "drizzle-orm/pg-core";

import type { ThemeVars } from "../theme/vars.ts";

export type Link = { label: string; url: string };

export const profile = snakeCase.table(
  "profile",
  {
    id: integer().primaryKey().default(1),
    name: text().notNull(),
    headline: text().notNull(),
    summary: text().notNull(),
    location: text().notNull(),
    email: text().notNull(),
    links: jsonb().$type<Link[]>().notNull().default([]),
    skills: text().array().notNull().default([]),
  },
  (t) => [check("profile_singleton", sql`${t.id} = 1`)],
);

export const experience = snakeCase.table("experience", {
  id: serial().primaryKey(),
  organization: text().notNull(),
  role: text().notNull(),
  start: date().notNull(),
  end: date(),
  summary: text().notNull(),
  highlights: text().array().notNull().default([]),
});

export const project = snakeCase.table("project", {
  slug: text().primaryKey(),
  name: text().notNull(),
  tagline: text().notNull(),
  summary: text().notNull(),
  highlights: text().array().notNull().default([]),
  story: text(),
  links: jsonb().$type<Link[]>().notNull().default([]),
  position: integer().notNull(),
});

export const education = snakeCase.table("education", {
  id: serial().primaryKey(),
  institution: text().notNull(),
  degree: text().notNull(),
  end: date().notNull(),
  grade: text(),
  thesis: text(),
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
