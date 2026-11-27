import { MessageCircle } from "lucide-react";
import { lazy, Suspense, useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { useMessages } from "@/i18n/use-messages";

// The chat and its markdown renderer load on first open, not with the page.
const Chat = lazy(() => import("./chat").then((module) => ({ default: module.Chat })));

export function ChatLauncher() {
  const t = useMessages();
  const [opened, setOpened] = useState(false);
  return (
    <Popover onOpenChange={(open) => open && setOpened(true)}>
      <PopoverTrigger
        render={
          <Button
            size="icon-lg"
            aria-label={t.chatTitle}
            className="fixed right-4 bottom-4 rounded-full shadow-md"
          />
        }
      >
        <MessageCircle />
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-80 gap-0 p-0 sm:w-96">
        <PopoverTitle className="border-b p-3">{t.chatTitle}</PopoverTitle>
        <Suspense>{opened && <Chat />}</Suspense>
      </PopoverContent>
    </Popover>
  );
}
