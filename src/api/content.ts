import { routeError } from "@better-rest/server";
import { asc, desc, eq, sql } from "drizzle-orm";
import * as z from "zod";

import type { Db } from "../db/index.ts";
import {
  bullets,
  education,
  experience,
  links,
  localText,
  profile,
  project,
  roles,
  skillGroup,
  thesis,
  yearMonth,
} from "../db/schema.ts";
import { base } from "./base.ts";

export const NotFound = routeError("NOT_FOUND", { status: 404 });

const id = z.object({ id: z.coerce.number<number>().int() });
const slug = z.object({ slug: z.string() });

const profileBody = z.object({
  name: z.string().min(1),
  email: z.email(),
  phone: z.string().min(1).nullish(),
  website: z.url().nullish(),
  location: localText.nullish(),
  headline: localText,
  summary: localText,
  links,
});

const experienceBody = z.object({
  organization: z.string().min(1),
  location: localText.nullish(),
  roles,
});

const projectBody = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  tagline: localText,
  role: localText.nullish(),
  start: yearMonth.nullish(),
  end: yearMonth.nullish().describe("null while ongoing; ignored without start"),
  url: z.url().nullish(),
  bullets,
  story: localText.nullish(),
  links,
  onResume: z.boolean().optional().describe("Include on the PDF resume"),
  position: z.number().int(),
});

const educationBody = z.object({
  institution: localText,
  location: localText.nullish(),
  degree: localText,
  start: yearMonth.nullish(),
  end: yearMonth.describe("Graduation; a future month shows as expected"),
  details: bullets.describe("GPA, honors: one line each"),
  thesis: thesis.nullish(),
});

const skillGroupBody = z.object({
  label: localText,
  items: bullets,
  position: z.number().int(),
});
export const resumeContent = z.object({
  profile: profileBody,
  experience: z.array(experienceBody),
  projects: z.array(projectBody.extend({ position: z.number().int().optional() })),
  education: z.array(educationBody),
  skills: z.array(skillGroupBody.extend({ position: z.number().int().optional() })),
});
export type ResumeContent = z.infer<typeof resumeContent>;

export type Portfolio = Awaited<ReturnType<typeof getPortfolio>>;

export async function getPortfolio(db: Db) {
  const [[me], experiences, projects, educations, skills] = await Promise.all([
    db.select().from(profile),
    db
      .select()
      .from(experience)
      .orderBy(desc(sql`${experience.roles}->0->>'start'`)),
    db.select().from(project).orderBy(asc(project.position)),
    db.select().from(education).orderBy(desc(education.end)),
    db.select().from(skillGroup).orderBy(asc(skillGroup.position)),
  ]);
  if (!me) throw new NotFound();
  return {
    profile: me,
    experience: experiences,
    projects,
    education: educations,
    skills,
  };
}

const found = <T>(row: T | undefined) => {
  if (!row) throw new NotFound();
  return row;
};

const owner = base.meta({ access: "owner" }).error(NotFound);

export const content = {
  portfolio: base
    .get("/portfolio")
    .meta({ access: "public" })
    .error(NotFound)
    .openAPI({
      summary:
        "Get the whole portfolio in every language: profile, experience, projects, education and skills",
    })
    .handler(({ context }) => getPortfolio(context.db)),
  profile: {
    set: owner
      .put("/profile")
      .body(profileBody)
      .openAPI({ summary: "Create or replace the profile" })
      .handler(async ({ body, context: { db } }) =>
        found(
          (
            await db
              .insert(profile)
              .values(body)
              .onConflictDoUpdate({ target: profile.id, set: body })
              .returning()
          )[0],
        ),
      ),
    update: owner
      .patch("/profile")
      .body(profileBody.partial())
      .openAPI({ summary: "Update the profile" })
      .handler(async ({ body, context: { db } }) =>
        found((await db.update(profile).set(body).where(eq(profile.id, 1)).returning())[0]),
      ),
  },
  experience: {
    create: owner
      .post("/experience")
      .body(experienceBody)
      .openAPI({ summary: "Add an employer with its roles" })
      .handler(async ({ body, context: { db } }) =>
        found((await db.insert(experience).values(body).returning())[0]),
      ),
    update: owner
      .patch("/experience/:id")
      .params(id)
      .body(experienceBody.partial())
      .openAPI({ summary: "Update an employer. Roles are replaced as a whole" })
      .handler(async ({ params, body, context: { db } }) =>
        found(
          (
            await db.update(experience).set(body).where(eq(experience.id, params.id)).returning()
          )[0],
        ),
      ),
    delete: owner
      .delete("/experience/:id")
      .params(id)
      .openAPI({ summary: "Delete an employer" })
      .handler(async ({ params, context: { db } }) =>
        found((await db.delete(experience).where(eq(experience.id, params.id)).returning())[0]),
      ),
  },
  projects: {
    create: owner
      .post("/projects")
      .body(projectBody)
      .openAPI({ summary: "Add a project" })
      .handler(async ({ body, context: { db } }) =>
        found((await db.insert(project).values(body).returning())[0]),
      ),
    update: owner
      .patch("/projects/:slug")
      .params(slug)
      .body(projectBody.partial())
      .openAPI({ summary: "Update a project" })
      .handler(async ({ params, body, context: { db } }) =>
        found(
          (await db.update(project).set(body).where(eq(project.slug, params.slug)).returning())[0],
        ),
      ),
    delete: owner
      .delete("/projects/:slug")
      .params(slug)
      .openAPI({ summary: "Delete a project" })
      .handler(async ({ params, context: { db } }) =>
        found((await db.delete(project).where(eq(project.slug, params.slug)).returning())[0]),
      ),
  },
  education: {
    create: owner
      .post("/education")
      .body(educationBody)
      .openAPI({ summary: "Add an education entry" })
      .handler(async ({ body, context: { db } }) =>
        found((await db.insert(education).values(body).returning())[0]),
      ),
    update: owner
      .patch("/education/:id")
      .params(id)
      .body(educationBody.partial())
      .openAPI({ summary: "Update an education entry" })
      .handler(async ({ params, body, context: { db } }) =>
        found(
          (await db.update(education).set(body).where(eq(education.id, params.id)).returning())[0],
        ),
      ),
    delete: owner
      .delete("/education/:id")
      .params(id)
      .openAPI({ summary: "Delete an education entry" })
      .handler(async ({ params, context: { db } }) =>
        found((await db.delete(education).where(eq(education.id, params.id)).returning())[0]),
      ),
  },
  skills: {
    create: owner
      .post("/skills")
      .body(skillGroupBody)
      .openAPI({ summary: "Add a labeled skill group, like Technical or Languages" })
      .handler(async ({ body, context: { db } }) =>
        found((await db.insert(skillGroup).values(body).returning())[0]),
      ),
    update: owner
      .patch("/skills/:id")
      .params(id)
      .body(skillGroupBody.partial())
      .openAPI({ summary: "Update a skill group" })
      .handler(async ({ params, body, context: { db } }) =>
        found(
          (
            await db.update(skillGroup).set(body).where(eq(skillGroup.id, params.id)).returning()
          )[0],
        ),
      ),
    delete: owner
      .delete("/skills/:id")
      .params(id)
      .openAPI({ summary: "Delete a skill group" })
      .handler(async ({ params, context: { db } }) =>
        found((await db.delete(skillGroup).where(eq(skillGroup.id, params.id)).returning())[0]),
      ),
  },
};
