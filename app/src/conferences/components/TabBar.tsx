import { twJoin } from "tailwind-merge";
import { Icon } from "../../shared/components/Icon";
import { TABS, type TabId } from "../tabs";

/** The congress-page tab rail. Flat, hairline-separated, one active pill. */
export function TabBar({
  active,
  onSelect,
}: {
  active: TabId;
  onSelect: (tab: TabId) => void;
}) {
  return (
    <nav
      aria-label="Congress views"
      className="border-hairline bg-surface flex items-center gap-1 border-b px-6"
    >
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-current={tab.id === active ? "page" : undefined}
          onClick={() => onSelect(tab.id)}
          className={twJoin(
            "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm",
            tab.id === active
              ? "border-brand-900 font-semibold text-neutral-900"
              : "border-transparent text-neutral-500 hover:text-neutral-900",
          )}
        >
          <Icon
            name={tab.icon}
            className={twJoin(
              "size-4",
              tab.id === active ? "text-brand-600" : "text-neutral-400",
            )}
          />
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
