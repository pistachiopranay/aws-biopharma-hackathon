import { useState } from "react";
import { twJoin } from "tailwind-merge";
import { askObjectivesAgent } from "wasp/client/operations";
import { Icon } from "../../shared/components/Icon";
import type {
  AgentEvent,
  Citation,
  ProposedObjective,
  Provenance,
} from "./contract";

const SUGGESTIONS = [
  "Find common concerns with this drug class in the literature and suggest objectives we should test.",
  "Which of our objectives are blocked by missing content rather than headcount?",
  "Who at this congress is presenting on dermatologic toxicity?",
];

const provenanceLabels: Record<Provenance, string> = {
  convoke: "Convoke",
  openfda: "openFDA",
  europepmc: "Europe PMC",
  esmo_export: "ESMO 2026",
};

interface Turn {
  question: string;
  events: AgentEvent[] | null;
}

export function AgentPanel({
  onAccept,
  onClose,
}: {
  onAccept: (objective: ProposedObjective) => void;
  onClose: () => void;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [convokeConnected, setConvokeConnected] = useState(false);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setDraft("");
    setBusy(true);
    setTurns((previous) => [...previous, { question, events: null }]);

    try {
      const response = await askObjectivesAgent({
        conferenceId: "esmo-2026",
        question,
      });

      setConvokeConnected(response.convokeConnected);
      setTurns((previous) =>
        previous.map((turn, index) =>
          index === previous.length - 1
            ? { ...turn, events: response.events }
            : turn,
        ),
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The planning agent failed.";
      setTurns((previous) =>
        previous.map((turn, index) =>
          index === previous.length - 1
            ? {
                ...turn,
                events: [
                  {
                    type: "refusal",
                    text: `Planning assistant unavailable: ${message}`,
                  },
                ],
              }
            : turn,
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="border-hairline bg-surface flex w-[26rem] shrink-0 flex-col border-l">
      <header className="border-hairline flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Icon name="pulse" className="text-brand-600 size-4" />
          <span className="text-sm font-semibold text-neutral-900">
            Planning assistant
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={twJoin(
              "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium",
              convokeConnected
                ? "bg-brand-100 text-brand-900"
                : "bg-rail text-neutral-600",
            )}
            title="Convoke MCP requires a signed-in Convoke account"
          >
            <span
              className={twJoin(
                "size-1.5 rounded-full",
                convokeConnected ? "bg-brand-600" : "bg-neutral-400",
              )}
            />
            Convoke MCP
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close planning assistant"
            className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
          >
            <Icon name="close" className="size-4" />
          </button>
        </div>
      </header>

      <p className="border-hairline bg-brand-50 text-brand-900 border-b px-4 py-2 text-xs">
        Live OpenAI agent. Convoke is used for program and catalyst context;
        publication evidence stays separately sourced and is never presented as
        approved field content.
      </p>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        {turns.length === 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-neutral-500">
              Ask about the drug class, the literature, or who is presenting.
              Anything the assistant proposes lands as a card — nothing enters
              the plan until you add it.
            </p>
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => ask(suggestion)}
                className="border-hairline rounded-lg border bg-white px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {turns.map((turn, index) => (
          <div key={index} className="flex flex-col gap-3">
            <p className="bg-ink-800 self-end rounded-lg px-3 py-2 text-sm text-white">
              {turn.question}
            </p>
            {turn.events === null ? (
              <p className="text-sm text-neutral-500">Thinking…</p>
            ) : (
              turn.events.map((event, eventIndex) => (
                <AgentEventView
                  key={eventIndex}
                  event={event}
                  onAccept={onAccept}
                />
              ))
            )}
          </div>
        ))}
      </div>

      <form
        className="border-hairline flex items-center gap-2 border-t px-4 py-3"
        onSubmit={(submitEvent) => {
          submitEvent.preventDefault();
          void ask(draft);
        }}
      >
        <input
          value={draft}
          onChange={(changeEvent) => setDraft(changeEvent.target.value)}
          placeholder="Ask the assistant…"
          className="border-hairline flex-1 rounded-md border bg-white px-3 py-2 text-sm outline-none focus:border-neutral-400"
        />
        <button
          type="submit"
          disabled={busy}
          className="bg-brand-900 hover:bg-brand-800 rounded-md px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </aside>
  );
}

function AgentEventView({
  event,
  onAccept,
}: {
  event: AgentEvent;
  onAccept: (objective: ProposedObjective) => void;
}) {
  if (event.type === "tool_call") {
    return (
      <div className="border-hairline flex items-center gap-2 rounded-md border bg-white px-2.5 py-1.5 text-xs text-neutral-600">
        <Icon name="plug" className="size-3.5 text-neutral-400" />
        <span className="font-medium text-neutral-900">
          {provenanceLabels[event.provenance]}
        </span>
        <span className="font-mono">{event.tool}</span>
        <span className="truncate text-neutral-500">{event.summary}</span>
        {event.resultCount !== undefined && (
          <span className="ml-auto shrink-0 text-neutral-500">
            {event.resultCount}
          </span>
        )}
      </div>
    );
  }

  if (event.type === "message") {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm text-neutral-800">{event.text}</p>
        {event.citations.length === 0 ? (
          <span className="text-xs text-amber-700">
            No source attached — treat as unsourced.
          </span>
        ) : (
          <div className="flex flex-col gap-1">
            {event.citations.map((citation) => (
              <CitationRow key={citation.sourceId} citation={citation} />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (event.type === "refusal") {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
        {event.text}
      </p>
    );
  }

  return <ProposalCard objective={event.objective} onAccept={onAccept} />;
}

function CitationRow({ citation }: { citation: Citation }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="border-hairline rounded border bg-white px-1.5 py-0.5 text-neutral-600">
        {provenanceLabels[citation.provenance]}
      </span>
      <span className="truncate text-neutral-600">{citation.label}</span>
      {!citation.approved && (
        <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-900">
          assess, don’t cite
        </span>
      )}
    </div>
  );
}

function ProposalCard({
  objective,
  onAccept,
}: {
  objective: ProposedObjective;
  onAccept: (objective: ProposedObjective) => void;
}) {
  const [added, setAdded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return <p className="text-xs text-neutral-500">Proposal dismissed.</p>;
  }

  return (
    <article className="border-brand-200 flex flex-col gap-3 rounded-lg border bg-white p-3">
      <header className="flex flex-col gap-1">
        <span className="text-brand-900 text-xs font-medium tracking-wide uppercase">
          Proposed objective
        </span>
        <h4 className="text-sm font-semibold text-neutral-900">
          {objective.title}
        </h4>
        <p className="text-xs text-neutral-500">{objective.rationale}</p>
      </header>

      <ul className="flex flex-col gap-2">
        {objective.triples.map((triple) => (
          <li
            key={`${triple.target}-${triple.evidence}`}
            className="border-hairline flex flex-col gap-0.5 rounded-md border px-2.5 py-2"
          >
            <span className="text-xs font-medium text-neutral-900">
              {triple.target}
            </span>
            <span className="text-xs text-neutral-500">{triple.evidence}</span>
            <span
              className={twJoin(
                "mt-1 self-start rounded px-1.5 py-0.5 text-xs",
                triple.evidenceStatus === "approved block exists"
                  ? "bg-brand-100 text-brand-900"
                  : triple.evidenceStatus === "no approved block"
                    ? "bg-red-100 text-red-900"
                    : "bg-rail text-neutral-600",
              )}
            >
              {triple.evidenceStatus}
            </span>
          </li>
        ))}
      </ul>

      {objective.citations.map((citation) => (
        <CitationRow key={citation.sourceId} citation={citation} />
      ))}

      {added ? (
        <p className="text-brand-900 text-xs font-medium">
          Added to the objectives list.
        </p>
      ) : (
        <footer className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onAccept(objective);
              setAdded(true);
            }}
            className="bg-brand-900 hover:bg-brand-800 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold text-white"
          >
            <Icon name="plus" className="size-3.5" />
            Add objective
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-md px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100"
          >
            Dismiss
          </button>
        </footer>
      )}
    </article>
  );
}
