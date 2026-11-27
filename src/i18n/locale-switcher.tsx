import { Check, Globe } from "lucide-react";

import { Button } from "@/components/ui/button";

import { locales, messages } from "./locale";
import { useLocale, useMessages } from "./use-messages";

export function LocaleSwitcher({ path = "" }: { path?: string }) {
  const current = useLocale();
  const t = useMessages();
  return (
    <>
      <Button variant="ghost" size="icon" aria-label={t.language} popoverTarget="locale-menu">
        <Globe />
      </Button>
      <nav
        id="locale-menu"
        popover="auto"
        aria-label={t.language}
        className="inset-auto top-14 right-4 m-0 min-w-32 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
      >
        {locales.map((option) => (
          <a
            key={option}
            href={`/${option}${path}`}
            lang={option}
            aria-current={option === current ? "page" : undefined}
            className="flex items-center gap-1.5 rounded-md py-1 pr-2 pl-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground"
          >
            {messages[option].flag} {messages[option].languageName}
            {option === current && <Check className="ml-auto size-4" />}
          </a>
        ))}
      </nav>
    </>
  );
}
