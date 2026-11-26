import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Chat } from "@/chat/chat";
import { Separator } from "@/components/ui/separator";
import { portfolioQuery } from "@/portfolio/query";
import { Education, Experience, Intro, Projects, Skills } from "@/portfolio/sections";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(portfolioQuery);
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <Intro profile={data.profile} />
      <Link to="/resume" className="text-sm underline underline-offset-4">
        Résumé
      </Link>
      <Separator />
      <Chat />
      <Experience items={data.experience} />
      <Projects items={data.projects} />
      <Education items={data.education} />
      <Skills skills={data.profile.skills} />
    </main>
  );
}
