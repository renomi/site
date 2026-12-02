# Ahmad Dhana Renomi

Personal site of Ahmad Dhana Renomi (currently featuring my engineering resume and career timeline), live at [dhanarenomi.pages.dev](https://dhanarenomi.pages.dev)

## Stack

- **Core**: [Astro 7](https://astro.build) (static output) + [Tailwind CSS v4](https://tailwindcss.com)
- **Interactive islands**: React 19 with Oxc React Compiler (`compiler: true`), hydrated strictly on visibility (`ExperienceStackExplorer` via `client:visible`, with zero React downloaded on initial load)
- **UI & styling**: [Base UI](https://base-ui.com) (`@base-ui/react`), `cn` (`clsx` + `tailwind-merge`), [Phosphor Icons](https://phosphoricons.com), and self-hosted variable fonts (`Plus Jakarta Sans`, `Geist Mono`) via Astro's Fonts API
- **Localization**: [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) (`messages/{en,id}.json` compiled locally via `@inlang/plugin-message-format`, zero CDN fetches at build time) paired with Astro's built-in `astro:i18n` routing and `@astrojs/sitemap`
- **Data**: JSON files in `src/data/`, with `experience.json` and `stack.json` validated at build time through Astro Content Layer + Zod
- **Security & Agentic Discovery**: Astro 7 build-time CSP + Cloudflare Pages `_headers`, spec-compliant `/llms.txt` & `/llms-full.txt`, ARD manifest at `/.well-known/ard.json`, and progressive WebMCP tool registration
- **Tooling**: `oxlint`, `oxfmt` (plus Astro frontmatter import sorting), and `astro check`

## Project Structure

```text
.
├── .githooks/                      # Git pre-commit hook (oxlint --deny-warnings + format:check)
├── messages/                       # Paraglide UI translation catalogs (en.json, id.json)
├── project.inlang/                 # Inlang/Paraglide project settings
├── public/                         # Static files served as-is
│   ├── .well-known/                # ARD manifest (ard.json) for agentic discovery
│   ├── files/                      # Downloadable documents (ahmad-dhana-renomi-cv.pdf)
│   ├── images/                     # Static public images (og-image.png)
│   ├── _headers                    # Cloudflare Pages security & cache headers
│   ├── favicon.svg
│   └── robots.txt
├── scripts/
│   └── format-astro-frontmatter.ts # Sorts & formats .astro frontmatter via oxfmt
└── src/
    ├── assets/
    │   └── images/                 # Optimized build-time images (avatar.webp)
    ├── components/
    │   ├── home/                   # home-page.astro, hero-section.astro, experience-stack-explorer.tsx, domain-filter-tabs.tsx, experience-timeline.tsx, tech-stack-section.tsx
    │   └── layout/                 # Shared chrome (site-header.astro, site-footer.astro, theme-toggle.astro)
    ├── data/                       # Pure JSON data (profile.json, experience.json, stack.json)
    ├── i18n/                       # Locale resolution & astro:i18n URL helpers
    ├── layouts/                    # base-layout.astro (SEO, fonts, CSP, theme & scroll init)
    ├── lib/                        # Shared utilities (cn, domains, llms, seo, theme, webmcp)
    ├── pages/                      # Routes (/, /id/, /404, /llms.txt, /llms-full.txt, /skills/profile.md)
    ├── styles/                     # global.css (tokens & surfaces) and motion.css (animations)
    └── content.config.ts           # Content Layer collections & Zod schemas
```

_(Generated `src/paraglide/` and `.astro/` directories are gitignored and rebuilt automatically.)_

## Commands

```bash
bun install
bun dev               # Local dev server
bun run i18n:compile  # Compile Paraglide messages into src/paraglide
bun run check         # i18n:compile + astro sync + astro check
bun run lint          # Oxlint
bun run format        # Oxfmt + Astro frontmatter formatter
bun run verify        # Full check + lint + format:check + production build
```
