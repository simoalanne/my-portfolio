import { chat } from "./chat.ts";
import { content } from "./content.ts";
import { resume } from "./resume.ts";
import { themeRoutes } from "./theme.ts";

export const router = { ...content, chat, resume, theme: themeRoutes };
