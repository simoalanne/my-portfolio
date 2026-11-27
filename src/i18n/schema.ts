import * as z from "zod";

import { locales, type Locale } from "./locale.ts";

export const locale = z.enum(locales);

export const localized = <T extends z.ZodType>(value: T) =>
  z.object(Object.fromEntries(locales.map((l) => [l, value])) as Record<Locale, T>);
