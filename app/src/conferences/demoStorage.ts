import type { ProposedObjective } from "./agent/contract";

const OBJECTIVES_STORAGE_VERSION = 1;

export function objectivesStorageKey(conferenceId: string) {
  return `convoke:congress-planning:v${OBJECTIVES_STORAGE_VERSION}:${conferenceId}:objectives`;
}

export interface MissionFeedback {
  note: string;
  captured: boolean;
}

export function feedbackStorageKey(conferenceId: string) {
  return `convoke:congress-planning:v${OBJECTIVES_STORAGE_VERSION}:${conferenceId}:feedback`;
}

export function assignmentsStorageKey(conferenceId: string) {
  return `convoke:congress-planning:v${OBJECTIVES_STORAGE_VERSION}:${conferenceId}:assignments`;
}

export interface MslInteraction {
  id: string;
  physician: string;
  discussion: string;
  followUpQuestion: string;
  createdAt: string;
}

export interface FieldCapture {
  id: string;
  missionKey: string;
  objectiveTitle: string;
  taskTitle: string;
  physician: string;
  insight: string;
  followUpQuestion: string;
  createdAt: string;
}

export interface FieldContentGap {
  id: string;
  missionKey: string;
  objectiveTitle: string;
  physician: string;
  question: string;
  reason: string;
  routedTo: string;
  createdAt: string;
}

export function fieldCapturesStorageKey(conferenceId: string) {
  return `convoke:congress-planning:v${OBJECTIVES_STORAGE_VERSION}:${conferenceId}:field-captures`;
}

export function fieldContentGapsStorageKey(conferenceId: string) {
  return `convoke:congress-planning:v${OBJECTIVES_STORAGE_VERSION}:${conferenceId}:field-content-gaps`;
}

export function mslIosStorageKey(conferenceId: string) {
  return `convoke:msl-ios:v2:${conferenceId}`;
}

export function loadFieldCaptures(conferenceId: string): FieldCapture[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(fieldCapturesStorageKey(conferenceId)) ||
        "[]",
    );
    return Array.isArray(parsed) ? (parsed as FieldCapture[]) : [];
  } catch {
    return [];
  }
}

export function loadFieldContentGaps(conferenceId: string): FieldContentGap[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(fieldContentGapsStorageKey(conferenceId)) ||
        "[]",
    );
    return Array.isArray(parsed) ? (parsed as FieldContentGap[]) : [];
  } catch {
    return [];
  }
}

export function mslInteractionsStorageKey(conferenceId: string) {
  return `convoke:congress-planning:v${OBJECTIVES_STORAGE_VERSION}:${conferenceId}:msl-interactions`;
}

export function loadMslInteractions(conferenceId: string): MslInteraction[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(
      mslInteractionsStorageKey(conferenceId),
    );
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as MslInteraction[]) : [];
  } catch {
    return [];
  }
}

export function loadAssignments(conferenceId: string): Record<string, string> {
  if (typeof window === "undefined") return {};

  try {
    const stored = window.localStorage.getItem(
      assignmentsStorageKey(conferenceId),
    );
    if (!stored) return {};
    const parsed: unknown = JSON.parse(stored);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

export function loadMissionFeedback(
  conferenceId: string,
): Record<string, MissionFeedback> {
  if (typeof window === "undefined") return {};

  try {
    const stored = window.localStorage.getItem(feedbackStorageKey(conferenceId));
    if (!stored) return {};
    const parsed: unknown = JSON.parse(stored);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, MissionFeedback>)
      : {};
  } catch {
    return {};
  }
}

export function loadObjectives(conferenceId: string): ProposedObjective[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(objectivesStorageKey(conferenceId));
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as ProposedObjective[]) : [];
  } catch {
    return [];
  }
}
