import { routeError } from "@rest-rpc/server";
import { asc, desc, eq } from "drizzle-orm";
import { createInsertSchema, createUpdateSchema } from "drizzle-orm/zod";
import * as z from "zod";

import { db } from "../db/index.ts";
import { education, experience, profile, project } from "../db/schema.ts";
import { base } from "./base.ts";

const NotFound = routeError("NOT_FOUND", { status: 404 });

const links = z.array(z.object({ label: z.string(), url: z.url() }));
const id = z.object({ id: z.coerce.number<number>().int() });
const slug = z.object({ slug: z.string() });

export async function getPortfolio() {
  const [[me], experiences, projects, educations] = await Promise.all([
    db.select().from(profile),
    db.select().from(experience).orderBy(desc(experience.start)),
    db.select().from(project).orderBy(asc(project.position)),
    db.select().from(education).orderBy(desc(education.end)),
  ]);
  if (!me) throw new NotFound();
  return { profile: me, experience: experiences, projects, education: educations };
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
    .openAPI({ summary: "Get the whole portfolio: profile, experience, projects and education" })
    .handler(getPortfolio),
  profile: {
    update: owner
      .patch("/profile")
      .body(createUpdateSchema(profile, { links: links.optional() }).omit({ id: true }))
      .openAPI({ summary: "Update the profile" })
      .handler(async ({ body }) =>
        found((await db.update(profile).set(body).where(eq(profile.id, 1)).returning())[0]),
      ),
  },
  experience: {
    create: owner
      .post("/experience")
      .body(createInsertSchema(experience).omit({ id: true }))
      .openAPI({ summary: "Add a work experience entry" })
      .handler(async ({ body }) =>
        found((await db.insert(experience).values(body).returning())[0]),
      ),
    update: owner
      .patch("/experience/:id")
      .params(id)
      .body(createUpdateSchema(experience).omit({ id: true }))
      .openAPI({ summary: "Update a work experience entry" })
      .handler(async ({ params, body }) =>
        found(
          (
            await db.update(experience).set(body).where(eq(experience.id, params.id)).returning()
          )[0],
        ),
      ),
    delete: owner
      .delete("/experience/:id")
      .params(id)
      .openAPI({ summary: "Delete a work experience entry" })
      .handler(async ({ params }) =>
        found((await db.delete(experience).where(eq(experience.id, params.id)).returning())[0]),
      ),
  },
  projects: {
    create: owner
      .post("/projects")
      .body(createInsertSchema(project, { links }))
      .openAPI({ summary: "Add a project" })
      .handler(async ({ body }) => found((await db.insert(project).values(body).returning())[0])),
    update: owner
      .patch("/projects/:slug")
      .params(slug)
      .body(createUpdateSchema(project, { links: links.optional() }))
      .openAPI({ summary: "Update a project" })
      .handler(async ({ params, body }) =>
        found(
          (await db.update(project).set(body).where(eq(project.slug, params.slug)).returning())[0],
        ),
      ),
    delete: owner
      .delete("/projects/:slug")
      .params(slug)
      .openAPI({ summary: "Delete a project" })
      .handler(async ({ params }) =>
        found((await db.delete(project).where(eq(project.slug, params.slug)).returning())[0]),
      ),
  },
  education: {
    create: owner
      .post("/education")
      .body(createInsertSchema(education).omit({ id: true }))
      .openAPI({ summary: "Add an education entry" })
      .handler(async ({ body }) => found((await db.insert(education).values(body).returning())[0])),
    update: owner
      .patch("/education/:id")
      .params(id)
      .body(createUpdateSchema(education).omit({ id: true }))
      .openAPI({ summary: "Update an education entry" })
      .handler(async ({ params, body }) =>
        found(
          (await db.update(education).set(body).where(eq(education.id, params.id)).returning())[0],
        ),
      ),
    delete: owner
      .delete("/education/:id")
      .params(id)
      .openAPI({ summary: "Delete an education entry" })
      .handler(async ({ params }) =>
        found((await db.delete(education).where(eq(education.id, params.id)).returning())[0]),
      ),
  },
};
