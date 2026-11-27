import * as z from "zod";

import { locales, type Locale } from "./locale.ts";

export const locale = z.enum(locales);

export const localized = <T extends z.ZodType>(value: T) =>
  z.object(Object.fromEntries(locales.map((l) => [l, value])) as Record<Locale, T>);

const isLocalized = (schema: z.ZodObject) => {
  const keys = Object.keys(schema.shape);
  return keys.length === locales.length && locales.every((l) => keys.includes(l));
};

const anyLanguage = (value: z.ZodType) =>
  z
    .object(Object.fromEntries(locales.map((l) => [l, value.optional()])))
    .refine((text) => locales.some((l) => text[l] !== undefined), "Expected at least one language")
    .transform((text) => {
      const given = locales.map((l) => text[l]).find((v) => v !== undefined);
      return Object.fromEntries(locales.map((l) => [l, text[l] ?? given]));
    })
    .describe("Any one language is enough; the others copy it");

function loosened(schema: z.ZodType): z.ZodType {
  if (schema instanceof z.ZodObject) {
    if (isLocalized(schema)) return anyLanguage(schema.shape[locales[0] as Locale]);
    const shape = Object.fromEntries(
      Object.entries(schema.shape).map(([key, value]) => [key, anyLanguageText(value)]),
    );
    return schema.clone({ ...schema.def, shape });
  }
  if (schema instanceof z.ZodArray) {
    return schema.clone({ ...schema.def, element: anyLanguageText(schema.element as z.ZodType) });
  }
  if (schema instanceof z.ZodOptional) {
    return anyLanguageText(schema.unwrap() as z.ZodType).optional();
  }
  if (schema instanceof z.ZodNullable) {
    return anyLanguageText(schema.unwrap() as z.ZodType).nullable();
  }
  return schema;
}

export function anyLanguageText<T extends z.ZodType>(schema: T): z.ZodType<z.output<T>> {
  const result = loosened(schema);
  const meta = z.globalRegistry.get(schema);
  if (meta && !z.globalRegistry.has(result)) z.globalRegistry.add(result, meta);
  return result as z.ZodType<z.output<T>>;
}
