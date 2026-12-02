import { MapPinIcon } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/cn";
import { type DomainKey, isDomainVisible, type ItemDomain } from "@/lib/domains";

export type ExperienceItem = {
  id: string;
  company: string;
  monogram: string;
  legalName: string;
  role: string;
  period: string;
  location: string;
  current: boolean;
  domains: ItemDomain[];
  tech: string[];
  summary: string;
  highlights: string[];
};

type ExperienceTimelineProps = {
  experiences: ExperienceItem[];
  activeTab: DomainKey;
  currentBadge: string;
  revealedIds: ReadonlySet<string>;
  onClearRevealed: (key: string) => void;
};

export const ExperienceTimeline = ({
  experiences,
  activeTab,
  currentBadge,
  revealedIds,
  onClearRevealed,
}: ExperienceTimelineProps) => {
  return (
    <div className="relative space-y-6 sm:space-y-7 md:pl-8">
      <div
        aria-hidden="true"
        className="exp-timeline-rail pointer-events-none absolute top-7 bottom-4 left-1.75 hidden w-px md:block"
      />

      {experiences.map((exp) => {
        const visible = isDomainVisible(exp.domains, activeTab);
        const revealKey = `exp:${exp.id}`;
        const isRevealed = revealedIds.has(revealKey);

        return (
          <div
            key={exp.id}
            hidden={!visible}
            onAnimationEnd={() => onClearRevealed(revealKey)}
            className={cn("exp-entry relative", isRevealed && "filter-reveal")}
          >
            <div
              aria-hidden="true"
              className="absolute top-7 -left-8 hidden h-4 w-4 items-center justify-center md:flex"
            >
              {exp.current ? (
                <>
                  <span className="exp-beacon-ring absolute h-2.5 w-2.5 rounded-full bg-accent/45" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-canvas" />
                </>
              ) : (
                <span className="exp-node h-2.5 w-2.5 rounded-full border-[1.5px] border-line-strong bg-canvas ring-4 ring-canvas" />
              )}
            </div>

            <article
              data-current={exp.current ? "true" : undefined}
              className="exp-card relative overflow-hidden rounded-2xl"
            >
              <header className="exp-card-header relative border-b border-line px-5 py-5 sm:px-7 sm:py-6">
                {exp.current && (
                  <div
                    aria-hidden="true"
                    className="exp-current-grid pointer-events-none absolute inset-y-0 right-0 w-64"
                  />
                )}

                <div className="relative flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold tracking-tight",
                        exp.current
                          ? "bg-ink text-canvas shadow-(--shadow-subtle)"
                          : "stack-chip text-ink/85",
                      )}
                    >
                      {exp.monogram}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h3 className="text-base font-semibold tracking-tight text-ink sm:text-[1.15rem]">
                          {exp.company}
                        </h3>
                        {exp.current && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-accent">
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-accent"
                              aria-hidden="true"
                            />
                            {currentBadge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[13.5px] font-medium leading-snug text-ink/85">
                        {exp.role}
                      </p>
                      <p className="mt-0.5 text-xs text-subtle">{exp.legalName}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-col sm:items-end sm:gap-1.5">
                    <span className="tabular-nums inline-flex items-center rounded-lg border border-line bg-canvas/85 px-2.5 py-1 font-mono text-[11.5px] font-medium text-ink/85">
                      {exp.period}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11.5px] text-subtle">
                      <MapPinIcon
                        className="h-3 w-3 shrink-0 opacity-70"
                        weight="regular"
                        aria-hidden="true"
                      />
                      <span>{exp.location}</span>
                    </span>
                  </div>
                </div>
              </header>

              <div className="px-5 py-5 sm:px-7 sm:py-6">
                <p className="max-w-[66ch] border-l-2 border-line-strong pl-3.5 text-pretty text-[14.5px] leading-[1.68] text-muted">
                  {exp.summary}
                </p>

                <ul className="mt-5 space-y-1">
                  {exp.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="exp-highlight -mx-2.5 flex items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-pretty text-[14px] leading-[1.64] text-ink/90"
                    >
                      <span
                        className="exp-highlight-dot mt-[0.55rem] h-1.25 w-1.25 shrink-0 rounded-full bg-muted/65"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {exp.tech.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
                    {exp.tech.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-line bg-canvas/75 px-2 py-0.5 font-mono text-[11px] font-medium text-muted"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
};
