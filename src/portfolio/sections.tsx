import type { ResumeContent as Portfolio } from "@/api/content";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dateRange } from "@/i18n/locale";
import { useLocale, useMessages } from "@/i18n/use-messages";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Links({ links }: { links: Portfolio["profile"]["links"] }) {
  const locale = useLocale();
  return (
    <div className="flex flex-wrap gap-4 text-sm">
      {links.map((link) => (
        <a key={link.url} href={link.url} className="underline underline-offset-4">
          {link.label[locale]}
        </a>
      ))}
    </div>
  );
}

export function Intro({ profile }: { profile: Portfolio["profile"] }) {
  const locale = useLocale();
  return (
    <header className="flex flex-col gap-3">
      <h1 className="text-3xl font-bold">{profile.name}</h1>
      <p className="text-xl text-muted-foreground">{profile.headline[locale]}</p>
      <p>{profile.summary[locale]}</p>
      <p className="text-sm text-muted-foreground">
        {profile.location && `${profile.location[locale]} · `}
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </p>
      <Links links={profile.links} />
    </header>
  );
}

export function Experience({ items }: { items: Portfolio["experience"] }) {
  const locale = useLocale();
  const t = useMessages();
  return (
    <Section title={t.experience}>
      {items.map((item) => (
        <Card key={item.organization}>
          <CardHeader>
            <CardTitle>{item.organization}</CardTitle>
            {item.location && <CardDescription>{item.location[locale]}</CardDescription>}
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {item.roles.map((role) => (
              <div key={role.start} className="flex flex-col gap-2">
                <p className="text-sm font-medium">
                  {role.title[locale]} · {dateRange(locale, role.start, role.end)}
                </p>
                <Bullets items={role.bullets[locale]} />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </Section>
  );
}

export function Projects({ items }: { items: Portfolio["projects"] }) {
  const locale = useLocale();
  const t = useMessages();
  return (
    <Section title={t.projects}>
      {items.map((item) => (
        <Card key={item.slug}>
          <CardHeader>
            <CardTitle>{item.name}</CardTitle>
            <CardDescription>{item.tagline[locale]}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Bullets items={item.bullets[locale]} />
            {item.story && <p className="text-sm text-muted-foreground">{item.story[locale]}</p>}
            <Links links={item.links} />
          </CardContent>
        </Card>
      ))}
    </Section>
  );
}

export function Education({ items }: { items: Portfolio["education"] }) {
  const locale = useLocale();
  const t = useMessages();
  return (
    <Section title={t.education}>
      {items.map((item) => (
        <div key={item.degree[locale]} className="flex flex-col gap-1 text-sm">
          <p className="font-medium">{item.institution[locale]}</p>
          <p>
            {item.degree[locale]} · {dateRange(locale, item.start, item.end)}
          </p>
          {item.details[locale].map((detail) => (
            <p key={detail} className="text-muted-foreground">
              {detail}
            </p>
          ))}
          {item.thesis && (
            <p className="text-muted-foreground">
              {t.thesis}:{" "}
              {item.thesis.url ? (
                <a href={item.thesis.url} className="underline underline-offset-4">
                  {item.thesis.title[locale]}
                </a>
              ) : (
                item.thesis.title[locale]
              )}
            </p>
          )}
        </div>
      ))}
    </Section>
  );
}

export function Skills({ groups }: { groups: Portfolio["skills"] }) {
  const locale = useLocale();
  const t = useMessages();
  return (
    <Section title={t.skills}>
      {groups.map((group) => (
        <div key={group.label[locale]} className="flex flex-col gap-2">
          <p className="text-sm font-medium">{group.label[locale]}</p>
          <div className="flex flex-wrap gap-2">
            {group.items[locale].map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      ))}
    </Section>
  );
}
