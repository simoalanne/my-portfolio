import * as z from "zod";

import type { theme } from "../db/schema.ts";

const tokens = z.enum([
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
]);

const color = z
  .object({
    l: z.number().min(0).max(1),
    c: z.number().min(0).max(0.4),
    h: z.number().min(0).max(360),
    alpha: z.number().min(0).max(1).optional(),
  })
  .describe("An oklch color");

export const themeVars = z.partialRecord(tokens, color);

export type ThemeVars = z.infer<typeof themeVars>;
type Color = z.infer<typeof color>;

type Theme = Pick<typeof theme.$inferSelect, "light" | "dark" | "radius">;

// Values are interpolated only through Number(), so even a row written around
// the API can't break out of the declaration it sits in.
const oklch = ({ l, c, h, alpha }: Color) =>
  `oklch(${Number(l)} ${Number(c)} ${Number(h)}${alpha == null ? "" : ` / ${Number(alpha)}`})`;

const declarations = (vars: ThemeVars) =>
  tokens.options.flatMap((token) => {
    const value = vars[token];
    return value ? [`--${token}:${oklch(value)};`] : [];
  });

// Each mode overrides only its own variables; anything unset falls back to styles.css.
// Dark mode is screen-only (see styles.css), so print always gets the light values.
export function themeCss({ light, dark, radius }: Theme) {
  const lightCss = declarations(light).join("");
  return [
    radius == null ? "" : `:root{--radius:${Number(radius)}rem;}`,
    `:root:not(.dark){${lightCss}}`,
    `@media print{:root{${lightCss}}}`,
    `@media screen{:root.dark{${declarations(dark).join("")}}}`,
  ].join("");
}
