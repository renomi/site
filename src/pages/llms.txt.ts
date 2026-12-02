import type { APIRoute } from "astro";

import profile from "@/data/profile.json";
import * as m from "@/paraglide/messages.js";

export const GET: APIRoute = () => {
  const url = (path: string) => new URL(path, profile.siteUrl).toString();
  const role = m.hero_role({}, { locale: "en" });
  const location = m.hero_location({}, { locale: "en" });
  const summary = m.hero_summary({}, { locale: "en" });

  const body = [
    `# ${profile.name}`,
    "",
    `> ${role} based in ${location}. ${m.hero_tagline_prefix({}, { locale: "en" })} ${m.hero_tagline_emphasis({}, { locale: "en" })}.`,
    "",
    summary,
    "",
    "## Pages",
    "",
    `- [English Resume](${url("/")}): Primary interactive resume, career timeline, and filterable tech stack.`,
    `- [Bahasa Indonesia Resume](${url("/id/")}): Localized Bahasa Indonesia version of the resume.`,
    "",
    "## Resources",
    "",
    `- [Full Resume (Markdown)](${url("/llms-full.txt")}): Complete plain-text career history, highlights, and technical stack.`,
    `- [Agent Skill Profile (Markdown)](${url("/skills/profile.md")}): Agent-ready Markdown skill document with career history and stack.`,
    `- [Curriculum Vitae (PDF)](${url(profile.cvPath)}): Printable PDF resume of ${profile.name}.`,
    `- [Agentic Resource Discovery](${url("/.well-known/ard.json")}): Machine-readable ARD manifest for this site.`,
    "",
    "## Optional",
    "",
    `- [GitHub](${profile.github}): Open-source work and profile (@renomi).`,
    `- [LinkedIn](${profile.linkedin}): Professional profile.`,
    `- [X](${profile.x}): Updates and notes (@dhanarenomi).`,
    `- [Email](mailto:${profile.email}): Direct work contact.`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
