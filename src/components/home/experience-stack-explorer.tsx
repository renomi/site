import { useEffect, useEffectEvent, useState } from "react";

import type { Locale } from "@/i18n/utils";
import { type DomainKey, isDomainKey, isDomainVisible, TAB_KEYS } from "@/lib/domains";
import { registerWebMcpTools } from "@/lib/webmcp";

import { DomainFilterTabs } from "./domain-filter-tabs";
import { type ExperienceItem, ExperienceTimeline } from "./experience-timeline";
import { type StackCategory, TechStackSection } from "./tech-stack-section";

type ExperienceStackLabels = {
  kickerNumber: string;
  kicker: string;
  heading: string;
  currentBadge: string;
  tablistAria: string;
  tabs: Record<DomainKey, string>;
  stackKickerNumber: string;
  stackKicker: string;
  stackHeading: string;
  resetFilter: string;
};

type ExperienceStackExplorerProps = {
  locale: Locale;
  experiences: ExperienceItem[];
  stackCategories: StackCategory[];
  labels: ExperienceStackLabels;
};

export const ExperienceStackExplorer = ({
  locale,
  experiences,
  stackCategories,
  labels,
}: ExperienceStackExplorerProps) => {
  const [activeTab, setActiveTab] = useState<DomainKey>("all");
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());

  const selectTab = (nextTab: DomainKey) => {
    if (nextTab === activeTab) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setRevealedIds(new Set());
      setActiveTab(nextTab);
      return;
    }

    const nextRevealed = new Set<string>();
    for (const exp of experiences) {
      if (!isDomainVisible(exp.domains, activeTab) && isDomainVisible(exp.domains, nextTab)) {
        nextRevealed.add(`exp:${exp.id}`);
      }
    }
    for (const cat of stackCategories) {
      const wasVisible = cat.items.some((item) => isDomainVisible(item.domains, activeTab));
      const nowVisible = cat.items.some((item) => isDomainVisible(item.domains, nextTab));
      if (!wasVisible && nowVisible) {
        nextRevealed.add(`stack:${cat.id}`);
      }
    }

    setRevealedIds(nextRevealed);
    setActiveTab(nextTab);
  };

  const clearRevealed = (key: string) => {
    setRevealedIds((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  const buildSnapshot = (domain: DomainKey) => {
    const visibleExperiences = experiences
      .filter((exp) => isDomainVisible(exp.domains, domain))
      .map((exp) => ({
        company: exp.company,
        role: exp.role,
        period: exp.period,
        location: exp.location,
        domains: exp.domains,
        tech: exp.tech,
        summary: exp.summary,
        highlights: exp.highlights,
      }));

    const visibleStack = stackCategories
      .map((cat) => ({
        category: cat.category,
        items: cat.items
          .filter((item) => isDomainVisible(item.domains, domain))
          .map((item) => item.name),
      }))
      .filter((cat) => cat.items.length > 0);

    return {
      locale,
      domain,
      experienceCount: visibleExperiences.length,
      technologyCount: visibleStack.reduce((sum, cat) => sum + cat.items.length, 0),
      experiences: visibleExperiences,
      stack: visibleStack,
    };
  };

  const handleFilterTool = useEffectEvent((domain: unknown) => {
    const nextDomain: DomainKey = isDomainKey(domain) ? domain : "all";
    selectTab(nextDomain);
    const snapshot = buildSnapshot(nextDomain);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({
            activeDomain: snapshot.domain,
            experienceCount: snapshot.experienceCount,
            technologyCount: snapshot.technologyCount,
            companies: snapshot.experiences.map((exp) => exp.company),
            technologies: snapshot.stack.flatMap((cat) => cat.items),
          }),
        },
      ],
    };
  });

  const handleSummaryTool = useEffectEvent((domain: unknown) => {
    const targetDomain: DomainKey = isDomainKey(domain) ? domain : "all";
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(buildSnapshot(targetDomain)),
        },
      ],
    };
  });

  useEffect(
    () =>
      registerWebMcpTools([
        {
          name: "filter_experience_and_stack",
          description:
            "Filter the visible career experience timeline and tech stack on the page by focus area.",
          inputSchema: {
            type: "object",
            properties: {
              domain: {
                type: "string",
                enum: TAB_KEYS,
                description: "Focus area filter to apply.",
              },
            },
            required: ["domain"],
          },
          execute: ({ domain }) => handleFilterTool(domain),
        },
        {
          name: "get_resume_summary",
          description:
            "Read structured career experience and tech stack entries, optionally filtered by focus domain.",
          inputSchema: {
            type: "object",
            properties: {
              domain: {
                type: "string",
                enum: TAB_KEYS,
                description: "Optional focus domain filter (defaults to all).",
              },
            },
          },
          execute: ({ domain }) => handleSummaryTool(domain),
        },
      ]),
    [],
  );

  return (
    <>
      <section
        id="experience"
        tabIndex={-1}
        className="scroll-mt-24 border-t border-line py-16 focus:outline-none sm:py-20"
      >
        <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker">
              <span className="text-accent">{labels.kickerNumber}</span> · {labels.kicker}
            </p>
            <h2 className="heading-section mt-2 text-2xl font-semibold text-ink sm:text-[1.75rem]">
              {labels.heading}
            </h2>
          </div>

          <DomainFilterTabs
            activeTab={activeTab}
            onSelectTab={selectTab}
            ariaLabel={labels.tablistAria}
            tabs={labels.tabs}
          />
        </div>

        <ExperienceTimeline
          experiences={experiences}
          activeTab={activeTab}
          currentBadge={labels.currentBadge}
          revealedIds={revealedIds}
          onClearRevealed={clearRevealed}
        />
      </section>

      <TechStackSection
        locale={locale}
        stackCategories={stackCategories}
        activeTab={activeTab}
        onResetFilter={() => selectTab("all")}
        revealedIds={revealedIds}
        onClearRevealed={clearRevealed}
        labels={{
          kickerNumber: labels.stackKickerNumber,
          kicker: labels.stackKicker,
          heading: labels.stackHeading,
          resetFilter: labels.resetFilter,
          tabs: labels.tabs,
        }}
      />
    </>
  );
};
