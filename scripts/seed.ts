import { createApp, createClient } from "@rest-rpc/server";

import { router } from "../src/api/router.ts";
import { db } from "../src/db/index.ts";

const same = (text: string) => ({ en: text, fi: text });
const sameList = (items: string[]) => ({ en: items, fi: items });

const profile = {
  name: "Simo Alanne",
  email: "simo.alanne@gmail.com",
  phone: "+358 45 274 9199",
  website: "https://simoalanne.com",
  headline: { en: "Full-stack developer", fi: "Full-stack-kehittäjä" },
  summary: {
    en: "Full-stack developer who builds practical software for real problems, with a strong interest in backend architecture and system design. I use AI agents to deliver fast, but the design decisions stay mine: interfaces that say exactly what they do, docs that match the code, and systems that stay maintainable as they grow.",
    fi: "Full-stack-kehittäjä, joka rakentaa käytännöllisiä ohjelmistoja todellisiin ongelmiin. Minua kiinnostavat erityisesti backend-arkkitehtuuri ja järjestelmäsuunnittelu. Käytän tekoälyagentteja nopeuttamaan toimitusta, mutta suunnittelupäätökset pysyvät minulla: rajapinnat kertovat tarkalleen mitä ne tekevät, dokumentaatio vastaa koodia ja järjestelmät pysyvät ylläpidettävinä kasvaessaan.",
  },
  links: [
    { label: same("LinkedIn"), url: "https://www.linkedin.com/in/simo-alanne" },
    { label: same("GitHub"), url: "https://github.com/simoalanne" },
  ],
};

const experience = [
  {
    organization: "TalentSeek",
    roles: [
      {
        title: { en: "Freelance full-stack developer", fi: "Freelance full-stack-kehittäjä" },
        start: "2026-06",
        end: null,
        bullets: {
          en: [
            "Current client project: replacing a Power Apps system with a custom web app, from an admin dashboard to customer-facing flows, built with Next.js, PostgreSQL and Drizzle.",
            "Swaps per-user licence fees for a small flat hosting cost, so the client's costs no longer grow with headcount.",
            "Delivering in a fraction of the hours the original software house spent on the system it replaces.",
            "Sole developer: requirements, architecture, client communication and deployment.",
          ],
          fi: [
            "Nykyinen asiakasprojekti: Power Apps -järjestelmän korvaaminen räätälöidyllä verkkosovelluksella hallintanäkymästä asiakkaiden käyttämiin toimintoihin, toteutettu Next.js:llä, PostgreSQL:llä ja Drizzlellä.",
            "Käyttäjäkohtaiset lisenssimaksut vaihtuvat pieneen kiinteään ylläpitokuluun, joten asiakkaan kulut eivät enää kasva käyttäjämäärän mukana.",
            "Toteutus vie murto-osan niistä tunneista, jotka ohjelmistotalo käytti korvattavaan järjestelmään.",
            "Ainoa kehittäjä: vaatimukset, arkkitehtuuri, asiakasviestintä ja käyttöönotto.",
          ],
        },
      },
    ],
  },
  {
    organization: "Agronomy Oy",
    roles: [
      {
        title: { en: "Backend developer", fi: "Backend-kehittäjä" },
        start: "2026-01",
        end: "2026-06",
        bullets: {
          en: [
            "Designed the architecture for a custom e-commerce platform built from scratch, covering the online store, mobile app, admin panel and backend, effectively as the lead developer.",
            "Built the typed API layer shared by the web, mobile, admin and backend code, so a feature was defined once instead of wired up separately in each app.",
            "Developed core commerce and operations features with TypeScript, Node.js and PostgreSQL: Stripe and Paytrail payments, Clerk authentication, Resend email and Cloudflare R2 media storage.",
          ],
          fi: [
            "Suunnittelin arkkitehtuurin alusta asti rakennetulle räätälöidylle verkkokauppa-alustalle, joka kattaa verkkokaupan, mobiilisovelluksen, hallintapaneelin ja backendin, käytännössä pääkehittäjänä.",
            "Rakensin tyypitetyn API-kerroksen, jota web-, mobiili-, hallinta- ja backend-koodi käyttivät, joten ominaisuus määriteltiin kerran sen sijaan, että se kytkettiin erikseen jokaiseen sovellukseen.",
            "Kehitin keskeisiä kauppa- ja operatiivisia toimintoja TypeScriptillä, Node.js:llä ja PostgreSQL:llä: Stripe- ja Paytrail-maksut, Clerk-tunnistautuminen, Resend-sähköpostit ja Cloudflare R2 -mediatallennus.",
          ],
        },
      },
    ],
  },
];

const projects = [
  {
    slug: "rest-rpc",
    name: "rest-rpc",
    tagline: {
      en: "Type-safe APIs that AI agents can use too.",
      fi: "Tyyppiturvallisia rajapintoja, joita myös tekoälyagentit voivat käyttää.",
    },
    url: "https://rest-rpc.vercel.app",
    bullets: {
      en: [
        "Open-source library where one route definition gives a validated HTTP endpoint, a typed client, an OpenAPI operation and an MCP tool, so the same API serves both the frontend and AI agents.",
        "This portfolio runs on it: the API that serves the site is also the MCP server I edit its content through.",
      ],
      fi: [
        "Avoimen lähdekoodin kirjasto, jossa yhdestä reittimäärittelystä syntyy validoitu HTTP-endpoint, tyypitetty asiakas, OpenAPI-operaatio ja MCP-työkalu, joten sama rajapinta palvelee sekä frontendiä että tekoälyagentteja.",
        "Tämä portfolio toimii sillä: sivuston rajapinta on myös MCP-palvelin, jonka kautta muokkaan sen sisältöä.",
      ],
    },
    links: [
      { label: { en: "Docs", fi: "Dokumentaatio" }, url: "https://rest-rpc.vercel.app" },
      { label: same("GitHub"), url: "https://github.com/rest-rpc/rest-rpc" },
    ],
    onResume: true,
    position: 1,
  },
  {
    slug: "funding-assessment-tool",
    name: "Funding Assessment Tool",
    tagline: {
      en: "Assessing project ideas for public R&D funding, in collaboration with Solita.",
      fi: "Projekti-ideoiden arviointia julkista T&K-rahoitusta varten yhteistyössä Solitan kanssa.",
    },
    url: "https://github.com/simoalanne/SolitaProject",
    bullets: {
      en: [
        "Built in collaboration with Solita: a full-stack app that assesses whether a company or consortium project idea is ready for public funding.",
        "Combines rule-based financial checks, Finnish public data from the PRH company registry and funding history, and AI text analysis.",
        "Designed the backend and its shared validation layer.",
      ],
      fi: [
        "Toteutettu yhteistyössä Solitan kanssa: full-stack-sovellus, joka arvioi, onko yrityksen tai konsortion projekti-idea valmis julkiseen rahoitukseen.",
        "Yhdistää sääntöpohjaiset taloustarkistukset, suomalaisen julkisen datan PRH:n yritysrekisteristä ja rahoitushistoriasta sekä tekoälyllä tehdyn tekstianalyysin.",
        "Suunnittelin backendin ja sen jaetun validointikerroksen.",
      ],
    },
    links: [{ label: same("GitHub"), url: "https://github.com/simoalanne/SolitaProject" }],
    onResume: true,
    position: 2,
  },
  {
    slug: "language-learning-app",
    name: "Language Learning App",
    tagline: {
      en: "Vocabulary practice in up to six languages.",
      fi: "Sanaston harjoittelua jopa kuudella kielellä.",
    },
    url: "https://github.com/simoalanne/language-learning-app",
    bullets: {
      en: [
        "Full-stack vocabulary app with React, Node.js, Express and PostgreSQL: flashcards, matching and test modes in up to six languages.",
        "Clerk authentication, AI-generated vocabulary, and custom study sets by topic and skill level.",
      ],
      fi: [
        "Full-stack-sanastosovellus Reactilla, Node.js:llä, Expressillä ja PostgreSQL:llä: muistikortit, yhdistelytehtävät ja kokeet jopa kuudella kielellä.",
        "Clerk-tunnistautuminen, tekoälyllä luotu sanasto ja omat harjoitussarjat aiheen ja taitotason mukaan.",
      ],
    },
    links: [{ label: same("GitHub"), url: "https://github.com/simoalanne/language-learning-app" }],
    onResume: false,
    position: 3,
  },
];

const education = {
  institution: {
    en: "Tampere University of Applied Sciences (TAMK)",
    fi: "Tampereen ammattikorkeakoulu (TAMK)",
  },
  degree: {
    en: "Bachelor of Business Administration, Business Information Technology",
    fi: "Tradenomi (AMK), tietojenkäsittely",
  },
  end: "2026-11",
  details: { en: ["Grade average 4.19/5"], fi: ["Keskiarvo 4,19/5"] },
};

const skills = [
  {
    label: { en: "Programming languages", fi: "Ohjelmointikielet" },
    items: sameList(["TypeScript", "JavaScript", "Python", "Kotlin", "Java", "C#", "C++", "SQL"]),
    position: 1,
  },
  {
    label: { en: "Technologies", fi: "Teknologiat" },
    items: sameList([
      "React",
      "React Native",
      "Node.js",
      "Next.js",
      ".NET",
      "PostgreSQL",
      "Docker",
    ]),
    position: 2,
  },
  {
    label: { en: "AI tools", fi: "Tekoälytyökalut" },
    items: sameList(["Claude Code", "Codex"]),
    position: 3,
  },
  {
    label: { en: "Languages", fi: "Kielet" },
    items: {
      en: ["Finnish (native)", "English (professional)"],
      fi: ["suomi (äidinkieli)", "englanti (ammatillinen)"],
    },
    position: 4,
  },
];

const app = createApp(router, {
  context: () => ({ principal: "owner" as const, db, origin: "http://seed" }),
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

await db.$client.end();
