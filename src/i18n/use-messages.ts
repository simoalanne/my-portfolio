import { useParams } from "@tanstack/react-router";

import { messages } from "./locale";

export function useLocale() {
  return useParams({ from: "/$locale" }).locale;
}

export function useMessages() {
  return messages[useLocale()];
}
