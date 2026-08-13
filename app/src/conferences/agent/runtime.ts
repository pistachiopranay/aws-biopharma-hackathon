import {
  Agent,
  hostedMcpTool,
  run,
  tool,
  type HostedMCPTool,
  type Tool,
} from "@openai/agents";
import { z } from "zod";
import type {
  AgentEvent,
  AgentRequest,
  AgentResponse,
  Citation,
} from "./contract";
import { getConvokeAccessToken } from "./convokeCredentials";
import { VERIFIED_EGFR_PUBLICATIONS, type EvidenceRecord } from "./evidence";

const CONVOKE_MCP_URL = "https://mcp.convoke.bio/mcp";

const citationSchema = z.object({
  label: z.string(),
  sourceId: z.string(),
  provenance: z.enum(["convoke", "openfda", "europepmc", "esmo_export"]),
  approved: z.boolean(),
});

const agentOutputSchema = z.object({
  synthesis: z.string(),
  citations: z.array(citationSchema),
  refusal: z.string(),
  objective: z.object({
    title: z.string(),
    rationale: z.string(),
    owner: z.string(),
    triples: z.array(
      z.object({
        target: z.string(),
        targetLocation: z.string(),
        evidence: z.string(),
        evidenceStatus: z.enum([
          "approved block exists",
          "no approved block",
          "unknown",
        ]),
        note: z.string(),
      }),
    ),
    citations: z.array(citationSchema),
  }),
});

type AgentOutput = z.infer<typeof agentOutputSchema>;

const evidenceSearchSchema = z.object({
  query: z
    .string()
    .describe("Short literature query for the concern being investigated."),
  evidenceNeed: z
    .string()
    .describe("What decision the evidence should help leadership make."),
});

function buildPublicEvidenceTool(
  toolEvents: AgentEvent[],
  evidence: EvidenceRecord[],
) {
  let returnedCorpus = false;

  return tool({
    name: "search_verified_publications",
    description:
      "Return the complete verified public-literature set for class-level anti-EGFR concerns. Call exactly once per run. Different queries return the same bounded corpus. Results are scientific evidence to assess, not approved field content.",
    parameters: evidenceSearchSchema,
    async execute({ query, evidenceNeed }) {
      if (returnedCorpus) {
        return JSON.stringify({
          sourceMode: "verified-public-literature-fallback",
          alreadyReturned: true,
          warning:
            "The complete bounded corpus was already returned in this run.",
        });
      }
      returnedCorpus = true;

      toolEvents.push({
        type: "tool_call",
        tool: "search_verified_publications",
        provenance: "europepmc",
        summary: `${query} · ${evidenceNeed}`,
        resultCount: evidence.length,
      });

      return JSON.stringify({
        sourceMode: "verified-public-literature-fallback",
        warning:
          "This is the complete fallback corpus for this run; do not call this tool again. These publications are not approved MSL content. Use them to identify a listening or evidence-development objective, never to generate an HCP-facing claim.",
        records: evidence,
      });
    },
  });
}

function buildConvokeTool(
  accessToken: string | undefined,
): HostedMCPTool | null {
  if (!accessToken) return null;

  return hostedMcpTool({
    serverLabel: "convoke",
    serverUrl: CONVOKE_MCP_URL,
    serverDescription:
      "Convoke public Knowledge Graph context. Use its read-only Program Tracker and Catalyst Calendar tools for drug-program and congress-event context. Do not treat results as approved field content or attempt writeback.",
    authorization: accessToken,
    allowedTools: ["query_program_tracker", "query_catalyst_calendar"],
    requireApproval: "never",
  });
}

function instructions(hasConvoke: boolean): string {
  return `Role: You help a Medical Affairs leader plan evidence-backed congress objectives.

Goal: Identify the most decision-relevant class concern in the retrieved evidence and propose one objective that the field team can test at ESMO 2026.

Success criteria:
- retrieve evidence before synthesizing; ${
    hasConvoke
      ? "use Convoke MCP for the live program/catalyst context and search_verified_publications for the class concern; both are required"
      : "use search_verified_publications because Convoke is not authenticated"
  }
- call each evidence source at most once; do not retry a successful retrieval with rephrased queries
- support every factual statement with a retrieved citation
- propose a listening, evidence-capture, or content-gap objective rather than a treatment recommendation
- make the objective concrete enough to assign to an MSL
- return exactly the structured output schema

Constraints:
- never transfer a regimen, claim, or approval status between agents or indications
- publication evidence is adjacent evidence, not approved field content
- Convoke Program Tracker and Catalyst Calendar are public Knowledge Graph context, not approved field content
- never set evidenceStatus to "approved block exists" unless an actually retrieved citation has approved=true; this workflow currently retrieves no approved content, so use "unknown" or "no approved block"
- if retrieved evidence cannot support the requested conclusion, narrow the proposal and explain the gap in refusal
- use an empty string for refusal when no refusal is needed
- do not put citation markers such as [Pub1] or [Conv1] into prose; citations render separately in the UI
- do not invent document identifiers, people, statistics, approvals, or Convoke results.`;
}

function isConvokeToolCall(item: { rawItem?: unknown }): boolean {
  if (!item.rawItem || typeof item.rawItem !== "object") return false;
  const rawItem = item.rawItem as {
    type?: string;
    providerData?: { type?: string; server_label?: string };
  };

  return (
    rawItem.type === "hosted_tool_call" &&
    rawItem.providerData?.type === "mcp_call" &&
    rawItem.providerData?.server_label === "convoke"
  );
}

function citationKey(citation: Pick<Citation, "sourceId" | "provenance">) {
  return `${citation.provenance}:${citation.sourceId}`;
}

function cleanText(text: string): string {
  return text
    .replace(/\[(?:Pub|Conv)\d+\]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function getConvokeActivity(items: { rawItem?: unknown }[]): {
  events: AgentEvent[];
  citations: Citation[];
} {
  const names = new Set<string>();

  for (const item of items) {
    if (
      !isConvokeToolCall(item) ||
      !item.rawItem ||
      typeof item.rawItem !== "object"
    ) {
      continue;
    }
    const name = (item.rawItem as { providerData?: { name?: string } })
      .providerData?.name;
    if (name) names.add(name);
  }

  const labels: Record<string, string> = {
    query_program_tracker:
      "Convoke Program Tracker · live Knowledge Graph query",
    query_catalyst_calendar:
      "Convoke Catalyst Calendar · live Knowledge Graph query",
  };

  return {
    events: [...names].map((name) => ({
      type: "tool_call" as const,
      tool: name,
      provenance: "convoke" as const,
      summary: labels[name] || "Authenticated Convoke MCP query",
    })),
    citations: [...names].map((name) => ({
      label: labels[name] || `Convoke · ${name}`,
      sourceId: `convoke:${name}:live-query`,
      provenance: "convoke" as const,
      approved: false as const,
    })),
  };
}

function sanitizeCitations(
  citations: Citation[],
  allowed: Map<string, Citation>,
): Citation[] {
  const seen = new Set<string>();

  return citations.flatMap((citation) => {
    const key = citationKey(citation);
    const verified = allowed.get(key);

    if (verified && !seen.has(key)) {
      seen.add(key);
      return [verified];
    }

    return [];
  });
}

function fallbackCitations(): Citation[] {
  return VERIFIED_EGFR_PUBLICATIONS.map((record) => ({
    label: record.title,
    sourceId: record.sourceId,
    provenance: record.provenance,
    approved: record.approved,
  }));
}

function toEvents(
  output: AgentOutput,
  toolEvents: AgentEvent[],
  convokeCitations: Citation[],
): AgentEvent[] {
  const publicCitations = fallbackCitations();
  const allowed = new Map(
    publicCitations.map((citation) => [citationKey(citation), citation]),
  );
  const citations = sanitizeCitations(output.citations, allowed);
  const proposalCitations = sanitizeCitations(
    output.objective.citations,
    allowed,
  );
  citations.push(...convokeCitations);
  proposalCitations.push(...convokeCitations);
  const hasApprovedEvidence = proposalCitations.some(
    (citation) => citation.approved,
  );
  const events: AgentEvent[] = [...toolEvents];

  events.push({
    type: "message",
    text: cleanText(output.synthesis),
    citations,
  });

  if (output.refusal.trim()) {
    events.push({ type: "refusal", text: output.refusal.trim() });
  }

  events.push({
    type: "proposal",
    objective: {
      ...output.objective,
      rationale: cleanText(output.objective.rationale),
      triples: output.objective.triples.map((triple) => ({
        ...triple,
        note: cleanText(triple.note),
        evidenceStatus:
          triple.evidenceStatus === "approved block exists" &&
          !hasApprovedEvidence
            ? "unknown"
            : triple.evidenceStatus,
      })),
      citations: proposalCitations,
    },
  });

  return events;
}

async function executeRun(
  request: AgentRequest,
  accessToken: string | undefined,
): Promise<AgentResponse> {
  const toolEvents: AgentEvent[] = [];
  const publicEvidenceTool = buildPublicEvidenceTool(
    toolEvents,
    VERIFIED_EGFR_PUBLICATIONS,
  );
  const convokeTool = buildConvokeTool(accessToken);
  const tools: Tool[] = [publicEvidenceTool];
  if (convokeTool) tools.unshift(convokeTool);

  const agent = new Agent({
    name: "Congress objective planner",
    instructions: instructions(Boolean(convokeTool)),
    // The hackathon service-account project currently exposes gpt-5.4 as its
    // only general-purpose agent model. Keep the override for a later upgrade.
    model: process.env.OPENAI_OBJECTIVE_MODEL?.trim() || "gpt-5.4",
    tools,
    outputType: agentOutputSchema,
  });

  const result = await run(
    agent,
    `Congress: ESMO Congress 2026\nConference id: ${request.conferenceId}\nLeadership question: ${request.question}`,
    { maxTurns: 4 },
  );

  if (!result.finalOutput) {
    throw new Error(
      "The objective planner completed without structured output.",
    );
  }

  const convokeActivity = getConvokeActivity(result.newItems);
  const convokeConnected = convokeActivity.events.length > 0;
  toolEvents.unshift(...convokeActivity.events);

  return {
    events: toEvents(result.finalOutput, toolEvents, convokeActivity.citations),
    convokeConnected,
  };
}

export async function runObjectivesAgent(
  request: AgentRequest,
): Promise<AgentResponse> {
  const accessToken = await getConvokeAccessToken();

  try {
    return await executeRun(request, accessToken);
  } catch (error) {
    if (!accessToken) throw error;

    // An expired or unauthorized Convoke token must not take down the demo.
    // Retry once on the verified public-literature path and keep the UI's
    // Convoke status grey; never fabricate a sponsor response.
    return executeRun(request, undefined);
  }
}
