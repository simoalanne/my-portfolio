import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import type { Portfolio } from "./query";

const month = (date: string) =>
  new Date(date).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" });

const range = (start: string, end: string | null) =>
  `${month(start)} – ${end ? month(end) : "present"}`;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Highlights({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Links({ links }: { links: Portfolio["profile"]["links"] }) {
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      {links.map((link) => (
        <a key={link.url} href={link.url} className="underline underline-offset-4">
          {link.label}
        </a>
      ))}
    </div>
  );
}

export function Intro({ profile }: { profile: Portfolio["profile"] }) {
  return (
    <header className="flex flex-col gap-3">
      <h1 className="text-3xl font-bold">{profile.name}</h1>
      <p className="text-xl text-muted-foreground">{profile.headline}</p>
      <p>{profile.summary}</p>
      <p className="text-sm text-muted-foreground">
        {profile.location} · <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </p>
      <Links links={profile.links} />
    </header>
  );
}

export function Experience({ items }: { items: Portfolio["experience"] }) {
  return (
    <Section title="Experience">
      {items.map((item) => (
        <Card key={item.id}>
          <CardHeader>
            <CardTitle>
              {item.role} · {item.organization}
            </CardTitle>
            <CardDescription>{range(item.start, item.end)}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm">{item.summary}</p>
            <Highlights items={item.highlights} />
          </CardContent>
        </Card>
      ))}
    </Section>
  );
}

export function Projects({ items }: { items: Portfolio["projects"] }) {
  return (
    <Section title="Projects">
      {items.map((item) => (
        <Card key={item.slug}>
          <CardHeader>
            <CardTitle>{item.name}</CardTitle>
            <CardDescription>{item.tagline}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm">{item.summary}</p>
            <Highlights items={item.highlights} />
            {item.story && <p className="text-sm text-muted-foreground">{item.story}</p>}
            <Links links={item.links} />
          </CardContent>
        </Card>
      ))}
    </Section>
  );
}

export function Education({ items }: { items: Portfolio["education"] }) {
  return (
    <Section title="Education">
      {items.map((item) => (
        <div key={item.id} className="flex flex-col gap-1 text-sm">
          <p className="font-medium">{item.institution}</p>
          <p>
            {item.degree} · {month(item.end)}
            {item.grade && ` · ${item.grade}`}
          </p>
          {item.thesis && <p className="text-muted-foreground">Thesis: {item.thesis}</p>}
        </div>
      ))}
    </Section>
  );
}

export function Skills({ skills }: { skills: string[] }) {
  return (
    <Section title="Skills">
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <Badge key={skill} variant="secondary">
            {skill}
          </Badge>
        ))}
      </div>
    </Section>
  );
}
