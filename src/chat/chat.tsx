import { Chat as ChatState, useChat } from "@ai-sdk/react";
import { useState } from "react";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ai-elements/reasoning";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useMessages } from "@/i18n/use-messages";

// Module scope so the conversation survives closing and reopening the panel.
const conversation = new ChatState({});

export function Chat() {
  const t = useMessages();
  const { messages, sendMessage, status, error } = useChat({ chat: conversation });
  const [input, setInput] = useState("");
  const busy = status === "submitted" || status === "streaming";

  const send = () => {
    if (!input.trim() || busy) return;
    void sendMessage({ text: input.trim() });
    setInput("");
  };

  return (
    <div className="flex h-112 flex-col">
      <Conversation>
        <ConversationContent className="gap-4">
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent>
                {message.parts.map((part, i) => {
                  if (part.type === "reasoning") {
                    return (
                      <Reasoning key={i} isStreaming={part.state === "streaming"}>
                        <ReasoningTrigger
                          getThinkingMessage={(streaming) =>
                            streaming ? <Shimmer>{t.thinking}</Shimmer> : <p>{t.reasoning}</p>
                          }
                        />
                        <ReasoningContent>{part.text}</ReasoningContent>
                      </Reasoning>
                    );
                  }
                  if (part.type === "text") {
                    return <MessageResponse key={i}>{part.text}</MessageResponse>;
                  }
                  return null;
                })}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && <Shimmer className="text-sm">{t.thinking}</Shimmer>}
          {error && <p className="text-sm text-destructive">{t.chatUnavailable}</p>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <form
        className="flex items-end gap-2 border-t p-2"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send();
            }
          }}
          aria-label={t.chatTitle}
          maxLength={2000}
          className="min-h-10 resize-none"
        />
        <Button type="submit" disabled={busy || !input.trim()}>
          {t.send}
        </Button>
      </form>
    </div>
  );
}
