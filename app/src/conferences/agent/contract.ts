/**
 * The contract between the Objectives side panel (UI, owned here) and the
 * objectives agent (OpenAI Agents SDK + Convoke MCP, owned by Fizz).
 *
 * The panel imports nothing but these types and `askObjectivesAgent`. Swap the
 * stub in `stub.ts` for the real Wasp action and the UI needs no edits.
 *
 * Two rules the UI enforces and the agent must respect:
 *  1. Every claim renders with its source. An `assistant` event with no
 *     citations renders as unsourced and is styled as such.
 *  2. Nothing enters the plan on its own. A `proposal` event only draws a card;
 *     the objective exists once a human clicks Add.
 */

/** Where a fact came from. Rendered verbatim next to the claim. */
export type Provenance = "convoke" | "openfda" | "europepmc" | "esmo_export";

export interface Citation {
  /** Human-readable label, e.g. "VECTIBIX label · Warnings & Precautions". */
  label: string;
  /** SPL id, DOI, PMID, NCT id or a server-issued live-query id. */
  sourceId: string;
  provenance: Provenance;
  /** False => assessable evidence, never citable to an HCP. */
  approved: boolean;
}

export interface ProposedMission {
  type: "attend" | "conversation" | "debrief";
  title: string;
  description: string;
  person?: string;
  personLocation?: string;
  session?: string;
  room?: string;
  when?: string;
  questions: string[];
  evidenceBoundary?: string;
}

export interface ProposedResource {
  type: "convoke" | "publication" | "session";
  title: string;
  detail: string;
  href?: string;
}

export interface ProposedObjective {
  title: string;
  rationale: string;
  owner: string;
  successCriteria: string[];
  /** Deterministically compiled from verified programme results. */
  missions: ProposedMission[];
  /** Research carried forward from chat into the field plan. */
  resources: ProposedResource[];
  citations: Citation[];
}

export type AgentEvent =
  /** Prose from the agent. `citations` may be empty; the UI will say so. */
  | {
      type: "message";
      text: string;
      citations: Citation[];
      /** False for conversational UI copy that makes no evidence claim. */
      evidenceRequired?: boolean;
    }
  /** A tool the agent actually called. Rendered as a chip, in order. */
  | {
      type: "tool_call";
      tool: string;
      provenance: Provenance;
      summary: string;
      /** Result count where the tool returns a list. */
      resultCount?: number;
      /** Sanitized, bounded call data for the expandable inspector. */
      details?: {
        status: "completed" | "failed";
        request?: unknown;
        response?: unknown;
        error?: string;
      };
    }
  /** A structured objective for the human to accept or dismiss. */
  | { type: "proposal"; objective: ProposedObjective }
  /** The agent declining — no evidence, or a transfer it refuses to make. */
  | { type: "refusal"; text: string };

export interface AgentRequest {
  // Wasp's operation payload constraint requires a string index signature.
  [key: string]: any;
  conferenceId: string;
  question: string;
  /** Stable for the lifetime of an open assistant panel. */
  sessionId: string;
}

export interface AgentResponse {
  // Wasp's operation payload constraint requires a string index signature.
  [key: string]: any;
  events: AgentEvent[];
  /** True only when this turn completed a real authenticated Convoke tool call. */
  convokeConnected: boolean;
}

export type AskObjectivesAgent = (
  request: AgentRequest,
) => Promise<AgentResponse>;
