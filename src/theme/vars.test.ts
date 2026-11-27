import { describe, expect, it } from "bun:test";

import { themeCss, type ThemeVars } from "./vars";

describe("themeCss", () => {
  it("renders oklch overrides", () => {
    const css = themeCss({
      light: { primary: { l: 0.5, c: 0.1, h: 200, alpha: 0.5 } },
      dark: {},
      radius: 1,
    });
    expect(css).toContain("--primary:oklch(0.5 0.1 200 / 0.5);");
    expect(css).toContain("--radius:1rem;");
  });

  it("can't be escaped by values that bypassed validation", () => {
    const evil = "1)}</style><script>alert(1)</script>";
    const light = {
      primary: { l: evil, c: evil, h: evil, alpha: evil },
      "</style>": { l: 1, c: 0, h: 0 },
    } as unknown as ThemeVars;
    const css = themeCss({ light, dark: light, radius: evil as unknown as number });
    expect(css).not.toContain("<");
    expect(css).not.toContain("alert");
  });
});
