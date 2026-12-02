import type { APIRoute } from "astro";

import { buildFullProfileMarkdown } from "@/lib/llms";

export const GET: APIRoute = async () => {
  const markdown = await buildFullProfileMarkdown();
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
