import { file } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

const domainEnum = z.enum(["web", "mobile", "tooling"]);

const localizedString = z.object({
  en: z.string(),
  id: z.string(),
});

const localizedStringArray = z.object({
  en: z.array(z.string()),
  id: z.array(z.string()),
});

const experience = defineCollection({
  loader: file("src/data/experience.json"),
  schema: z.object({
    id: z.string(),
    company: z.string(),
    monogram: z.string().min(1).max(3),
    legalName: z.string(),
    role: z.string(),
    period: localizedString,
    location: localizedString,
    current: z.boolean().default(false),
    order: z.number(),
    domains: z.array(domainEnum),
    tech: z.array(z.string()),
    summary: localizedString,
    highlights: localizedStringArray,
  }),
});

const stack = defineCollection({
  loader: file("src/data/stack.json"),
  schema: z.object({
    id: z.string(),
    category: localizedString,
    description: localizedString,
    order: z.number(),
    items: z.array(
      z.object({
        name: z.string(),
        domains: z.array(domainEnum),
      }),
    ),
  }),
});

export const collections = { experience, stack };
