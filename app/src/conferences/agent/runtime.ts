import {
  Agent,
  hostedMcpTool,
  MemorySession,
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
  ProposedMission,
  ProposedResource,
} from "./contract";
import { programme, type ProgrammeItem } from "../programme";
import { getConvokeAccessToken } from "./convokeCredentials";
import { VERIFIED_EGFR_PUBLICATIONS, type EvidenceRecord } from "./evidence";

const CONVOKE_MCP_URL = "https://mcp.convoke.bio/mcp";
const MAX_LOCAL_SESSIONS = 100;
const sessions = new Map<string, MemorySession>();

const DEMO_COMPANY_CONTEXT = {
  company: "Northstar Oncology",
  companyStatus: "fictional demo company",
  therapeuticArea: "Oncology — anti-EGFR dermatologic toxicity",
  assets: [
    {
      name: "RYBREVANT (amivantamab-vmjw)",
      indication: "EGFR-mutated advanced NSCLC",
    },
    {
      name: "VECTIBIX (panitumumab)",
      indication: "metastatic colorectal cancer (mCRC)",
    },
  ],
} as const;

interface DemoObjectiveProfile {
  id: "safety-understanding" | "rwd-resonance" | "competitor-positioning";
  title: string;
  rationale: string;
  owner: string;
  successCriteria: string[];
  programmeTitleMatches: string[];
  questions: string[];
  debriefTitle: string;
  debriefDescription: string;
}

const DEMO_OBJECTIVE_PROFILES: Record<
  DemoObjectiveProfile["id"],
  DemoObjectiveProfile
> = {
  "safety-understanding": {
    id: "safety-understanding",
    title:
      "Assess what clinicians understand—and still find unclear—about anti-EGFR skin toxicity",
    rationale:
      "The field team will test whether the key safety concepts are understood consistently, then capture the questions and misunderstandings that still need a clearer scientific response.",
    owner: "Medical Affairs — Safety",
    successCriteria: [
      "Speak with 3 clinicians or relevant programme speakers.",
      "Cover 2 sessions discussing EGFR therapy or dermatologic care.",
      "Bring back the top 3 misunderstandings or unanswered safety questions.",
    ],
    programmeTitleMatches: [
      "2700P — Improving prevention",
      "Anti-EGFR and BRAF inhibitor combinations",
      "Prolonging survival in 1L RAS wt/BRAF wt mCRC",
    ],
    questions: [
      "What do you see as the most important skin-toxicity risk with anti-EGFR therapy?",
      "Which part of the safety profile is least clear in everyday practice?",
      "What scientific question do you hear most often from colleagues or patients?",
    ],
    debriefTitle: "Agree the top three safety understanding gaps",
    debriefDescription:
      "Separate what clinicians understand consistently from the three most important misunderstandings or unanswered questions.",
  },
  "rwd-resonance": {
    id: "rwd-resonance",
    title:
      "Test whether recent panitumumab real-world evidence is changing expert views—and identify who to engage next",
    rationale:
      "The goal is to learn whether experts remember, trust, discuss, or challenge the real-world findings—not simply whether they have seen the publication—and to leave with a short, evidence-based follow-up list.",
    owner: "Medical Affairs — GI Evidence",
    successCriteria: [
      "Speak with 3 GI experts or relevant programme speakers.",
      "Cover 2 colorectal cancer or anti-EGFR sessions.",
      "Bring back the top 3 reactions to the RWD and a prioritized follow-up list.",
    ],
    programmeTitleMatches: [
      "Anti-EGFR and BRAF inhibitor combinations",
      "Practical Approach in Treatment Sequencing",
      "A new chapter? The evolving role of ADCs in mCRC",
    ],
    questions: [
      "Have the real-world findings changed how you think about skin-toxicity management?",
      "Which result feels most credible or most open to challenge?",
      "Who else should we speak with to understand how this evidence is being received?",
    ],
    debriefTitle: "Summarize RWD reactions and prioritize follow-up",
    debriefDescription:
      "Group expert reactions into supportive, uncertain, and challenging themes, then name the next priority conversations.",
  },
  "competitor-positioning": {
    id: "competitor-positioning",
    title:
      "Understand how competitors are positioning safety support for EGFR therapies at ESMO",
    rationale:
      "The field team will observe the messages, evidence, and support approaches competitors emphasize, then compare those themes with what clinicians say they actually need.",
    owner: "Medical Affairs — Insights",
    successCriteria: [
      "Capture observations from 3 relevant speakers or scientific touchpoints.",
      "Cover 2 competitor-sponsored or adjacent EGFR sessions.",
      "Bring back the top 3 positioning themes and how clinicians respond to them.",
    ],
    programmeTitleMatches: [
      "Prolonging survival in 1L RAS wt/BRAF wt mCRC",
      "Anti-EGFR and BRAF inhibitor combinations",
      "A new chapter? The evolving role of ADCs in mCRC",
    ],
    questions: [
      "Which safety-support message is most visible at this congress?",
      "What evidence or practical support is being emphasized alongside that message?",
      "Does this positioning match what clinicians say they need in practice?",
    ],
    debriefTitle: "Compare the top three competitor positioning themes",
    debriefDescription:
      "Summarize the three clearest competitor themes, the evidence used, and whether clinicians find each one relevant.",
  },
};

function demoObjectiveProfile(question: string): DemoObjectiveProfile {
  const normalized = question.toLowerCase();
  if (
    normalized.includes("real-world") ||
    normalized.includes("rwd") ||
    normalized.includes("landing") ||
    normalized.includes("engage next")
  ) {
    return DEMO_OBJECTIVE_PROFILES["rwd-resonance"];
  }
  if (
    normalized.includes("competitor") ||
    normalized.includes("positioning") ||
    normalized.includes("position")
  ) {
    return DEMO_OBJECTIVE_PROFILES["competitor-positioning"];
  }
  return DEMO_OBJECTIVE_PROFILES["safety-understanding"];
}

const citationSchema = z.object({
  label: z.string(),
  sourceId: z.string(),
  provenance: z.enum(["convoke", "openfda", "europepmc", "esmo_export"]),
  approved: z.boolean(),
});

const objectiveSchema = z.object({
  title: z.string(),
  rationale: z.string(),
  owner: z.string(),
  successCriteria: z.array(z.string()),
  citations: z.array(citationSchema),
});

const agentOutputSchema = z.object({
  responseType: z.enum(["chat", "objective"]),
  message: z.string(),
  citations: z.array(citationSchema),
  refusal: z.string(),
  objective: objectiveSchema.nullable(),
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

const PROGRAMME_ALIASES: Record<string, string[]> = {
  dermatologic: ["skin", "rash", "tolerability", "toxicity"],
  dermatological: ["skin", "rash", "tolerability", "toxicity"],
  prophylaxis: ["prevention", "prevent", "proactive"],
  prophylactic: ["prevention", "prevent", "proactive"],
  panitumumab: ["egfr", "mcrc", "colorectal", "skin"],
  vectibix: ["panitumumab", "egfr", "mcrc", "skin"],
};

function programmeSourceId(item: ProgrammeItem): string {
  return `esmo-2026:${item.date}:${item.speaker}:${item.title.slice(0, 36)}`;
}

function programmeSearchTerms(query: string): string[] {
  const base = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 2);
  return [
    ...new Set(
      base.flatMap((term) => [term, ...(PROGRAMME_ALIASES[term] || [])]),
    ),
  ];
}

function searchProgramme(query: string, maxResults: number): ProgrammeItem[] {
  const terms = programmeSearchTerms(query);

  return programme
    .map((item) => {
      const title = item.title.toLowerCase();
      const searchable = [
        item.title,
        item.session,
        item.speaker,
        item.location,
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();
      const score = terms.reduce(
        (total, term) =>
          total +
          (title.includes(term) ? 3 : searchable.includes(term) ? 1 : 0),
        0,
      );
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, maxResults)
    .map(({ item }) => item);
}

function recordProgrammeSearch(
  query: string,
  maxResults: number,
  toolEvents: AgentEvent[],
  programmeResults: ProgrammeItem[],
  programmeCitations: Citation[],
  preferredTitleMatches: string[] = [],
) {
  const preferredMatches = preferredTitleMatches.flatMap((titleMatch) => {
    const match = programme.find((item) =>
      item.title.toLowerCase().includes(titleMatch.toLowerCase()),
    );
    return match ? [match] : [];
  });
  const matches =
    preferredMatches.length > 0
      ? preferredMatches.slice(0, maxResults)
      : searchProgramme(query, maxResults);
  programmeResults.splice(0, programmeResults.length, ...matches);
  const records = matches.map((item) => ({
    sourceId: programmeSourceId(item),
    title: item.title,
    speaker: item.speaker,
    speakerLocation: item.location,
    session: item.session,
    room: item.room,
    day: item.day,
    date: item.date,
    time: item.time,
    tags: item.tags,
  }));

  programmeCitations.push(
    ...matches.map((item) => ({
      label: `${item.title} · ${item.speaker} · ${item.date}`,
      sourceId: programmeSourceId(item),
      provenance: "esmo_export" as const,
      approved: false,
    })),
  );
  toolEvents.push({
    type: "tool_call",
    tool: "search_esmo_programme",
    provenance: "esmo_export",
    summary: `Verified ESMO 2026 programme search · ${query}`,
    resultCount: records.length,
    details: {
      status: "completed",
      request: { query, maxResults },
      response: {
        sourceMode: "verified-esmo-2026-programme",
        records,
      },
    },
  });

  return records;
}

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
        details: {
          status: "completed",
          request: { query, evidenceNeed },
          response: {
            sourceMode: "verified-public-literature-fallback",
            recordCount: evidence.length,
            records: evidence,
          },
        },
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

function instructions(
  hasConvoke: boolean,
  programmeResults: ProgrammeItem[],
): string {
  const programmeContext = programmeResults.map((item) => ({
    sourceId: programmeSourceId(item),
    title: item.title,
    speaker: item.speaker,
    speakerLocation: item.location,
    session: item.session,
    room: item.room,
    day: item.day,
    date: item.date,
    time: item.time,
  }));

  return `Role: You are a conversational Medical Affairs planning assistant specialized in evidence-backed congress objectives.

Company and portfolio context:
- You support ${DEMO_COMPANY_CONTEXT.company}, a ${DEMO_COMPANY_CONTEXT.companyStatus}. Say it is fictional if company identity or ownership comes up.
- The target therapeutic area is ${DEMO_COMPANY_CONTEXT.therapeuticArea}.
- The two in-scope comparison assets are ${DEMO_COMPANY_CONTEXT.assets[0].name} in ${DEMO_COMPANY_CONTEXT.assets[0].indication} and ${DEMO_COMPANY_CONTEXT.assets[1].name} in ${DEMO_COMPANY_CONTEXT.assets[1].indication}.
- These are real marketed medicines used as evidence-grounded demo fixtures. Do not claim that the fictional company owns, sponsors, manufactures, or markets either medicine.
- Keep all research, proposed objectives, and follow-up questions centered on this company context, these two assets, their stated indications, and ESMO Congress 2026 unless the user explicitly changes scope.

Conversation behavior:
- respond naturally to greetings, capability questions, clarifications, and ordinary conversation
- for conversational turns, do not call tools; set responseType to "chat", put the reply in message, use empty citations and refusal, and set objective to null
- remember and use prior turns supplied in the session
- do not create an objective card unless the user asks to research, draft, revise, compare, or propose an objective

Objective behavior:
- when the user asks for substantive evidence or objective work, propose one simple learning objective the field team can complete at ESMO 2026
- retrieve evidence before synthesizing; ${
    hasConvoke
      ? "use Convoke MCP for live program/catalyst context and search_verified_publications for the evidence gap; the application has already searched the verified ESMO programme"
      : "state that Convoke was unavailable, then use search_verified_publications; the application has already searched the verified ESMO programme"
  }
- after retrieval, set responseType to "objective" and keep message below 90 words using three short lines beginning "Convoke:", "Literature:", and "ESMO programme:"
- the objective title must say what the team will learn, not contain assignments or scientific claims
- return exactly three concrete successCriteria: number of relevant conversations, number of sessions covered, and the synthesis the team must bring back
- do not create assignments in the model output; the application deterministically builds missions from verified programme rows

Success criteria:
- call each evidence source at most once; do not retry a successful retrieval with rephrased queries
- support every factual statement in an objective response with a retrieved citation
- propose a listening, evidence-capture, or content-gap objective rather than a treatment recommendation
- keep the requested MSL question simple: clinician safety understanding, RWD resonance and priority engagement, or competitor positioning
- do not turn a learning objective into a promotional message or a directive to persuade clinicians
- return exactly the structured output schema

Constraints:
- never transfer a regimen, claim, or approval status between agents or indications
- publication evidence is adjacent evidence, not approved field content
- Convoke Program Tracker and Catalyst Calendar are public Knowledge Graph context, not approved field content
- if retrieved evidence cannot support the requested conclusion, narrow the proposal and explain the gap in refusal
- use an empty string for refusal when no refusal is needed
- objective must be null for chat responses and non-null for objective responses
- do not put citation markers such as [Pub1] or [Conv1] into prose; citations render separately in the UI
- use only people, sessions, rooms, dates, and times returned by search_esmo_programme
- do not call a programme speaker an HCP or KOL unless that role was explicitly returned; call them a speaker or priority expert
- do not invent document identifiers, people, statistics, approvals, or Convoke results.

Verified search_esmo_programme output already retrieved by the application:
${JSON.stringify(programmeContext)}`;
}

function getSession(request: AgentRequest): MemorySession {
  const sessionId =
    request.sessionId?.trim() || `${request.conferenceId}:local-default`;
  const existing = sessions.get(sessionId);
  if (existing) return existing;

  if (sessions.size >= MAX_LOCAL_SESSIONS) {
    const oldestSessionId = sessions.keys().next().value;
    if (oldestSessionId) sessions.delete(oldestSessionId);
  }

  const session = new MemorySession({ sessionId });
  sessions.set(sessionId, session);
  return session;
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

function parseJsonish(value: unknown): unknown {
  if (typeof value !== "string") return value;
  if (value.length > 12_000) return `${value.slice(0, 12_000)}\n…truncated`;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function sanitizeToolPayload(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[nested data omitted]";
  if (typeof value === "string") {
    const parsed = parseJsonish(value);
    return parsed === value ? value : sanitizeToolPayload(parsed, depth + 1);
  }
  if (Array.isArray(value)) {
    return value
      .slice(0, 25)
      .map((item) => sanitizeToolPayload(item, depth + 1));
  }
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, item]) => [
      key,
      /authorization|token|secret|password|api[-_]?key/i.test(key)
        ? "[redacted]"
        : sanitizeToolPayload(item, depth + 1),
    ]),
  );
}

function getConvokeActivity(items: { rawItem?: unknown }[]): {
  events: AgentEvent[];
  citations: Citation[];
} {
  const calls = new Map<
    string,
    {
      name: string;
      arguments?: string;
      output?: string;
      status?: string;
      error?: string | null;
    }
  >();

  for (const item of items) {
    if (
      !isConvokeToolCall(item) ||
      !item.rawItem ||
      typeof item.rawItem !== "object"
    ) {
      continue;
    }
    const rawItem = item.rawItem as {
      name?: string;
      arguments?: string;
      output?: string;
      status?: string;
      providerData?: {
        name?: string;
        arguments?: string;
        error?: string | null;
      };
    };
    const name = rawItem.providerData?.name || rawItem.name;
    if (name) {
      calls.set(name, {
        name,
        arguments: rawItem.providerData?.arguments || rawItem.arguments,
        output: rawItem.output,
        status: rawItem.status,
        error: rawItem.providerData?.error,
      });
    }
  }

  const labels: Record<string, string> = {
    query_program_tracker:
      "Convoke Program Tracker · live Knowledge Graph query",
    query_catalyst_calendar:
      "Convoke Catalyst Calendar · live Knowledge Graph query",
  };

  return {
    events: [...calls.values()].map((call) => ({
      type: "tool_call" as const,
      tool: call.name,
      provenance: "convoke" as const,
      summary: labels[call.name] || "Authenticated Convoke MCP query",
      details: {
        status: call.error ? ("failed" as const) : ("completed" as const),
        request: sanitizeToolPayload(call.arguments),
        response: sanitizeToolPayload(call.output),
        ...(call.error ? { error: call.error } : {}),
      },
    })),
    citations: [...calls.keys()].map((name) => ({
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

function buildMissions(
  results: ProgrammeItem[],
  profile: DemoObjectiveProfile,
): ProposedMission[] {
  if (results.length === 0) {
    return [
      {
        type: "debrief",
        title: profile.debriefTitle,
        description: profile.debriefDescription,
        questions: [],
      },
    ];
  }

  const [primary, ...rest] = results;
  const conversationTargets = [primary, ...rest]
    .filter(
      (item, index, all) =>
        all.findIndex((candidate) => candidate.speaker === item.speaker) ===
        index,
    )
    .slice(0, 2);
  const boundary =
    "Different asset or indication where applicable — assess the evidence, but do not transfer or cite a regimen across products.";

  return [
    {
      type: "attend",
      title: `Attend: ${primary.title}`,
      description:
        "Capture the prevention approach discussed, what appears feasible in practice, and which implementation questions remain open.",
      person: primary.speaker,
      personLocation: primary.location,
      session: primary.session,
      room: primary.room,
      when: `${primary.day} ${primary.date} · ${primary.time}`,
      questions: profile.questions,
      evidenceBoundary: boundary,
    },
    ...conversationTargets.map((item): ProposedMission => ({
      type: "conversation",
      title: `Speak with ${item.speaker}`,
      description:
        "If accessible, ask the same three structured questions so the answers can be compared across conversations.",
      person: item.speaker,
      personLocation: item.location,
      session: item.session,
      room: item.room,
      when: `${item.day} ${item.date} · ${item.time}`,
      questions: profile.questions,
      evidenceBoundary: boundary,
    })),
    {
      type: "debrief",
      title: profile.debriefTitle,
      description: profile.debriefDescription,
      questions: [],
      evidenceBoundary:
        "Keep observations attributable and separate adjacent scientific evidence from approved field content.",
    },
  ];
}

function buildResources(
  results: ProgrammeItem[],
  hasConvokeResult: boolean,
  profile: DemoObjectiveProfile,
): ProposedResource[] {
  const resources: ProposedResource[] = [];

  if (hasConvokeResult) {
    resources.push({
      type: "convoke",
      title: "Convoke MCP live context",
      detail: "Program Tracker or Catalyst Calendar context used in research.",
    });
  }

  const publications =
    profile.id === "rwd-resonance"
      ? [VERIFIED_EGFR_PUBLICATIONS[2], VERIFIED_EGFR_PUBLICATIONS[0]]
      : VERIFIED_EGFR_PUBLICATIONS.slice(0, 2);

  resources.push(
    ...publications.map(
      (publication): ProposedResource => ({
        type: "publication",
        title: publication.title,
        detail: publication.sourceId,
        href: publication.sourceUrl,
      }),
    ),
  );

  resources.push(
    ...results.slice(0, 2).map(
      (item): ProposedResource => ({
        type: "session",
        title: item.title,
        detail: `${item.speaker} · ${item.date} · ${item.time} · ${item.room}`,
        href: "#agenda",
      }),
    ),
  );

  return resources;
}

function appendUniqueCitations(target: Citation[], additions: Citation[]) {
  const seen = new Set(target.map(citationKey));
  for (const citation of additions) {
    const key = citationKey(citation);
    if (!seen.has(key)) {
      seen.add(key);
      target.push(citation);
    }
  }
}

function toEvents(
  output: AgentOutput,
  toolEvents: AgentEvent[],
  sourceCitations: Citation[],
  programmeResults: ProgrammeItem[],
  profile: DemoObjectiveProfile,
): AgentEvent[] {
  if (output.responseType === "chat" || !output.objective) {
    return [
      {
        type: "message",
        text: cleanText(output.message),
        citations: [],
        evidenceRequired: false,
      },
    ];
  }

  const publicCitations = fallbackCitations();
  const allowed = new Map(
    publicCitations.map((citation) => [citationKey(citation), citation]),
  );
  const citations = sanitizeCitations(output.citations, allowed);
  const proposalCitations = sanitizeCitations(
    output.objective.citations,
    allowed,
  );
  appendUniqueCitations(citations, sourceCitations);
  appendUniqueCitations(proposalCitations, sourceCitations);
  const events: AgentEvent[] = [...toolEvents];
  const hasConvokeResult = toolEvents.some(
    (event) => event.type === "tool_call" && event.provenance === "convoke",
  );

  events.push({
    type: "message",
    text: `${
      hasConvokeResult
        ? "Convoke MCP: live portfolio and congress context checked."
        : "Convoke MCP: unavailable for this run; no Convoke result was invented."
    }\nLiterature: verified publications define the practice gap.\nESMO programme: ${programmeResults.length} relevant sessions and speakers linked to the plan.`,
    citations,
  });

  if (output.refusal.trim()) {
    events.push({ type: "refusal", text: output.refusal.trim() });
  }

  events.push({
    type: "proposal",
    objective: {
      title: profile.title,
      rationale: profile.rationale,
      owner: profile.owner,
      successCriteria: profile.successCriteria,
      missions: buildMissions(programmeResults, profile),
      resources: buildResources(programmeResults, hasConvokeResult, profile),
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
  const programmeResults: ProgrammeItem[] = [];
  const programmeCitations: Citation[] = [];
  const profile = demoObjectiveProfile(request.question);
  const publicEvidenceTool = buildPublicEvidenceTool(
    toolEvents,
    VERIFIED_EGFR_PUBLICATIONS,
  );
  const programmeQuery = `${request.question} panitumumab Vectibix anti-EGFR dermatologic skin toxicity prevention mCRC NSCLC`;
  recordProgrammeSearch(
    programmeQuery,
    3,
    toolEvents,
    programmeResults,
    programmeCitations,
    profile.programmeTitleMatches,
  );
  const convokeTool = buildConvokeTool(accessToken);
  const tools: Tool[] = [publicEvidenceTool];
  if (convokeTool) tools.unshift(convokeTool);

  const agent = new Agent({
    name: "Congress objective planner",
    instructions: instructions(Boolean(convokeTool), programmeResults),
    // The hackathon service-account project currently exposes gpt-5.4 as its
    // only general-purpose agent model. Keep the override for a later upgrade.
    model: process.env.OPENAI_OBJECTIVE_MODEL?.trim() || "gpt-5.4",
    tools,
    outputType: agentOutputSchema,
  });

  const result = await run(agent, request.question, {
    maxTurns: 5,
    session: getSession(request),
  });

  if (!result.finalOutput) {
    throw new Error(
      "The objective planner completed without structured output.",
    );
  }

  const convokeActivity = getConvokeActivity(result.newItems);
  const convokeConnected = convokeActivity.events.length > 0;
  toolEvents.unshift(...convokeActivity.events);
  const sourceCitations = [...programmeCitations, ...convokeActivity.citations];

  return {
    events: toEvents(
      result.finalOutput,
      toolEvents,
      sourceCitations,
      programmeResults,
      profile,
    ),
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
