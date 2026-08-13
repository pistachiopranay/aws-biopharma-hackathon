import type { IconName } from "../shared/components/Icon";

/**
 * The six views on a congress, left to right in the order the work happens:
 * objectives are the source, the agenda is the world, the plan is the build
 * output, the library is what we're allowed to say, gaps are what we can't,
 * and the debrief is what actually happened.
 */
export const TABS = [
  { id: "objectives", label: "Objectives", icon: "target" },
  { id: "agenda", label: "Agenda", icon: "calendar" },
  { id: "plan", label: "Plan", icon: "workflow" },
  { id: "library", label: "Library", icon: "layers" },
  { id: "gaps", label: "Gaps", icon: "flask" },
  { id: "debrief", label: "Debrief", icon: "chart" },
] as const satisfies ReadonlyArray<{
  id: string;
  label: string;
  icon: IconName;
}>;

export type TabId = (typeof TABS)[number]["id"];
