import { isLocale } from "@/i18n/locale";
import { toggleMode } from "@/theme/toggle";

document.querySelector("[data-mode-toggle]")?.addEventListener("click", toggleMode);

const chat = document.querySelector<HTMLElement>("[data-chat]");
const loadChat = () => import("@/chat/mount");
const locale = document.documentElement.lang;
if (chat?.parentElement && isLocale(locale)) {
  const container = chat.parentElement;
  chat.addEventListener("pointerenter", () => void loadChat(), { once: true });
  chat.addEventListener("focus", () => void loadChat(), { once: true });
  chat.addEventListener(
    "click",
    () => void loadChat().then(({ mountChat }) => mountChat(container, locale)),
    { once: true },
  );
}
