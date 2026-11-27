import { MessageCircle } from "lucide-react";
import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { useMessages } from "@/i18n/use-messages";

export function ChatButton(props: ComponentProps<typeof Button>) {
  const t = useMessages();
  return (
    <Button
      size="icon-lg"
      aria-label={t.chatTitle}
      className="fixed right-4 bottom-4 rounded-full shadow-md"
      {...props}
    >
      <MessageCircle />
    </Button>
  );
}
