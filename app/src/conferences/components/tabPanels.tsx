import { useEffect, useState } from "react";
import { twJoin } from "tailwind-merge";
import { Pill, StageBar } from "../../shared/components/Chrome";
import { Icon, type IconName } from "../../shared/components/Icon";
import { AgentPanel } from "../agent/AgentPanel";
import type {
  ProposedObjective,
  ProposedResource,
} from "../agent/contract";
import {
  assignmentsStorageKey,
  feedbackStorageKey,
  loadAssignments,
  loadFieldCaptures,
  loadFieldContentGaps,
  loadMissionFeedback,
} from "../demoStorage";
import { gaps, library } from "../fixture";
import type { ProgrammeItem } from "../programme";
import { defaultAssigneeId, DEMO_TEAM } from "../team";

const successPresentation: {
  value: string;
  label: string;
  icon: IconName;
}[] = [
  { value: "3", label: "Conversations", icon: "user" },
  { value: "2", label: "Sessions", icon: "calendar" },
  { value: "Top 3", label: "Barriers", icon: "chart" },
];

/** Section heading plus the one-line explanation of what the tab is for. */
function TabIntro({ title, children }: { title: string; children: string }) {
  return (
    <div className="border-hairline flex flex-col gap-1 border-b px-6 py-4">
      <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
      <p className="max-w-3xl text-sm text-neutral-500">{children}</p>
    </div>
  );
}

/** Objectives — the compiler's source input. */
export function ObjectivesTab({
  objectives,
  onAccept,
  onBuildPlan,
}: {
  objectives: ProposedObjective[];
  onAccept: (objective: ProposedObjective) => void;
  onBuildPlan: () => void;
}) {
  const [panelOpen, setPanelOpen] = useState(false);

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <div className="border-hairline flex items-start justify-between gap-6 border-b px-6 py-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-neutral-900">
              Objectives
            </h2>
            <p className="max-w-3xl text-sm text-neutral-500">
              Define what the field team needs to learn. Convoke MCP,
              literature, and the verified ESMO programme provide the context;
              Plan turns an accepted objective into concrete missions.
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
          {objectives.length === 0 && (
            <div className="border-hairline flex flex-col items-start gap-3 rounded-lg border border-dashed bg-white px-5 py-8">
              <div className="bg-brand-50 text-brand-700 flex size-9 items-center justify-center rounded-lg">
                <Icon name="target" className="size-4" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Start with your first objective
                </h3>
                <p className="max-w-xl text-sm text-neutral-500">
                  The objective list is empty. Use the planning assistant to
                  research one focused learning goal, then create its field
                  plan.
                </p>
              </div>
              {!panelOpen && (
                <button
                  type="button"
                  onClick={() => setPanelOpen(true)}
                  className="bg-brand-900 hover:bg-brand-800 inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-white"
                >
                  <Icon name="pulse" className="size-4" />
                  Open planning assistant
                </button>
              )}
            </div>
          )}

          {objectives.map((objective, index) => (
            <section
              key={`${objective.title}-${index}`}
              className="border-brand-200 overflow-hidden rounded-xl border bg-white shadow-sm"
            >
              <header className="border-hairline flex items-start gap-4 border-b px-5 py-4">
                <div className="bg-brand-900 flex size-10 shrink-0 flex-col items-center justify-center rounded-lg text-white">
                  <span className="text-[9px] font-semibold tracking-wide uppercase opacity-65">
                    Obj
                  </span>
                  <span className="text-base font-semibold leading-4">
                    {index + 1}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="max-w-4xl text-base leading-6 font-semibold text-neutral-900">
                      {objective.title}
                    </h3>
                    <span className="flex shrink-0 items-center gap-1.5 text-xs text-neutral-500">
                      <Icon name="user" className="size-3.5" />
                      {objective.owner}
                    </span>
                  </div>
                  <p className="mt-2 max-w-5xl border-l-2 border-brand-200 pl-3 text-sm leading-5 text-neutral-600">
                    {objective.rationale}
                  </p>
                </div>
              </header>

              <div className="grid items-end gap-4 bg-neutral-50/60 px-5 py-4 lg:grid-cols-[1fr_auto]">
                <div className="grid gap-2 sm:grid-cols-3">
                  {objective.successCriteria.map((criterion, criterionIndex) => {
                    const presentation = successPresentation[criterionIndex];
                    return (
                      <div
                        key={criterion}
                        className="border-hairline flex items-start gap-3 rounded-lg border bg-white px-3 py-3"
                      >
                        <span className="bg-brand-50 text-brand-800 flex min-w-10 shrink-0 items-center justify-center rounded-md px-2 py-1.5 text-sm font-semibold">
                          {presentation?.value || criterionIndex + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
                            {presentation && (
                              <Icon
                                name={presentation.icon}
                                className="text-brand-600 size-3.5"
                              />
                            )}
                            {presentation?.label || "Success measure"}
                          </span>
                          <span className="mt-0.5 block text-xs leading-4 text-neutral-500">
                            {criterion}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 lg:flex-col lg:items-end lg:gap-2">
                  <span className="text-xs font-medium text-neutral-500">
                    {objective.missions.length} missions ·{" "}
                    {(objective.resources ?? []).length} linked resources
                  </span>
                  <button
                    type="button"
                    onClick={onBuildPlan}
                    className="bg-brand-900 hover:bg-brand-800 inline-flex shrink-0 items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Review field plan
                    <Icon name="chevronDown" className="size-3.5 -rotate-90" />
                  </button>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      {panelOpen && (
        <AgentPanel onAccept={onAccept} onClose={() => setPanelOpen(false)} />
      )}
    </div>
  );
}

/** Agenda — the programme export. */
export function AgendaTab({
  items,
  onResearchPhysician,
}: {
  items: ProgrammeItem[];
  onResearchPhysician: (name: string, context: string) => void;
}) {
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
                  <button
                    type="button"
                    onClick={() =>
                      onResearchPhysician(
                        item.speaker,
                        [item.title, item.session, item.location, item.day, item.time]
                          .filter(Boolean)
                          .join(" · "),
                      )
                    }
                    className="border-sky-200 bg-sky-50 text-sky-800 hover:border-sky-400 hover:bg-sky-100 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium"
                    title={`Research ${item.speaker} with Bright Data`}
                  >
                    <Icon name="user" className="size-3" />
                    {item.speaker}
                  </button>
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

function PlanResource({
  resource,
  onOpenAgenda,
}: {
  resource: ProposedResource;
  onOpenAgenda: () => void;
}) {
  const icon: IconName =
    resource.type === "convoke"
      ? "plug"
      : resource.type === "publication"
        ? "flask"
        : "calendar";
  const content = (
    <>
      <span className="bg-brand-50 text-brand-700 flex size-8 shrink-0 items-center justify-center rounded-lg">
        <Icon name={icon} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-1 block text-xs font-semibold text-neutral-800">
          {resource.title}
        </span>
        <span className="line-clamp-1 mt-0.5 block text-[11px] text-neutral-500">
          {resource.detail}
        </span>
      </span>
    </>
  );

  const className =
    "border-hairline flex min-w-0 items-center gap-2 rounded-lg border bg-white px-2.5 py-2 text-left hover:border-brand-300 hover:bg-brand-50/30";

  if (resource.type === "session") {
    return (
      <button type="button" onClick={onOpenAgenda} className={className}>
        {content}
      </button>
    );
  }

  if (resource.href) {
    return (
      <a
        href={resource.href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }

  return <div className={className}>{content}</div>;
}

/** Plan — missions, linked evidence, and field feedback for each objective. */
export function PlanTab({
  conferenceId,
  objectives,
  onCreateObjective,
  onOpenAgenda,
  onResearchPhysician,
}: {
  conferenceId: string;
  objectives: ProposedObjective[];
  onCreateObjective: () => void;
  onOpenAgenda: () => void;
  onResearchPhysician: (name: string, context: string) => void;
}) {
  const [feedback, setFeedback] = useState(() =>
    loadMissionFeedback(conferenceId),
  );
  const [assignments, setAssignments] = useState(() =>
    loadAssignments(conferenceId),
  );

  useEffect(() => {
    window.localStorage.setItem(
      feedbackStorageKey(conferenceId),
      JSON.stringify(feedback),
    );
  }, [conferenceId, feedback]);

  useEffect(() => {
    window.localStorage.setItem(
      assignmentsStorageKey(conferenceId),
      JSON.stringify(assignments),
    );
  }, [assignments, conferenceId]);

  function updateFeedback(
    key: string,
    update: Partial<{ note: string; captured: boolean }>,
  ) {
    setFeedback((current) => ({
      ...current,
      [key]: {
        note: current[key]?.note || "",
        captured: current[key]?.captured || false,
        ...update,
      },
    }));
  }

  const mayaTaskCount = objectives.reduce(
    (total, objective, objectiveIndex) =>
      total +
      objective.missions.filter((_, missionIndex) => {
        const key = `${objectiveIndex}:${missionIndex}`;
        return (
          assignments[key] ||
          defaultAssigneeId(objective.owner, missionIndex)
        ) === "maya-patel";
      }).length,
    0,
  );

  return (
    <>
      <TabIntro title="Plan">
        The practical field plan: attend the relevant talk, speak with the
        identified experts, ask consistent questions, and bring the learning
        back to the team.
      </TabIntro>

      {objectives.length === 0 ? (
        <div className="m-6 flex max-w-2xl flex-col items-start gap-3 rounded-lg border border-dashed border-neutral-300 bg-white px-5 py-8">
          <div className="bg-brand-50 text-brand-700 flex size-9 items-center justify-center rounded-lg">
            <Icon name="workflow" className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-neutral-900">
              Create an objective first
            </h3>
            <p className="mt-1 text-sm text-neutral-500">
              The assistant will research the landscape, evidence gap, and ESMO
              programme before generating this plan.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateObjective}
            className="bg-brand-900 hover:bg-brand-800 rounded-md px-3 py-2 text-sm font-semibold text-white"
          >
            Create objective
          </button>
        </div>
      ) : (
        <div className="px-6 py-4">
          {mayaTaskCount > 0 && (
            <div className="mb-3 flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-emerald-800 text-xs font-semibold text-white">
                  MP
                </span>
                <div>
                  <p className="text-sm font-semibold text-emerald-950">
                    Maya Patel has {mayaTaskCount} live {mayaTaskCount === 1 ? "task" : "tasks"}
                  </p>
                  <p className="text-xs text-emerald-800/75">
                    Her iOS workspace reads directly from this plan.
                  </p>
                </div>
              </div>
              <a
                href={`/conferences/${conferenceId}/msl`}
                className="shrink-0 rounded-md bg-emerald-900 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Open Maya’s iOS app →
              </a>
            </div>
          )}
          <div className="border-hairline overflow-x-auto rounded-xl border bg-white shadow-sm">
            <table className="w-full min-w-[900px] table-fixed text-left">
              <thead>
                <tr className="border-hairline border-b bg-neutral-50 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                  <th className="w-[32%] px-4 py-3">Objective</th>
                  <th className="w-[48%] px-4 py-3">Task</th>
                  <th className="w-[20%] px-4 py-3">Assignee</th>
                </tr>
              </thead>
              <tbody>
                {objectives.flatMap((objective, objectiveIndex) => {
                  const resources = objective.resources ?? [];
                  const captured = objective.missions.filter(
                    (_, missionIndex) =>
                      Boolean(
                        feedback[`${objectiveIndex}:${missionIndex}`]?.captured,
                      ),
                  ).length;

                  return objective.missions.map((mission, missionIndex) => {
                    const key = `${objectiveIndex}:${missionIndex}`;
                    const missionFeedback = feedback[key] || {
                      note: "",
                      captured: false,
                    };
                    const assigneeId =
                      assignments[key] ||
                      defaultAssigneeId(objective.owner, missionIndex);
                    const assignee =
                      DEMO_TEAM.find((member) => member.id === assigneeId) ||
                      DEMO_TEAM[0];

                    return (
                      <tr
                        key={`${objective.title}-${mission.type}-${mission.title}`}
                        className="border-hairline border-b align-top last:border-b-0 hover:bg-neutral-50/40"
                      >
                        {missionIndex === 0 && (
                          <td
                            rowSpan={objective.missions.length}
                            className="border-hairline border-r px-4 py-4"
                          >
                            <div className="flex items-start gap-3">
                              <span className="bg-brand-900 flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white">
                                {objectiveIndex + 1}
                              </span>
                              <div className="min-w-0">
                                <h2 className="text-sm leading-5 font-semibold text-neutral-900">
                                  {objective.title}
                                </h2>
                                <p className="mt-2 text-xs text-neutral-500">
                                  {captured} of {objective.missions.length} tasks
                                  captured
                                </p>
                              </div>
                            </div>

                            {resources.length > 0 && (
                              <details className="border-hairline mt-4 rounded-lg border bg-neutral-50 px-3 py-2">
                                <summary className="cursor-pointer text-xs font-semibold text-neutral-700">
                                  Linked research ({resources.length})
                                </summary>
                                <div className="mt-2 flex flex-col gap-2">
                                  {resources.map((resource) => (
                                    <PlanResource
                                      key={`${resource.type}-${resource.title}`}
                                      resource={resource}
                                      onOpenAgenda={onOpenAgenda}
                                    />
                                  ))}
                                </div>
                              </details>
                            )}
                          </td>
                        )}

                        <td className="px-4 py-4">
                          <div className="flex items-start gap-3">
                            <span
                              className={twJoin(
                                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                                missionFeedback.captured
                                  ? "bg-brand-100 text-brand-900"
                                  : "bg-neutral-100 text-neutral-500",
                              )}
                            >
                              {missionFeedback.captured ? "✓" : missionIndex + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                                {mission.type}
                              </span>
                              <h3 className="text-sm font-semibold text-neutral-900">
                                {mission.title}
                              </h3>
                              <p className="mt-1 text-xs leading-5 text-neutral-500">
                                {mission.description}
                              </p>

                              {(mission.person || mission.when || mission.room) && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {mission.person && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onResearchPhysician(
                                          mission.person!,
                                          [
                                            mission.title,
                                            mission.session,
                                            mission.personLocation,
                                            mission.when,
                                            mission.room,
                                          ]
                                            .filter(Boolean)
                                            .join(" · "),
                                        )
                                      }
                                      className="border-sky-200 bg-sky-50 text-sky-800 hover:border-sky-400 hover:bg-sky-100 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium"
                                      title={`Research ${mission.person} with Bright Data`}
                                    >
                                      <Icon name="user" className="size-3" />
                                      Target: {mission.person}
                                    </button>
                                  )}
                                  {mission.when && (
                                    <Pill icon="clock">{mission.when}</Pill>
                                  )}
                                  {mission.room && (
                                    <Pill icon="pin">{mission.room}</Pill>
                                  )}
                                </div>
                              )}

                              <details className="border-hairline mt-3 rounded-lg border bg-neutral-50 px-3 py-2">
                                <summary className="cursor-pointer text-xs font-medium text-neutral-700">
                                  Questions and feedback
                                </summary>
                                {mission.questions.length > 0 && (
                                  <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-5 text-neutral-600">
                                    {mission.questions.map((question) => (
                                      <li key={question}>{question}</li>
                                    ))}
                                  </ol>
                                )}
                                <label className="mt-3 block text-[11px] font-semibold text-neutral-700">
                                  What did we learn?
                                  <textarea
                                    value={missionFeedback.note}
                                    onChange={(event) =>
                                      updateFeedback(key, {
                                        note: event.target.value,
                                      })
                                    }
                                    rows={2}
                                    placeholder="Add the key observation or feedback…"
                                    className="border-hairline mt-1.5 w-full resize-y rounded-md border bg-white px-2.5 py-2 text-xs leading-4 font-normal outline-none focus:border-neutral-400"
                                  />
                                </label>
                                <button
                                  type="button"
                                  aria-pressed={missionFeedback.captured}
                                  onClick={() =>
                                    updateFeedback(key, {
                                      captured: !missionFeedback.captured,
                                    })
                                  }
                                  className={twJoin(
                                    "mt-2 rounded-md px-2.5 py-1.5 text-xs font-semibold",
                                    missionFeedback.captured
                                      ? "bg-brand-100 text-brand-900"
                                      : "bg-brand-900 text-white hover:bg-brand-800",
                                  )}
                                >
                                  {missionFeedback.captured
                                    ? "Feedback captured"
                                    : "Mark feedback captured"}
                                </button>
                              </details>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-start gap-2.5">
                            <span className="bg-brand-900 flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white">
                              {assignee.initials}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-neutral-800">
                                {assignee.name}
                              </p>
                              <p className="mt-0.5 text-[11px] leading-4 text-neutral-500">
                                {assignee.role} · {assignee.focus}
                              </p>
                              <p className="text-[11px] text-neutral-400">
                                {assignee.region} · fictional demo team
                              </p>
                              <label className="mt-2 block text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                                Assign to
                                <select
                                  value={assigneeId}
                                  onChange={(event) =>
                                    setAssignments((current) => ({
                                      ...current,
                                      [key]: event.target.value,
                                    }))
                                  }
                                  className="border-hairline mt-1 w-full rounded-md border bg-white px-2 py-1.5 text-xs font-normal tracking-normal text-neutral-700 normal-case outline-none focus:border-neutral-400"
                                >
                                  {DEMO_TEAM.map((member) => (
                                    <option key={member.id} value={member.id}>
                                      {member.name} — {member.focus}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  });
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

type LibraryKind = "Approved content" | "Publication" | "Case study";

interface LibraryRecord {
  id: string;
  kind: LibraryKind;
  title: string;
  detail: string;
  source: string;
  updated: string;
  status: "HCP-ready" | "Evidence only" | "Internal learning";
  topic: string;
}

const publicationRecords: LibraryRecord[] = [
  {
    id: "pub-stepp",
    kind: "Publication",
    title: "STEPP: pre-emptive skin treatment with panitumumab",
    detail:
      "Randomized phase II evidence on pre-emptive versus reactive management of dermatologic toxicity.",
    source: "Journal of Clinical Oncology · 2010",
    updated: "Reviewed 12 Aug 2026",
    status: "Evidence only",
    topic: "Vectibix · Skin toxicity",
  },
  {
    id: "pub-guidelines",
    kind: "Publication",
    title: "Clinical practice guidelines for EGFR inhibitor skin toxicities",
    detail:
      "Supportive-care recommendations used to prepare scientific exchange and identify implementation questions.",
    source: "Supportive Care in Cancer · Guideline",
    updated: "Reviewed 11 Aug 2026",
    status: "Evidence only",
    topic: "EGFR class · Supportive care",
  },
  {
    id: "pub-management",
    kind: "Publication",
    title: "Management of skin toxicities during panitumumab treatment",
    detail:
      "Practical evidence review covering recognition, management, and care-team coordination.",
    source: "Peer-reviewed literature · Evidence review",
    updated: "Reviewed 10 Aug 2026",
    status: "Evidence only",
    topic: "Vectibix · Care pathways",
  },
];

const caseStudyRecords: LibraryRecord[] = [
  {
    id: "case-derm-pathway",
    kind: "Case study",
    title: "Dermatology referral pathway at a regional cancer center",
    detail:
      "Internal example of how an oncology team operationalized early triage, nurse education, and dermatology referral.",
    source: "Medical Affairs case library · Demo record",
    updated: "Added 08 Aug 2026",
    status: "Internal learning",
    topic: "Care pathway · Implementation",
  },
  {
    id: "case-rwd-feedback",
    kind: "Case study",
    title: "RWD evidence discussion: field feedback summary",
    detail:
      "De-identified discussion themes showing which real-world evidence messages prompted follow-up questions from KOLs.",
    source: "Field insights repository · Demo record",
    updated: "Added 05 Aug 2026",
    status: "Internal learning",
    topic: "RWD · Message resonance",
  },
];

const approvedContentRecords: LibraryRecord[] = library
  .filter((block) => block.status === "Approved")
  .map((block) => ({
    id: block.id,
    kind: "Approved content" as const,
    title: block.claim,
    detail: block.quote,
    source: `${block.asset} · ${block.anchor}`,
    updated: block.effective,
    status: "HCP-ready" as const,
    topic: "Approved response · Dermatologic toxicity",
  }));

const libraryRecords = [
  ...approvedContentRecords,
  ...publicationRecords,
  ...caseStudyRecords,
];

const libraryFilters = [
  "All",
  "Approved content",
  "Publication",
  "Case study",
] as const;

/** Library — the team's approved assets and reference evidence, with provenance. */
export function LibraryTab() {
  const [activeFilter, setActiveFilter] = useState<
    (typeof libraryFilters)[number]
  >("All");
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRecords = libraryRecords.filter((record) => {
    const matchesFilter =
      activeFilter === "All" || record.kind === activeFilter;
    const matchesQuery =
      normalizedQuery.length === 0 ||
      [record.title, record.detail, record.source, record.topic]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    return matchesFilter && matchesQuery;
  });

  const kindPresentation: Record<
    LibraryKind,
    { icon: IconName; className: string }
  > = {
    "Approved content": {
      icon: "plug",
      className: "bg-emerald-50 text-emerald-800",
    },
    Publication: {
      icon: "flask",
      className: "bg-sky-50 text-sky-800",
    },
    "Case study": {
      icon: "user",
      className: "bg-violet-50 text-violet-800",
    },
  };

  return (
    <>
      <TabIntro title="Library">
        One place for the publications, field case studies, and approved content
        the Medical Affairs team can use to prepare for ESMO.
      </TabIntro>

      <div className="flex flex-col gap-4 px-6 py-5">
        <section className="border-brand-200 bg-brand-50/50 flex flex-col gap-4 rounded-xl border px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="bg-brand-900 flex size-10 shrink-0 items-center justify-center rounded-lg text-white">
              <Icon name="layers" className="size-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Medical Affairs content library
                </h3>
                <span className="rounded-full border border-brand-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-brand-800">
                  Demo connection
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm leading-5 text-neutral-600">
                Approved assets are shown as a sample sync from Veeva
                PromoMats. Publications and case studies remain reference
                evidence until an approved content block exists.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-lg border border-brand-100 bg-white px-3 py-2.5">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>
            <div>
              <p className="text-xs font-semibold text-neutral-900">
                Veeva PromoMats · demo sync
              </p>
              <p className="text-[11px] text-neutral-500">
                Sample data refreshed today
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["3", "Approved assets", "HCP-ready"],
            ["3", "Publications", "Evidence reference"],
            ["2", "Case studies", "Internal learning"],
          ].map(([value, label, note]) => (
            <div
              key={label}
              className="border-hairline flex items-center gap-3 rounded-lg border bg-white px-4 py-3"
            >
              <span className="text-2xl font-semibold tracking-tight text-neutral-900">
                {value}
              </span>
              <span>
                <span className="block text-xs font-semibold text-neutral-800">
                  {label}
                </span>
                <span className="block text-[11px] text-neutral-500">
                  {note}
                </span>
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1 rounded-lg bg-neutral-100 p-1">
            {libraryFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={twJoin(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  activeFilter === filter
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-800",
                )}
              >
                {filter}
              </button>
            ))}
          </div>
          <label className="border-hairline flex min-w-72 items-center gap-2 rounded-lg border bg-white px-3 py-2">
            <Icon name="target" className="size-3.5 text-neutral-400" />
            <span className="sr-only">Search content library</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, topic, or asset"
              className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
            />
          </label>
        </div>

        <section className="border-hairline overflow-hidden rounded-xl border bg-white">
          <div className="grid grid-cols-[minmax(0,1fr)_9rem_10rem] gap-4 border-b border-neutral-200 bg-neutral-50 px-4 py-2.5 text-[11px] font-semibold tracking-wide text-neutral-500 uppercase max-md:hidden">
            <span>Content</span>
            <span>Use</span>
            <span>Updated</span>
          </div>
          {visibleRecords.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-neutral-500">
              No library items match this search.
            </div>
          ) : (
            visibleRecords.map((record) => {
              const presentation = kindPresentation[record.kind];
              return (
                <article
                  key={record.id}
                  className="grid gap-4 border-b border-neutral-100 px-4 py-4 last:border-b-0 hover:bg-neutral-50/70 md:grid-cols-[minmax(0,1fr)_9rem_10rem]"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={twJoin(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg",
                        presentation.className,
                      )}
                    >
                      <Icon name={presentation.icon} className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
                          {record.kind}
                        </span>
                        <span className="text-neutral-300">·</span>
                        <span className="text-[11px] text-neutral-500">
                          {record.topic}
                        </span>
                      </div>
                      <h3 className="mt-0.5 text-sm font-semibold text-neutral-900">
                        {record.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 max-w-3xl text-xs leading-5 text-neutral-600">
                        {record.detail}
                      </p>
                      <p className="mt-1.5 text-[11px] text-neutral-400">
                        {record.source}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start md:pt-1">
                    <span
                      className={twJoin(
                        "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                        record.status === "HCP-ready"
                          ? "bg-emerald-100 text-emerald-900"
                          : record.status === "Evidence only"
                            ? "bg-sky-100 text-sky-900"
                            : "bg-violet-100 text-violet-900",
                      )}
                    >
                      {record.status}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 md:pt-1">
                    {record.updated}
                  </p>
                </article>
              );
            })
          )}
        </section>

        <p className="text-xs leading-5 text-neutral-500">
          Demo note: this prototype does not connect to a live Veeva tenant.
          The PromoMats status and asset metadata above are representative
          sample records for the congress-planning workflow.
        </p>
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
export function DebriefTab({
  conferenceId,
  dates,
}: {
  conferenceId: string;
  dates: string;
}) {
  const [captures] = useState(() => loadFieldCaptures(conferenceId));
  const [contentGaps] = useState(() => loadFieldContentGaps(conferenceId));
  const [briefCreated, setBriefCreated] = useState(false);
  const latestCapture = captures[0];
  const latestGap = contentGaps[0];

  return (
    <>
      <TabIntro title="Debrief">
        Every logged field conversation attributed back to the objective it
        served, plus the questions we could not answer — which become the next
        round of content briefs.
      </TabIntro>

      {captures.length === 0 ? (
        <div className="flex flex-col items-start gap-3 px-6 py-10">
          <Icon name="chart" className="size-6 text-neutral-300" />
          <p className="max-w-xl text-sm text-neutral-500">
            Nothing to debrief yet — this congress runs {dates}. Assign a Plan
            task to Maya, open her iOS workspace, and save a field capture.
          </p>
        </div>
      ) : (
        <div className="space-y-4 px-6 py-5">
          <section className="grid overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm md:grid-cols-3">
            {[
              ["1", "Plan task", "Assigned to Maya Patel"],
              [String(captures.length), "Field capture", "Synced from iOS"],
              [String(contentGaps.length), "Content gap", "Needs Medical action"],
            ].map(([value, label, detail], index) => (
              <div
                key={label}
                className={twJoin(
                  "px-4 py-4",
                  index < 2 && "border-b border-neutral-200 md:border-r md:border-b-0",
                )}
              >
                <p className="text-2xl font-semibold text-neutral-950">{value}</p>
                <p className="mt-1 text-xs font-semibold text-neutral-800">
                  {label}
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-500">{detail}</p>
              </div>
            ))}
          </section>

          <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
            <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
              <header className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-wide text-brand-700 uppercase">
                    Field insight received
                  </p>
                  <h2 className="mt-0.5 text-sm font-semibold text-neutral-900">
                    {latestCapture.taskTitle}
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-900 uppercase">
                  Completed
                </span>
              </header>
              <div className="p-4">
                <p className="text-xs font-semibold text-neutral-500">
                  Objective
                </p>
                <p className="mt-1 text-sm leading-5 font-medium text-neutral-900">
                  {latestCapture.objectiveTitle}
                </p>
                <div className="mt-4 rounded-lg bg-neutral-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-neutral-800">
                      Maya Patel → {latestCapture.physician}
                    </p>
                    <p className="text-[10px] text-neutral-400">Just now</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-neutral-700">
                    “{latestCapture.insight}”
                  </p>
                </div>
                <p className="mt-4 text-xs font-semibold text-neutral-500">
                  Follow-up captured verbatim
                </p>
                <p className="mt-1 rounded-lg border border-neutral-200 px-3 py-2.5 text-sm leading-5 text-neutral-800">
                  {latestCapture.followUpQuestion || "No follow-up question recorded."}
                </p>
              </div>
            </section>

            {latestGap ? (
              <section className="overflow-hidden rounded-xl border border-amber-300 bg-amber-50 shadow-sm">
                <header className="flex items-start justify-between gap-3 border-b border-amber-200 px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-200 text-amber-900">
                      <Icon name="flask" className="size-4" />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold tracking-wide text-amber-800 uppercase">
                        New content gap
                      </p>
                      <h2 className="mt-0.5 text-sm font-semibold text-amber-950">
                        Approved library could not answer
                      </h2>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-200 px-2 py-1 text-[10px] font-semibold text-amber-900 uppercase">
                    Needs action
                  </span>
                </header>
                <div className="p-4">
                  <p className="text-sm leading-6 font-medium text-amber-950">
                    “{latestGap.question}”
                  </p>
                  <p className="mt-3 text-xs leading-5 text-amber-900/80">
                    {latestGap.reason}
                  </p>
                  <div className="mt-4 rounded-lg border border-amber-200 bg-white/70 px-3 py-2.5">
                    <p className="text-[10px] font-semibold tracking-wide text-amber-800 uppercase">
                      Routed to
                    </p>
                    <p className="mt-1 text-xs font-semibold text-amber-950">
                      {latestGap.routedTo}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBriefCreated(true)}
                    className={twJoin(
                      "mt-4 w-full rounded-md px-3 py-2.5 text-xs font-semibold",
                      briefCreated
                        ? "border border-amber-300 bg-white text-amber-950"
                        : "bg-amber-900 text-white hover:bg-amber-800",
                    )}
                  >
                    {briefCreated
                      ? "✓ Content brief created for Olivia"
                      : "Create content brief →"}
                  </button>
                </div>
              </section>
            ) : (
              <section className="rounded-xl border border-dashed border-neutral-300 bg-white p-5">
                <p className="text-sm font-semibold text-neutral-900">
                  No content gap identified
                </p>
                <p className="mt-1 text-xs leading-5 text-neutral-500">
                  The captured question was answerable from the approved library.
                </p>
              </section>
            )}
          </div>
        </div>
      )}
    </>
  );
}
