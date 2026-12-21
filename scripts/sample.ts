import { createApp, createClient } from "@better-rest/server";

import { router } from "../src/api/router.ts";
import type { Db } from "../src/db/index.ts";

const same = (text: string) => ({ en: text, fi: text });
const sameList = (items: string[]) => ({ en: items, fi: items });

const profile = {
  name: "Alex Example",
  email: "alex@example.com",
  website: "https://example.com",
  headline: { en: "Full-stack developer", fi: "Full-stack-kehittäjä" },
  summary: {
    en: "Full-stack developer who builds web apps end to end, from the database to the interface.",
    fi: "Full-stack-kehittäjä, joka rakentaa verkkosovelluksia kokonaisuutena tietokannasta käyttöliittymään.",
  },
  links: [{ label: same("GitHub"), url: "https://github.com/example" }],
};

const experience = [
  {
    organization: "Northwind Oy",
    roles: [
      {
        title: { en: "Backend developer", fi: "Backend-kehittäjä" },
        start: "2024-01",
        end: null,
        bullets: {
          en: ["Built the order API used by the web store and the mobile app."],
          fi: ["Rakensi verkkokaupan ja mobiilisovelluksen käyttämän tilausrajapinnan."],
        },
      },
    ],
  },
  {
    organization: "Contoso Oy",
    roles: [
      {
        title: { en: "Frontend developer", fi: "Frontend-kehittäjä" },
        start: "2022-03",
        end: "2023-12",
        bullets: {
          en: ["Rebuilt the customer dashboard in React."],
          fi: ["Rakensi asiakkaan hallintanäkymän uudelleen Reactilla."],
        },
      },
    ],
  },
];

const projects = [
  {
    slug: "recipe-planner",
    name: "Recipe Planner",
    tagline: {
      en: "Plans a week of meals from what is in the fridge",
      fi: "Suunnittelee viikon ateriat jääkaapin sisällöstä",
    },
    start: "2023-05",
    bullets: {
      en: ["Built with TypeScript and PostgreSQL."],
      fi: ["Toteutettu TypeScriptillä ja PostgreSQL:llä."],
    },
    links: [],
    onResume: true,
    position: 1,
  },
];

const education = {
  institution: same("Example University of Applied Sciences"),
  degree: {
    en: "Bachelor of Engineering, Software Engineering",
    fi: "Insinööri (AMK), ohjelmistotekniikka",
  },
  end: "2022-05",
  details: { en: [], fi: [] },
  thesis: {
    title: {
      en: "Offline-first sync for field service apps",
      fi: "Offline-first-synkronointi kenttähuollon sovelluksiin",
    },
    url: "https://example.com/thesis",
  },
};

const skills = [
  {
    label: { en: "Technologies", fi: "Teknologiat" },
    items: sameList(["TypeScript", "React", "Node.js", "PostgreSQL"]),
    position: 1,
  },
  {
    label: { en: "Languages", fi: "Kielet" },
    items: {
      en: ["Finnish (native)", "English (professional)"],
      fi: ["suomi (äidinkieli)", "englanti (ammatillinen)"],
    },
    position: 2,
  },
];

export async function seedSample(db: Db) {
  const app = createApp(router, {
    context: (request) => ({
      principal: "owner" as const,
      db,
      origin: "http://seed",
      signal: request.signal,
    }),
  });
  const client = createClient(router, { origin: "http://seed", fetch: app.fetch });

  await client.profile.set({ body: profile });
  const { body: current } = await client.portfolio();
  await Promise.all([
    ...current.experience.map(({ id }) => client.experience.delete({ params: { id } })),
    ...current.projects.map(({ slug }) => client.projects.delete({ params: { slug } })),
    ...current.education.map(({ id }) => client.education.delete({ params: { id } })),
    ...current.skills.map(({ id }) => client.skills.delete({ params: { id } })),
  ]);
  for (const body of experience) await client.experience.create({ body });
  for (const body of projects) await client.projects.create({ body });
  await client.education.create({ body: education });
  for (const body of skills) await client.skills.create({ body });
}
