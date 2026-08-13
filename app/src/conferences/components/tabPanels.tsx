import { useState } from "react";
import { twJoin } from "tailwind-merge";
import { Pill, StageBar } from "../../shared/components/Chrome";
import { Icon } from "../../shared/components/Icon";
import { AgentPanel } from "../agent/AgentPanel";
import type { ProposedObjective } from "../agent/contract";
import {
  assignments,
  gaps,
  library,
  objectives as seededObjectives,
  type Objective,
  type TripleStatus,
} from "../fixture";
import type { ProgrammeItem } from "../programme";

/** Section heading plus the one-line explanation of what the tab is for. */
function TabIntro({ title, children }: { title: string; children: string }) {
  return (
    <div className="border-hairline flex flex-col gap-1 border-b px-6 py-4">
      <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
      <p className="max-w-3xl text-sm text-neutral-500">{children}</p>
    </div>
  );
}

const statusStyles: Record<TripleStatus, string> = {
  covered: "bg-brand-100 text-brand-900",
  "at-risk": "bg-amber-100 text-amber-900",
  blocked: "bg-red-100 text-red-900",
};

const statusLabels: Record<TripleStatus, string> = {
  covered: "Covered",
  "at-risk": "At risk",
  blocked: "Blocked — no evidence",
};

function StatusTag({ status }: { status: TripleStatus }) {
  return (
    <span
      className={twJoin(
        "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-medium",
        statusStyles[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

/** Objectives — the compiler's source input. */
export function ObjectivesTab() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [accepted, setAccepted] = useState<ProposedObjective[]>([]);

  const objectives = [...seededObjectives, ...accepted.map(fromProposal)];
  const triples = objectives.flatMap((objective) => objective.triples);
  const covered = triples.filter((triple) => triple.status === "covered").length;

  return (
    <div className="flex flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
      <div className="border-hairline flex items-start justify-between gap-6 border-b px-6 py-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold text-neutral-900">Objectives</h2>
          <p className="max-w-3xl text-sm text-neutral-500">
            Leadership objectives are the source this congress compiles from.
            Each one breaks into triples — objective, target person, required
            evidence block — and a triple is only coverable if an approved block
            exists.
          </p>
        </div>
        {!panelOpen && (
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="border-hairline inline-flex shrink-0 items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-50"
          >
            <Icon name="pulse" className="text-brand-600 size-4" />
            Planning assistant
          </button>
        )}
      </div>

      <div className="flex flex-col gap-4 px-6 py-4">
        {objectives.map((objective, index) => (
          <section
            key={objective.id}
            className="border-hairline rounded-lg border bg-white"
          >
            <header className="border-hairline flex items-start justify-between gap-6 border-b px-4 py-3">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-semibold text-neutral-900">
                  {index + 1}. {objective.title}
                </h3>
                <p className="max-w-3xl text-sm text-neutral-500">
                  {objective.rationale}
                </p>
              </div>
              <Pill icon="user">{objective.owner}</Pill>
            </header>

            <ul>
              {objective.triples.map((triple) => (
                <li
                  key={`${objective.id}-${triple.target}-${triple.evidence}`}
                  className="border-hairline flex items-start gap-4 border-b px-4 py-3 last:border-b-0"
                >
                  <div className="flex w-64 shrink-0 flex-col gap-1">
                    <span className="text-sm text-neutral-900">
                      {triple.target}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {triple.targetLocation}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <span className="text-sm text-neutral-900">
                      {triple.evidence}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {triple.note}
                    </span>
                  </div>
                  <StatusTag status={triple.status} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="text-sm text-neutral-500">
          {objectives.length} objectives · {triples.length} triples · {covered}{" "}
          have an approved evidence block today. Statuses are derived from
          evidence availability only — the scheduling compiler is not wired up
          yet, so nothing here accounts for time-space conflicts.
        </p>
      </div>
      </div>

      {panelOpen && (
        <AgentPanel
          onAccept={(proposal) => setAccepted((all) => [...all, proposal])}
          onClose={() => setPanelOpen(false)}
        />
      )}
    </div>
  );
}

/**
 * An assistant proposal becomes a normal objective once a human accepts it.
 * `evidenceStatus` maps onto the same three states the seeded objectives use,
 * so an accepted objective is indistinguishable from one Nadia typed herself.
 */
function fromProposal(proposal: ProposedObjective, index: number): Objective {
  return {
    id: `proposed-${index}`,
    title: proposal.title,
    owner: proposal.owner,
    rationale: proposal.rationale,
    triples: proposal.triples.map((triple) => ({
      target: triple.target,
      targetLocation: triple.targetLocation,
      evidence: triple.evidence,
      status:
        triple.evidenceStatus === "approved block exists"
          ? "covered"
          : triple.evidenceStatus === "no approved block"
            ? "blocked"
            : "at-risk",
      note: triple.note,
    })),
  };
}

/** Agenda — the programme export. */
export function AgendaTab({ items }: { items: ProgrammeItem[] }) {
  if (items.length === 0) {
    return (
      <p className="px-6 py-10 text-sm text-neutral-500">
        No programme export loaded for this congress yet. Import one to compile
        a field plan.
      </p>
    );
  }

  const covered = items.reduce((sum, item) => sum + item.covered, 0);
  const total = items.reduce((sum, item) => sum + item.total, 0);

  return (
    <>
      <table className="w-full text-left">
        <thead>
          <tr className="bg-rail text-sm text-neutral-600">
            <th className="w-[26rem] px-6 py-3 font-medium">Session</th>
            <th className="px-6 py-3 font-medium">Attributes</th>
            <th className="w-64 px-6 py-3 font-medium">Coverage</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.title}
              className="border-hairline border-b align-middle hover:bg-neutral-50"
            >
              <td className="px-6 py-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="line-clamp-2 text-sm text-neutral-900">
                    {item.title}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 text-sm text-neutral-500">
                    {item.tags.length}
                    <span className="bg-brand-600 size-2 rounded-full" />
                  </span>
                </div>
              </td>

              <td className="px-6 py-3">
                <div className="flex flex-wrap gap-1.5">
                  <Pill icon="user" tone="blue">
                    {item.speaker}
                  </Pill>
                  <Pill icon="pin">{item.room}</Pill>
                  <Pill icon="clock">
                    {item.day} · {item.time}
                  </Pill>
                  {item.tags.map((tag) => (
                    <Pill key={tag} icon="tag" tone="brand">
                      {tag}
                    </Pill>
                  ))}
                </div>
              </td>

              <td className="px-6 py-3">
                <StageBar
                  reached={item.covered}
                  total={item.total}
                  label={`${item.covered} of ${item.total} triples`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="px-6 py-4 text-sm text-neutral-500">
        {items.length} sessions · {covered} of {total} triples covered · sliced
        from the real ESMO 2026 programme export (6,804 items)
      </p>
    </>
  );
}

/** Plan — proposed assignments, and the lever that will recompile them. */
export function PlanTab() {
  return (
    <>
      <TabIntro title="Plan">
        The build output: who covers what, and which objective each assignment
        serves. Today these are hand-derived from the programme export. When the
        compiler lands, moving the headcount lever recompiles this table and
        names the objective you just gave up.
      </TabIntro>

      <div className="border-hairline flex items-center gap-6 border-b px-6 py-3">
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <Icon name="user" className="size-4 text-neutral-400" />
          Headcount
          <span className="font-semibold text-neutral-900">4</span>
        </div>
        <input
          type="range"
          min={1}
          max={6}
          defaultValue={4}
          disabled
          aria-label="Headcount (not wired up yet)"
          className="w-64 accent-brand-900"
        />
        <span className="text-xs text-neutral-500">
          Inert until the compiler computes feasible assignments.
        </span>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="bg-rail text-sm text-neutral-600">
            <th className="w-40 px-6 py-3 font-medium">Who</th>
            <th className="px-6 py-3 font-medium">Session</th>
            <th className="w-72 px-6 py-3 font-medium">Serves</th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((assignment) => (
            <tr
              key={`${assignment.person}-${assignment.session}`}
              className="border-hairline border-b hover:bg-neutral-50"
            >
              <td className="px-6 py-3 text-sm text-neutral-900">
                {assignment.person}
              </td>
              <td className="px-6 py-3">
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm text-neutral-900">
                    {assignment.session}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <Pill icon="pin">{assignment.room}</Pill>
                    <Pill icon="clock">{assignment.when}</Pill>
                  </div>
                </div>
              </td>
              <td className="px-6 py-3">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-neutral-900">
                    {assignment.objective}
                  </span>
                  <span className="text-xs text-neutral-500">
                    {assignment.rationale}
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Library — approved blocks, every one with a source anchor. */
export function LibraryTab() {
  return (
    <>
      <TabIntro title="Library">
        Approved content blocks, reuse-only. Nothing renders without a source
        anchor, and the system never writes a net-new claim. Both records below
        were pulled from openFDA and verified on 2026-08-13.
      </TabIntro>

      <div className="grid gap-3 px-6 py-4 lg:grid-cols-2">
        {library.map((block) => (
          <article
            key={block.id}
            className={twJoin(
              "flex flex-col gap-3 rounded-lg border bg-white p-4",
              block.status === "Approved"
                ? "border-hairline"
                : "border-red-200 bg-red-50/40",
            )}
          >
            <header className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-neutral-900">
                  {block.claim}
                </span>
                <span className="text-xs text-neutral-500">{block.asset}</span>
              </div>
              <span
                className={twJoin(
                  "shrink-0 rounded-md px-2 py-0.5 text-xs font-medium",
                  block.status === "Approved"
                    ? "bg-brand-100 text-brand-900"
                    : "bg-red-100 text-red-900",
                )}
              >
                {block.status}
              </span>
            </header>

            <blockquote className="border-brand-200 border-l-2 pl-3 text-sm text-neutral-700 italic">
              “{block.quote}”
            </blockquote>

            <footer className="flex flex-wrap gap-1.5">
              <Pill icon="tag">{block.anchor}</Pill>
              <Pill icon="clock">{block.effective}</Pill>
            </footer>
          </article>
        ))}
      </div>
    </>
  );
}

/** Gaps — the questions we cannot answer, and what to do about them. */
export function GapsTab() {
  return (
    <>
      <TabIntro title="Gaps">
        Questions with no approved block behind them. The correct output is “we
        don’t have this” — which becomes a content brief, not a hallucination.
      </TabIntro>

      <div className="flex flex-col gap-4 px-6 py-4">
        {gaps.map((gap) => (
          <section
            key={gap.id}
            className="border-hairline rounded-lg border bg-white"
          >
            <header className="border-hairline flex items-start justify-between gap-4 border-b px-4 py-3">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-semibold text-neutral-900">
                  {gap.question}
                </h3>
                <p className="max-w-3xl text-sm text-neutral-500">{gap.why}</p>
              </div>
              <span className="shrink-0 rounded-md bg-red-100 px-2 py-0.5 text-xs font-medium text-red-900">
                No approved answer
              </span>
            </header>

            <div className="border-hairline flex flex-col gap-2 border-b px-4 py-3">
              <span className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
                Verified absent from the {gap.asset} label
              </span>
              <div className="flex flex-wrap gap-1.5">
                {gap.absent.map((term) => (
                  <span
                    key={term}
                    className="rounded-md border border-neutral-200 px-2 py-0.5 font-mono text-xs text-neutral-600"
                  >
                    {term}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-hairline flex flex-col gap-2 border-b px-4 py-3">
              <span className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
                Adjacent evidence at this congress
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-sm text-neutral-900">
                  <span className="font-semibold">
                    {gap.adjacentEvidence.reference}
                  </span>{" "}
                  — {gap.adjacentEvidence.title}
                </span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Pill icon="user" tone="blue">
                    {gap.adjacentEvidence.presenter}
                  </Pill>
                  <Pill icon="clock">{gap.adjacentEvidence.when}</Pill>
                </div>
              </div>
              <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {gap.adjacentEvidence.caveat}
              </p>
            </div>

            <footer className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-sm text-neutral-600">{gap.action}</span>
              <button
                type="button"
                className="bg-brand-900 hover:bg-brand-800 inline-flex shrink-0 items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white"
              >
                <Icon name="plus" className="size-4" />
                Open content brief
              </button>
            </footer>
          </section>
        ))}
      </div>
    </>
  );
}

/** Debrief — post-congress attribution. Empty by design until the congress runs. */
export function DebriefTab({ dates }: { dates: string }) {
  return (
    <>
      <TabIntro title="Debrief">
        Every logged field conversation attributed back to the objective it
        served, plus the questions we could not answer — which become the next
        round of content briefs.
      </TabIntro>

      <div className="flex flex-col items-start gap-3 px-6 py-10">
        <Icon name="chart" className="size-6 text-neutral-300" />
        <p className="max-w-xl text-sm text-neutral-500">
          Nothing to debrief yet — this congress runs {dates}. Attribution fills
          in from the field log as MSLs record interactions on site.
        </p>
      </div>
    </>
  );
}
