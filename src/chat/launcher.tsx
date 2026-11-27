import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { useMessages } from "@/i18n/use-messages";

import { ChatButton } from "./button";
import { Chat } from "./chat";

export function ChatLauncher() {
  const t = useMessages();
  return (
    <Popover defaultOpen>
      <PopoverTrigger render={<ChatButton />} />
      <PopoverContent side="top" align="end" className="w-80 gap-0 p-0 sm:w-96">
        <PopoverTitle className="border-b p-3">{t.chatTitle}</PopoverTitle>
        <Chat />
      </PopoverContent>
    </Popover>
  );
}
