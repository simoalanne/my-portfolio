import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { portfolioQuery } from "@/portfolio/query";
import { Education, Experience, Intro, Projects, Skills } from "@/portfolio/sections";

export const Route = createFileRoute("/resume")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: () => ({ meta: [{ title: "Résumé" }] }),
  component: Resume,
});

function Resume() {
  const { data } = useSuspenseQuery(portfolioQuery);
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 print:max-w-none print:p-0">
      <Button onClick={() => window.print()} className="self-end print:hidden">
        Save as PDF
      </Button>
      <Intro profile={data.profile} />
      <Experience items={data.experience} />
      <Projects items={data.projects} />
      <Education items={data.education} />
      <Skills skills={data.profile.skills} />
    </main>
  );
}
