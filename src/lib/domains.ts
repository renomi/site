export const TAB_KEYS = ["all", "web", "mobile", "tooling"] as const;

export type DomainKey = (typeof TAB_KEYS)[number];

export type ItemDomain = Exclude<DomainKey, "all">;

export const isDomainKey = (value: unknown): value is DomainKey => {
  return typeof value === "string" && (TAB_KEYS as readonly string[]).includes(value);
};

export const isDomainVisible = (domains: readonly ItemDomain[], tab: DomainKey): boolean => {
  return tab === "all" || domains.includes(tab);
};
