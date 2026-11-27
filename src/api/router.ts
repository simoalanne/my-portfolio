import { chat } from "./chat.ts";
import { content } from "./content.ts";
import { resume, resumeVariants, tailoredResume } from "./resume.ts";
import { themeRoutes } from "./theme.ts";

export const router = {
  ...content,
  chat,
  resume,
  resumeVariants,
  tailoredResume,
  theme: themeRoutes,
};
