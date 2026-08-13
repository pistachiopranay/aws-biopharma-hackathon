import { useEffect, useRef, useState } from "react";
import { twJoin } from "tailwind-merge";
import { api } from "wasp/client/api";
import convokeLogo from "../../assets/convoke-official-logo.svg";
import { Icon } from "../../shared/components/Icon";
import type {
  AgentEvent,
  AgentRequest,
  AgentResponse,
  Citation,
  ProposedObjective,
  Provenance,
} from "./contract";

const AGENT_TIMEOUT_MS = 120_000;
const DEFAULT_PANEL_WIDTH = 416;
const MIN_PANEL_WIDTH = 320;
const MAX_PANEL_WIDTH = 768;
const MIN_WORKSPACE_WIDTH = 320;

function clampPanelWidth(width: number) {
  return Math.max(
    MIN_PANEL_WIDTH,
    Math.min(width, MAX_PANEL_WIDTH, window.innerWidth - MIN_WORKSPACE_WIDTH),
  );
}

async function askObjectivesAgent(request: AgentRequest) {
  return api
    .post("/api/objectives/ask", {
      json: request,
      timeout: AGENT_TIMEOUT_MS,
    })
    .json<AgentResponse>();
}

const SUGGESTIONS = [
  {
    number: "01",
    title: "Safety understanding",
    detail: "Do clinicians understand the key anti-EGFR safety issues?",
    prompt:
      "Create an MSL objective to assess clinician understanding of anti-EGFR skin toxicity.",
  },
  {
    number: "02",
    title: "RWD resonance",
    detail: "Is the real-world evidence landing, and who should we engage?",
    prompt:
      "Create an MSL objective to test whether our recent RWD is landing with experts and who to engage next.",
  },
  {
    number: "03",
    title: "Competitor positioning",
    detail: "How are competitors framing safety support at ESMO?",
    prompt:
      "Create an MSL objective to understand how competitors are positioning safety support for EGFR therapies.",
  },
];

const provenanceLabels: Record<Provenance, string> = {
  convoke: "Convoke MCP",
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
  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());
  const [panelWidth, setPanelWidth] = useState(DEFAULT_PANEL_WIDTH);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const conversationRef = useRef<HTMLDivElement>(null);
  const conversationEndRef = useRef<HTMLDivElement>(null);
  const isNearBottom = useRef(true);
  const requestGeneration = useRef(0);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 192)}px`;
  }, [draft]);

  useEffect(() => {
    if (isNearBottom.current) {
      requestAnimationFrame(() => {
        conversationEndRef.current?.scrollIntoView({ block: "end" });
      });
      setShowJumpToLatest(false);
    } else if (turns.length > 0) {
      setShowJumpToLatest(true);
    }
  }, [turns]);

  function scrollToLatest(behavior: ScrollBehavior = "smooth") {
    isNearBottom.current = true;
    setShowJumpToLatest(false);
    conversationEndRef.current?.scrollIntoView({ behavior, block: "end" });
  }

  function startNewSession() {
    requestGeneration.current += 1;
    setSessionId(crypto.randomUUID());
    setTurns([]);
    setDraft("");
    setBusy(false);
    setConvokeConnected(false);
    isNearBottom.current = true;
    setShowJumpToLatest(false);
    requestAnimationFrame(() => textareaRef.current?.focus());
  }

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    const generation = requestGeneration.current;
    isNearBottom.current = true;
    setDraft("");
    setBusy(true);
    setTurns((previous) => [...previous, { question, events: null }]);
    requestAnimationFrame(() => scrollToLatest());

    try {
      const response = await askObjectivesAgent({
        conferenceId: "esmo-2026",
        question,
        sessionId,
      });

      if (generation !== requestGeneration.current) return;

      setConvokeConnected(response.convokeConnected);
      setTurns((previous) =>
        previous.map((turn, index) =>
          index === previous.length - 1
            ? { ...turn, events: response.events }
            : turn,
        ),
      );
    } catch (error) {
      if (generation !== requestGeneration.current) return;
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
      if (generation === requestGeneration.current) setBusy(false);
    }
  }

  return (
    <aside
      style={{ width: panelWidth }}
      className="border-hairline bg-surface relative flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-l"
    >
      <button
        type="button"
        role="separator"
        aria-label="Resize planning assistant"
        aria-orientation="vertical"
        aria-valuemin={MIN_PANEL_WIDTH}
        aria-valuemax={MAX_PANEL_WIDTH}
        aria-valuenow={panelWidth}
        title="Drag to resize the planning assistant"
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            setPanelWidth(clampPanelWidth(window.innerWidth - event.clientX));
          }
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            setPanelWidth((width) => clampPanelWidth(width + 24));
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            setPanelWidth((width) => clampPanelWidth(width - 24));
          }
        }}
        className="group absolute inset-y-0 left-0 z-10 w-3 -translate-x-1/2 cursor-col-resize touch-none outline-none"
      >
        <span className="bg-hairline group-hover:bg-brand-400 group-focus-visible:bg-brand-600 absolute inset-y-0 left-1/2 w-px transition-colors" />
      </button>
      <header className="border-hairline flex shrink-0 items-center gap-2 border-b bg-white px-3 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Icon name="pulse" className="text-brand-600 size-4 shrink-0" />
          <span className="truncate text-sm font-semibold text-neutral-900">
            Planning assistant
          </span>
        </div>
        <button
          type="button"
          onClick={startNewSession}
          className="border-hairline hover:bg-rail inline-flex shrink-0 items-center gap-1.5 rounded-md border bg-white px-2 py-1 text-xs font-medium text-neutral-700"
        >
          <Icon name="plus" className="size-3.5" />
          New session
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close planning assistant"
          className="shrink-0 rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
        >
          <Icon name="close" className="size-4" />
        </button>
      </header>

      <section className="border-hairline bg-brand-50 shrink-0 border-b px-3 py-2">
        <div className="grid grid-cols-3 gap-1.5">
          <SourceBadge
            label="Convoke MCP"
            detail={convokeConnected ? "Connected" : "Landscape"}
            active={convokeConnected || busy}
          />
          <SourceBadge
            label="Literature"
            detail="Evidence gap"
            active={busy || turns.length > 0}
          />
          <SourceBadge
            label="ESMO 2026"
            detail="Talks + people"
            active={busy || turns.length > 0}
          />
        </div>
      </section>

      <div className="relative min-h-0 flex-1">
        <div
          ref={conversationRef}
          onScroll={(event) => {
            const { scrollHeight, scrollTop, clientHeight } =
              event.currentTarget;
            const nearBottom = scrollHeight - scrollTop - clientHeight < 80;
            isNearBottom.current = nearBottom;
            if (nearBottom) setShowJumpToLatest(false);
          }}
          className="flex h-full [scrollbar-gutter:stable] flex-col gap-5 overflow-y-auto overscroll-contain px-4 py-4"
        >
          {turns.length === 0 && (
            <div className="flex flex-col gap-3 py-2">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-neutral-800">
                  Plan from evidence, not a blank page.
                </p>
                <p className="text-sm leading-5 text-neutral-500">
                  Ask about the two assets, the literature, or who is
                  presenting. Proposals stay in chat until you add them.
                </p>
              </div>
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion.number}
                  type="button"
                  onClick={() => ask(suggestion.prompt)}
                  className="border-hairline group flex items-start gap-3 rounded-xl border bg-white px-3 py-3 text-left shadow-xs transition-colors hover:border-brand-300 hover:bg-brand-50/40"
                >
                  <span className="bg-brand-50 text-brand-800 flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold group-hover:bg-brand-100">
                    {suggestion.number}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-neutral-800">
                      {suggestion.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-4 text-neutral-500">
                      {suggestion.detail}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {turns.map((turn, index) => (
            <div key={index} className="flex flex-col gap-3">
              <p className="bg-ink-800 max-w-[88%] self-end rounded-xl rounded-br-sm px-3 py-2 text-sm leading-5 whitespace-pre-wrap text-white">
                {turn.question}
              </p>
              {turn.events === null ? (
                <div className="flex items-center gap-2 px-1 text-sm text-neutral-500">
                  <span className="bg-brand-600 size-1.5 animate-pulse rounded-full" />
                  Researching with Convoke MCP, literature, and ESMO…
                </div>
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
          <div ref={conversationEndRef} aria-hidden="true" />
        </div>

        {showJumpToLatest && (
          <button
            type="button"
            onClick={() => scrollToLatest()}
            className="border-hairline absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 shadow-md hover:bg-neutral-50"
          >
            <Icon name="chevronDown" className="size-3.5" />
            Latest
          </button>
        )}
      </div>

      <form
        className="border-hairline shrink-0 border-t bg-white px-3 py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.03)]"
        onSubmit={(submitEvent) => {
          submitEvent.preventDefault();
          void ask(draft);
        }}
      >
        <div className="border-hairline rounded-xl border bg-white p-2 shadow-sm focus-within:border-neutral-400">
          <textarea
            ref={textareaRef}
            value={draft}
            rows={2}
            onChange={(changeEvent) => setDraft(changeEvent.target.value)}
            onKeyDown={(keyEvent) => {
              if (
                keyEvent.key === "Enter" &&
                !keyEvent.shiftKey &&
                !keyEvent.nativeEvent.isComposing
              ) {
                keyEvent.preventDefault();
                keyEvent.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Ask the assistant…"
            className="max-h-40 min-h-12 w-full resize-y bg-transparent px-1 py-1 text-sm leading-5 outline-none placeholder:text-neutral-400"
          />
          <div className="flex items-center justify-between gap-3 px-1 pt-1">
            <span className="text-[11px] text-neutral-400">
              Enter to send · Shift+Enter for a new line
            </span>
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="bg-brand-900 hover:bg-brand-800 shrink-0 rounded-md px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              Ask
            </button>
          </div>
        </div>
      </form>
    </aside>
  );
}

function SourceBadge({
  label,
  detail,
  active,
}: {
  label: string;
  detail: string;
  active: boolean;
}) {
  return (
    <div className="border-brand-200 rounded-md border bg-white/75 px-2 py-1.5">
      <div className="flex items-center gap-1.5">
        <span
          className={twJoin(
            "size-1.5 rounded-full",
            active ? "bg-brand-600" : "bg-neutral-300",
          )}
        />
        <span className="truncate text-[11px] font-semibold text-neutral-800">
          {label}
        </span>
      </div>
      <span className="block truncate pl-3 text-[10px] text-neutral-500">
        {detail}
      </span>
    </div>
  );
}

function objectValue(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function toolRecords(event: Extract<AgentEvent, { type: "tool_call" }>) {
  const response = objectValue(event.details?.response);
  return response && Array.isArray(response.records)
    ? response.records.map(objectValue).filter(Boolean).slice(0, 3)
    : [];
}

function ToolResultCard({
  event,
}: {
  event: Extract<AgentEvent, { type: "tool_call" }>;
}) {
  const records = toolRecords(event);
  const failed = event.details?.status === "failed";
  const isConvoke = event.provenance === "convoke";
  const isLiterature = event.provenance === "europepmc";
  const title = isConvoke
    ? "Convoke MCP"
    : isLiterature
      ? "Publication search"
      : "ESMO programme search";
  const action = isConvoke
    ? event.tool === "query_catalyst_calendar"
      ? "Catalyst Calendar"
      : "Program Tracker"
    : isLiterature
      ? "Verified literature"
      : "Talks and speakers";
  const description = isConvoke
    ? "Live context retrieved from the Convoke Knowledge Graph."
    : isLiterature
      ? "Primary publications used to define the evidence gap."
      : "Verified sessions used to build the field plan.";
  const rawDetails = JSON.stringify(
    event.details ?? {
      status: "completed",
      resultCount: event.resultCount,
    },
    null,
    2,
  );

  return (
    <details className="border-hairline group overflow-hidden rounded-xl border bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 hover:bg-neutral-50">
        <span
          className={twJoin(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            isConvoke
              ? "bg-brand-900 text-white"
              : isLiterature
                ? "bg-blue-50 text-blue-700"
                : "bg-violet-50 text-violet-700",
          )}
        >
          {isConvoke ? (
            <img
              src={convokeLogo}
              alt=""
              className="h-3.5 w-6 object-cover object-left brightness-0 invert"
            />
          ) : (
            <Icon
              name={isLiterature ? "flask" : "calendar"}
              className="size-4"
            />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-neutral-900">
            {title}
          </span>
          <span className="block truncate text-xs text-neutral-500">
            {action}
            {event.resultCount !== undefined
              ? ` · ${event.resultCount} result${event.resultCount === 1 ? "" : "s"}`
              : " · live result"}
          </span>
        </span>
        <span
          className={twJoin(
            "flex shrink-0 items-center gap-1.5 text-xs font-medium",
            failed ? "text-red-700" : "text-brand-800",
          )}
        >
          <span
            className={twJoin(
              "size-1.5 rounded-full",
              failed ? "bg-red-500" : "bg-brand-600",
            )}
          />
          {failed ? "Failed" : "Complete"}
        </span>
        <Icon
          name="chevronDown"
          className="size-4 shrink-0 text-neutral-400 transition-transform group-open:rotate-180"
        />
      </summary>

      <div className="border-hairline border-t bg-neutral-50/70 px-3 py-3">
        <p className="text-xs leading-5 text-neutral-600">
          {failed ? event.details?.error || event.summary : description}
        </p>

        {records.length > 0 && (
          <div className="mt-3 flex flex-col gap-2">
            {records.map((record, index) => {
              const recordTitle = String(
                record?.title || record?.speaker || `Result ${index + 1}`,
              );
              const recordDetail = isLiterature
                ? String(record?.finding || record?.sourceId || "")
                : [record?.speaker, record?.date, record?.time, record?.room]
                    .filter(Boolean)
                    .join(" · ");

              return (
                <div
                  key={`${recordTitle}-${index}`}
                  className="border-hairline rounded-lg border bg-white px-3 py-2.5"
                >
                  <p className="text-xs font-semibold leading-5 text-neutral-800">
                    {recordTitle}
                  </p>
                  {recordDetail && (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-neutral-500">
                      {recordDetail}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <details className="mt-3 rounded-lg bg-neutral-950 text-neutral-100">
          <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-[11px] font-medium text-neutral-300">
            View raw tool call
            <code className="max-w-[55%] truncate font-mono text-[10px] text-neutral-500">
              {event.tool}
            </code>
          </summary>
          <pre className="max-h-72 overflow-auto border-t border-white/10 px-3 py-3 font-mono text-[10px] leading-4 break-words whitespace-pre-wrap text-neutral-200">
            {rawDetails}
          </pre>
        </details>
      </div>
    </details>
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
    return <ToolResultCard event={event} />;
  }

  if (event.type === "message") {
    return (
      <div className="border-hairline flex max-w-[94%] flex-col gap-2 rounded-xl rounded-tl-sm border bg-white px-3 py-2.5 shadow-sm">
        <p className="text-sm leading-5 whitespace-pre-wrap text-neutral-800">
          {event.text}
        </p>
        {event.citations.length === 0 && event.evidenceRequired !== false && (
          <span className="text-xs text-amber-700">
            No source attached — treat as unsourced.
          </span>
        )}
        {event.citations.length > 0 && (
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
  const sourceName = provenanceLabels[citation.provenance];
  const pubmedId = citation.sourceId.match(/^PMID:(\d+)$/)?.[1];
  const content = (
    <>
      <span className="text-neutral-400">{sourceName}</span>
      <span className="text-neutral-300">·</span>
      <span className="min-w-0 flex-1 truncate text-neutral-600">
        {citation.label}
      </span>
    </>
  );

  return (
    <div className="border-hairline flex items-center gap-1.5 border-t pt-1.5 text-[11px]">
      {pubmedId ? (
        <a
          href={`https://pubmed.ncbi.nlm.nih.gov/${pubmedId}/`}
          target="_blank"
          rel="noreferrer"
          className="flex min-w-0 flex-1 items-center gap-1.5 hover:text-neutral-900"
        >
          {content}
        </a>
      ) : (
        content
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
        <p className="text-xs leading-5 text-neutral-600">
          {objective.rationale}
        </p>
      </header>

      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] font-semibold tracking-wide text-neutral-500 uppercase">
          Success looks like
        </span>
        <ul className="flex flex-col gap-1.5">
          {objective.successCriteria.map((criterion) => (
            <li
              key={criterion}
              className="flex items-start gap-2 text-xs leading-5 text-neutral-700"
            >
              <span className="bg-brand-600 mt-2 size-1.5 shrink-0 rounded-full" />
              {criterion}
            </li>
          ))}
        </ul>
      </div>

      <div className="border-hairline rounded-lg border bg-neutral-50 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-neutral-800">
            Field plan ready
          </span>
          <span className="text-xs text-neutral-500">
            {objective.missions.length} missions · {objective.resources.length}{" "}
            linked resources
          </span>
        </div>
        <ul className="mt-2 flex flex-col gap-1">
          {objective.missions.slice(0, 3).map((mission) => (
            <li
              key={`${mission.type}-${mission.title}`}
              className="truncate text-xs text-neutral-600"
            >
              {mission.type === "attend"
                ? "Attend"
                : mission.type === "conversation"
                  ? "Speak"
                  : "Debrief"}
              : {mission.title.replace(/^(Attend:|Speak with)\s*/, "")}
            </li>
          ))}
        </ul>
      </div>

      {objective.citations.map((citation) => (
        <CitationRow key={citation.sourceId} citation={citation} />
      ))}

      {added ? (
        <p className="text-brand-900 text-xs font-medium">
          Objective created. Open Plan to review the field missions.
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
            Create objective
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
