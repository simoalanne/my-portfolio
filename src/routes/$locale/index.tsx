import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Chat } from "@/chat/chat";
import { Separator } from "@/components/ui/separator";
import { useLocale, useMessages } from "@/i18n/use-messages";
import { portfolioQuery } from "@/portfolio/query";
import { Education, Experience, Intro, Projects, Skills } from "@/portfolio/sections";

export const Route = createFileRoute("/$locale/")({
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(portfolioQuery);
  const locale = useLocale();
  const t = useMessages();
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <Intro profile={data.profile} />
      <a
        href={`/api/resume.pdf?locale=${locale}`}
        download
        className="text-sm underline underline-offset-4"
      >
        {t.downloadResume}
      </a>
      <Separator />
      <Chat />
      <Experience items={data.experience} />
      <Projects items={data.projects} />
      <Education items={data.education} />
      <Skills groups={data.skills} />
    </main>
  );
}
