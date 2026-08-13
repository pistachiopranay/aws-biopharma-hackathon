import { ComponentProps } from "react";

// Thin line icons, drawn inline so the app stays dependency-free.
const paths = {
  layers: "M12 3 3 7.5l9 4.5 9-4.5L12 3ZM3 12.5 12 17l9-4.5M3 17 12 21.5 21 17",
  chevronDown: "m6 9 6 6 6-6",
  chevronUpDown: "m8 9 4-4 4 4M8 15l4 4 4-4",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  workflow: "M7 4h3v3H7zM14 17h3v3h-3zM8.5 7v5a2 2 0 0 0 2 2h5",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8ZM12 17v4",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  monitor: "M3 5h18v11H3zM8 20h8M12 16v4",
  plus: "M12 5v14M5 12h14",
  close: "m6 6 12 12M18 6 6 18",
  pulse: "M3 12h4l2.5-7 4 14L16 12h5",
  flask: "M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-10V3",
  pin: "M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
  calendar: "M7 3v4M17 3v4M3.5 9h17M4 5h16v16H4z",
  tag: "M3 3h8l10 10-8 8L3 11V3ZM7.5 7.5h.01",
  columns: "M4 4h16v16H4zM10 4v16M16 4v16",
  group: "M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z",
} as const;

export type IconName = keyof typeof paths;

interface IconProps extends Omit<ComponentProps<"svg">, "name"> {
  name: IconName;
}

export function Icon({ name, className = "size-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
