import type { AgentEvent, AskObjectivesAgent } from "./contract";

/**
 * UI fixture, not an agent. It replays one exchange so the panel can be built
 * and demoed before the real backend lands, and the panel shows a visible
 * "preview" banner the whole time it is in use.
 *
 * Every fact below is from a source we verified on 2026-08-13 (see
 * docs/DEMO_FIXTURE.md). There are deliberately **no Convoke events** here —
 * nobody has signed into mcp.convoke.bio yet, so we have never seen a Convoke
 * response and will not invent one.
 *
 * Fizz: delete this file and point `useObjectivesAgent` at the Wasp action.
 */
export const askObjectivesAgentStub: AskObjectivesAgent = async ({
  question,
}) => {
  await new Promise((resolve) => setTimeout(resolve, 900));

  const events: AgentEvent[] = [
    {
      type: "tool_call",
      tool: "get_label_section",
      provenance: "openfda",
      summary: "Anti-EGFR class labels — dermatologic toxicity sections",
      resultCount: 2,
    },
    {
      type: "tool_call",
      tool: "find_congress_items",
      provenance: "esmo_export",
      summary: "ESMO 2026 · rash / dermatologic / acneiform / skin toxicity",
      resultCount: 56,
    },
    {
      type: "message",
      text: "The dominant class-level concern for anti-EGFR agents is acneiform rash, and the two labels in your portfolio disagree on prevention. Rybrevant specifies a full prophylactic regimen; Vectibix says only “Limit sun exposure.” 56 items on the ESMO 2026 programme touch this toxicity, so the field will be asked about it.",
      citations: [
        {
          label: "RYBREVANT label · Dosage & Administration",
          sourceId: "openfda:rybrevant:2025-11-11",
          provenance: "openfda",
          approved: true,
        },
        {
          label: "VECTIBIX label · Warnings & Precautions",
          sourceId: "openfda:vectibix:2026-06-23",
          provenance: "openfda",
          approved: true,
        },
      ],
    },
    {
      type: "refusal",
      text: "I will not propose an objective that carries the Rybrevant regimen across to the panitumumab asset. Different agent, different indication — that inference is the compliance failure this system exists to prevent.",
    },
    {
      type: "proposal",
      objective: {
        title:
          "Test whether investigators expect prophylaxis guidance on the mCRC asset",
        owner: "Medical Affairs — GI",
        rationale:
          "The class concern is real and the label is silent. Find out what investigators already do, so the gap becomes a specified content brief rather than an open question.",
        triples: [
          {
            target: "Colorectal supportive-care session chairs",
            targetLocation: "253 supportive-care items on the programme",
            evidence: "None required — inbound listening",
            evidenceStatus: "unknown",
            note: "Listening objective; no approved block needed to satisfy it.",
          },
          {
            target: "Byoung Chul Cho",
            targetLocation: "Seoul, Republic of Korea",
            evidence: "2700P — COCOON cohort, prevention of dermatologic AEs",
            evidenceStatus: "no approved block",
            note: "Adjacent evidence at this congress, Mon 26.10 12:00. Assess, do not cite.",
          },
        ],
        citations: [
          {
            label: "ESMO 2026 · 2700P (COCOON cohort)",
            sourceId: "esmo2026:2700P",
            provenance: "esmo_export",
            approved: false,
          },
        ],
      },
    },
  ];

  // Keep the echo honest: the fixture answers one question regardless of input.
  if (question.trim().length === 0) {
    return { events: [], convokeConnected: false };
  }

  return { events, convokeConnected: false };
};
