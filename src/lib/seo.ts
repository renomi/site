import profile from "@/data/profile.json";
import { getLocalizedAbsoluteUrl, type Locale } from "@/i18n/utils";
import * as m from "@/paraglide/messages.js";

export type SeoProps = {
  title?: string;
  description?: string;
  pathname?: string;
  type?: "website" | "article";
  locale?: Locale;
  noindex?: boolean;
};

export const buildSeo = ({
  title,
  description,
  pathname = "/",
  type = "website",
  locale = "en",
  noindex = false,
}: SeoProps) => {
  const heroSummary = m.hero_summary({}, { locale });
  const resolvedDescription = description ?? heroSummary;
  const fullTitle = title ? `${title} — ${profile.name}` : `${profile.name} — ${profile.role}`;
  const canonicalUrl = noindex ? undefined : getLocalizedAbsoluteUrl(locale, pathname);
  const ogImageUrl = new URL("/images/og-image.png", profile.siteUrl).toString();
  const ogImageAlt = `${profile.name} — ${profile.role}`;
  const alternates = noindex
    ? undefined
    : {
        en: getLocalizedAbsoluteUrl("en", pathname),
        id: getLocalizedAbsoluteUrl("id", pathname),
      };

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    description: heroSummary,
    url: getLocalizedAbsoluteUrl(locale),
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jakarta",
      addressCountry: "ID",
    },
    sameAs: [profile.linkedin, profile.github, profile.x],
    knowsAbout: [
      "TypeScript",
      "React",
      "Next.js",
      "React Native",
      "Full-Stack Development",
      "Web Performance",
      "AI-Assisted Engineering",
    ],
  };

  return {
    fullTitle,
    description: resolvedDescription,
    canonicalUrl,
    ogImageUrl,
    ogImageAlt,
    alternates,
    ogLocale: locale === "id" ? "id_ID" : "en_US",
    type,
    noindex,
    personSchemaJson: JSON.stringify(personSchema),
  };
};
