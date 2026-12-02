import type { APIRoute } from "astro";

import { buildFullProfileMarkdown } from "@/lib/llms";

export const GET: APIRoute = async () => {
  const frontmatter = [
    "---",
    "name: ahmad-dhana-renomi-profile",
    "description: Career timeline, technical stack, and contact details for Ahmad Dhana Renomi (Software Engineer in Jakarta, Indonesia).",
    "---",
    "",
  ].join("\n");

  const body = await buildFullProfileMarkdown();
  return new Response(`${frontmatter}\n${body}`, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
