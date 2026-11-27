import { chat } from "./chat.ts";
import { content } from "./content.ts";
import { themeRoutes } from "./theme.ts";

export const router = { ...content, chat, theme: themeRoutes };
