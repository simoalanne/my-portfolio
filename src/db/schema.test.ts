import { expect, it } from "bun:test";

import { yearMonth } from "./schema";

it("accepts only real YYYY-MM months", () => {
  expect(yearMonth.safeParse("2024-03").success).toBe(true);
  for (const value of ["2024-13", "2024-00", "2024-3", "2024-03-01", "24-03"]) {
    expect(yearMonth.safeParse(value).success).toBe(false);
  }
});
