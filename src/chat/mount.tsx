import { createRoot } from "react-dom/client";

import type { Locale } from "@/i18n/locale";
import { LocaleContext } from "@/i18n/use-messages";

import { ChatLauncher } from "./launcher";

export function mountChat(container: HTMLElement, locale: Locale) {
  createRoot(container).render(
    <LocaleContext value={locale}>
      <ChatLauncher />
    </LocaleContext>,
  );
}
