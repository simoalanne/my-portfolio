import { expect, it } from "bun:test";

import * as z from "zod";

import { anyLanguageText, localized } from "./schema";

const schema = anyLanguageText(
  z.object({
    title: localized(z.string().min(1)),
    items: z.array(z.object({ bullets: localized(z.array(z.string())) })).min(1),
    note: localized(z.string()).nullish(),
  }),
);

it("copies the given language to the missing ones", () => {
  expect(
    schema.parse({ title: { fi: "Kehittäjä" }, items: [{ bullets: { en: ["a"] } }], note: null }),
  ).toEqual({
    title: { en: "Kehittäjä", fi: "Kehittäjä" },
    items: [{ bullets: { en: ["a"], fi: ["a"] } }],
    note: null,
  });
});

it("keeps every language given and the original checks", () => {
  expect(
    schema.parse({ title: { en: "Dev", fi: "Kehittäjä" }, items: [{ bullets: { fi: [] } }] }).title,
  ).toEqual({ en: "Dev", fi: "Kehittäjä" });
  expect(schema.safeParse({ title: {}, items: [{ bullets: { en: [] } }] }).success).toBe(false);
  expect(schema.safeParse({ title: { en: "" }, items: [{ bullets: { en: [] } }] }).success).toBe(
    false,
  );
  expect(schema.safeParse({ title: { en: "Dev" }, items: [] }).success).toBe(false);
});
