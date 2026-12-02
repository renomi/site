import type { Locale } from "@/i18n/utils";
import { cn } from "@/lib/cn";
import { type DomainKey, isDomainVisible, type ItemDomain } from "@/lib/domains";
import { stack_subtitle_all, stack_subtitle_filtered } from "@/paraglide/messages.js";

type StackItem = {
  name: string;
  domains: ItemDomain[];
};

export type StackCategory = {
  id: string;
  category: string;
  description: string;
  items: StackItem[];
};

type TechStackLabels = {
  kickerNumber: string;
  kicker: string;
  heading: string;
  resetFilter: string;
  tabs: Record<DomainKey, string>;
};

type TechStackSectionProps = {
  locale: Locale;
  stackCategories: StackCategory[];
  activeTab: DomainKey;
  onResetFilter: () => void;
  revealedIds: ReadonlySet<string>;
  onClearRevealed: (key: string) => void;
  labels: TechStackLabels;
};

export const TechStackSection = ({
  locale,
  stackCategories,
  activeTab,
  onResetFilter,
  revealedIds,
  onClearRevealed,
  labels,
}: TechStackSectionProps) => {
  const totalTools = stackCategories.reduce((sum, cat) => sum + cat.items.length, 0);
  const visibleToolsCount = stackCategories.reduce(
    (sum, cat) => sum + cat.items.filter((item) => isDomainVisible(item.domains, activeTab)).length,
    0,
  );

  const stackSubtitleText =
    activeTab === "all"
      ? stack_subtitle_all({ count: totalTools }, { locale })
      : stack_subtitle_filtered(
          {
            count: visibleToolsCount,
            total: totalTools,
            filter: labels.tabs[activeTab],
          },
          { locale },
        );

  return (
    <section
      id="stack"
      tabIndex={-1}
      className="scroll-mt-24 border-t border-line py-16 focus:outline-none sm:py-20"
    >
      <div className="mb-8 flex flex-col gap-2 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-kicker">
            <span className="text-accent">{labels.kickerNumber}</span> · {labels.kicker}
          </p>
          <h2 className="heading-section mt-2 text-2xl font-semibold text-ink sm:text-[1.75rem]">
            {labels.heading}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <p className="tabular-nums font-mono text-[11.5px] text-subtle">{stackSubtitleText}</p>
          {activeTab !== "all" && (
            <button
              type="button"
              onClick={onResetFilter}
              className="reset-filter-btn pressable ui-control rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-ink hover:border-line-strong hover:bg-surface-elevated"
            >
              {labels.resetFilter}
            </button>
          )}
        </div>
      </div>

      <div className="divide-y divide-line border-t border-line">
        {stackCategories.map((cat) => {
          const rowVisibleCount = cat.items.filter((item) =>
            isDomainVisible(item.domains, activeTab),
          ).length;
          const rowVisible = rowVisibleCount > 0;
          const revealKey = `stack:${cat.id}`;
          const isRevealed = revealedIds.has(revealKey);

          return (
            <div
              key={cat.id}
              hidden={!rowVisible}
              onAnimationEnd={() => onClearRevealed(revealKey)}
              className={cn(
                "grid grid-cols-1 gap-3.5 py-5 sm:py-6 md:grid-cols-[220px_1fr] md:gap-8",
                isRevealed && "filter-reveal",
              )}
            >
              <div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-[14px] font-semibold tracking-[-0.015em] text-ink">
                    {cat.category}
                  </h3>
                  <span className="tabular-nums font-mono text-[11px] text-subtle">
                    {String(rowVisibleCount).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-1 text-pretty text-xs leading-relaxed text-subtle">
                  {cat.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {cat.items.map((item) => {
                  const itemVisible = isDomainVisible(item.domains, activeTab);
                  return (
                    <span
                      key={item.name}
                      hidden={!itemVisible}
                      className="inline-flex items-center rounded-lg border border-line bg-surface px-2.5 py-1 text-[13px] leading-[1.35] font-medium tracking-[-0.01em] text-ink/90"
                    >
                      {item.name}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
