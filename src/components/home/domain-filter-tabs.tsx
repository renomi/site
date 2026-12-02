import { Tabs } from "@base-ui/react/tabs";

import { cn } from "@/lib/cn";
import { type DomainKey, isDomainKey, TAB_KEYS } from "@/lib/domains";

type DomainFilterTabsProps = {
  activeTab: DomainKey;
  onSelectTab: (tab: DomainKey) => void;
  ariaLabel: string;
  tabs: Record<DomainKey, string>;
};

export const DomainFilterTabs = ({
  activeTab,
  onSelectTab,
  ariaLabel,
  tabs,
}: DomainFilterTabsProps) => {
  return (
    <Tabs.Root
      value={activeTab}
      onValueChange={(value) => {
        if (isDomainKey(value)) onSelectTab(value);
      }}
      className="overflow-x-auto"
    >
      <Tabs.List
        aria-label={ariaLabel}
        data-tablist
        className="relative inline-flex items-center rounded-full border border-line bg-surface p-1"
      >
        {TAB_KEYS.map((tabId) => (
          <Tabs.Tab
            key={tabId}
            value={tabId}
            className={cn(
              "tab-trigger pressable ui-control relative z-10 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-muted hover:text-ink",
              "data-active:text-canvas data-active:hover:text-canvas",
            )}
          >
            {tabs[tabId]}
          </Tabs.Tab>
        ))}

        <Tabs.Indicator className="tab-indicator pointer-events-none absolute top-0 left-0 z-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-full bg-ink" />
      </Tabs.List>
    </Tabs.Root>
  );
};
