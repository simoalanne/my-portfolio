import { useState } from "react";

import { client } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useMessages } from "@/i18n/use-messages";

type Message = { role: "user" | "assistant"; content: string };

export function Chat() {
  const t = useMessages();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const send = async () => {
    const history: Message[] = [...messages, { role: "user", content: input.trim() }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setPending(true);
    setFailed(false);
    try {
      const { body } = await client.chat({ body: { messages: history } });
      let answer = "";
      for await (const event of body) {
        answer += event.data.text;
        setMessages([...history, { role: "assistant", content: answer }]);
      }
    } catch {
      setMessages(history);
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.chatTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {messages.map((message, i) => (
          <p
            key={i}
            className={
              message.role === "user" ? "text-sm font-medium" : "text-sm whitespace-pre-wrap"
            }
          >
            {message.content}
          </p>
        ))}
        {failed && <p className="text-sm text-destructive">{t.chatUnavailable}</p>}
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
        >
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={2000}
          />
          <Button type="submit" disabled={pending || !input.trim()} className="self-end">
            {t.send}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
