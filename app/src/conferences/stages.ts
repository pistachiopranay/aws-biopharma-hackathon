/**
 * A conference moves left to right through these. "Evaluating" comes first
 * because the question "do we even need to be there?" precedes planning.
 */
export const STAGES = ["Evaluating", "Planning", "In field", "Debrief"] as const;

export type Stage = (typeof STAGES)[number];

export function stageIndex(stage: string): number {
  const index = STAGES.indexOf(stage as Stage);
  return index === -1 ? 0 : index;
}
