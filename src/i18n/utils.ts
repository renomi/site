import { getAbsoluteLocaleUrl, getRelativeLocaleUrl } from "astro:i18n";

import { baseLocale, isLocale, type Locale } from "@/paraglide/runtime.js";

export type { Locale };

export const resolveLocale = (value: string | undefined): Locale => {
  return value && isLocale(value) ? value : baseLocale;
};

const stripLocalePrefix = (pathname: string): string => {
  const clean = pathname.trim().replace(/^\/+/, "");
  const [first, ...rest] = clean.split("/");
  if (first && isLocale(first)) {
    return rest.join("/");
  }
  return clean;
};

export const getLocalizedPath = (locale: Locale, path = ""): string => {
  return getRelativeLocaleUrl(locale, stripLocalePrefix(path));
};

export const getLocalizedAbsoluteUrl = (locale: Locale, path = ""): string => {
  return getAbsoluteLocaleUrl(locale, stripLocalePrefix(path));
};

export const getAlternateLocalePath = (currentPathname: string, targetLocale: Locale): string => {
  return getRelativeLocaleUrl(targetLocale, stripLocalePrefix(currentPathname));
};
