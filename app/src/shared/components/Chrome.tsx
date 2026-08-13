import { ComponentProps, ReactNode } from "react";
import { twJoin } from "tailwind-merge";
import { Icon, type IconName } from "./Icon";

/** A dropdown-looking control: icon, label, chevron. Inert until wired up. */
export function ToolbarButton({
  icon,
  children,
  className,
  ...props
}: ComponentProps<"button"> & { icon: IconName }) {
  return (
    <button type="button" className={twJoin("toolbar-button", className)} {...props}>
      <Icon name={icon} className="size-4 text-neutral-500" />
      {children}
      <Icon name="chevronDown" className="size-3.5 text-neutral-400" />
    </button>
  );
}

/** An applied filter: "<field> in <value>" with a dismiss affordance. */
export function FilterChip({
  icon,
  field,
  value,
}: {
  icon: IconName;
  field: string;
  value: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white py-1.5 pr-2 pl-3 text-sm">
      <Icon name={icon} className="size-4 text-neutral-500" />
      <span className="font-medium text-neutral-900">{field}</span>
      <span className="text-neutral-400">in</span>
      <span className="font-medium text-neutral-900">{value}</span>
      <button
        type="button"
        aria-label={`Remove ${field} filter`}
        className="rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
      >
        <Icon name="close" className="size-3.5" />
      </button>
    </span>
  );
}

/** A hairline-bordered attribute pill with a coloured leading icon. */
export function Pill({
  icon,
  tone = "neutral",
  children,
}: {
  icon: IconName;
  tone?: "neutral" | "brand" | "violet" | "blue";
  children: ReactNode;
}) {
  return (
    <span className="pill">
      <Icon name={icon} className={twJoin("size-3.5", toneStyles[tone])} />
      {children}
    </span>
  );
}

const toneStyles: Record<string, string> = {
  neutral: "text-neutral-400",
  brand: "text-brand-600",
  violet: "text-violet-500",
  blue: "text-blue-500",
};

/**
 * Progress as discrete segments, filling darker as it completes — the
 * "how far along is this" read from the Convoke stage column.
 */
export function StageBar({
  reached,
  total,
  label,
}: {
  reached: number;
  total: number;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-1">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={twJoin(
              "h-1.5 w-8 rounded-xs",
              index < reached ? segmentStyles[index] : "bg-rail",
            )}
          />
        ))}
      </div>
      <span className="text-xs text-neutral-600">{label}</span>
    </div>
  );
}

const segmentStyles = [
  "bg-brand-100",
  "bg-brand-200",
  "bg-brand-400",
  "bg-brand-600",
  "bg-brand-900",
];
