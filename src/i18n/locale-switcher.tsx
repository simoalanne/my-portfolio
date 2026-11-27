import { useNavigate } from "@tanstack/react-router";
import { Globe } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { locale, localeCookie, messages } from "./locale";
import { useLocale, useMessages } from "./use-messages";

export function LocaleSwitcher() {
  const current = useLocale();
  const t = useMessages();
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t.language} />}>
        <Globe />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={current}
          onValueChange={(value) => {
            const next = locale.parse(value);
            document.cookie = `${localeCookie}=${next}; path=/; max-age=31536000; samesite=lax`;
            void navigate({ to: ".", params: (params) => ({ ...params, locale: next }) });
          }}
        >
          {locale.options.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} lang={option}>
              {messages[option].flag} {messages[option].languageName}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
