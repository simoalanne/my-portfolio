import { describe, expect, it } from "bun:test";

import { dateRange, numericMonth, preferredLocale, requestLocale } from "./locale";

describe("preferredLocale", () => {
  it("picks the first supported language by quality", () => {
    expect(preferredLocale("de-DE,fi;q=0.8,en;q=0.5")).toBe("fi");
    expect(preferredLocale("en;q=0.3,fi-FI;q=0.9")).toBe("fi");
    expect(preferredLocale("en-GB,fi")).toBe("en");
  });

  it("falls back to English", () => {
    expect(preferredLocale(undefined)).toBe("en");
    expect(preferredLocale("de,sv")).toBe("en");
    expect(preferredLocale("fi;q=0")).toBe("en");
  });
});

describe("requestLocale", () => {
  it("prefers the chosen language over the browser's", () => {
    expect(requestLocale("a=1; locale=fi", "en")).toBe("fi");
  });

  it("ignores an unsupported cookie value", () => {
    expect(requestLocale("locale=sv", "fi")).toBe("fi");
  });
});

describe("dateRange", () => {
  it("shows an open range as present", () => {
    expect(dateRange("en", "2024-03", null)).toBe("Mar 2024 – Present");
  });

  it("can show months as numbers", () => {
    expect(dateRange("fi", "2024-03", "2025-11", { format: numericMonth })).toBe(
      "03/2024 – 11/2025",
    );
  });

  it("marks an end alone as expected until it has passed", () => {
    expect(dateRange("en", null, "2026-11", { today: "2026-10" })).toBe("Expected Nov 2026");
    expect(dateRange("en", null, "2026-11", { today: "2026-11" })).toBe("Nov 2026");
  });
});
