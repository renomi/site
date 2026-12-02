import { getCollection } from "astro:content";

import profile from "@/data/profile.json";
import * as m from "@/paraglide/messages.js";

/**
 * Builds the plain Markdown version of the resume from validated Astro Content Layer entries.
 */
export const buildFullProfileMarkdown = async (): Promise<string> => {
  const experiences = (await getCollection("experience")).sort(
    (a, b) => a.data.order - b.data.order,
  );
  const stackCategories = (await getCollection("stack")).sort(
    (a, b) => a.data.order - b.data.order,
  );

  const lines: string[] = [
    `# ${profile.name} — ${m.hero_role({}, { locale: "en" })}`,
    "",
    `> ${m.hero_location({}, { locale: "en" })} · ${profile.siteUrl}`,
    "",
    `${m.hero_tagline_prefix({}, { locale: "en" })} ${m.hero_tagline_emphasis({}, { locale: "en" })}.`,
    "",
    m.hero_summary({}, { locale: "en" }),
    "",
    m.hero_personal_note({}, { locale: "en" }),
    "",
    "## Contact & Links",
    "",
    `- Website: ${profile.siteUrl}`,
    `- Bahasa Indonesia: ${new URL("/id/", profile.siteUrl).toString()}`,
    `- CV (PDF): ${new URL(profile.cvPath, profile.siteUrl).toString()}`,
    `- Email: ${profile.email}`,
    `- GitHub: ${profile.github}`,
    `- LinkedIn: ${profile.linkedin}`,
    `- X: ${profile.x}`,
    "",
    "## Experience",
    "",
  ];

  for (const { data: exp } of experiences) {
    lines.push(`### ${exp.company} — ${exp.role}`);
    lines.push("");
    lines.push(
      `- Organization: ${exp.legalName}`,
      `- Period: ${exp.period.en}`,
      `- Location: ${exp.location.en}`,
      `- Focus: ${exp.domains.join(", ")}`,
      `- Tech: ${exp.tech.join(", ")}`,
      "",
      exp.summary.en,
      "",
      ...exp.highlights.en.map((item) => `- ${item}`),
      "",
    );
  }

  lines.push("## Tech Stack", "");

  for (const { data: cat } of stackCategories) {
    lines.push(`### ${cat.category.en}`);
    lines.push("");
    lines.push(cat.description.en);
    lines.push("");
    lines.push(`- Technologies: ${cat.items.map((item) => item.name).join(", ")}`);
    lines.push("");
  }

  return lines.join("\n");
};
