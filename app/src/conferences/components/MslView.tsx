import { useEffect, useState } from "react";
import { twJoin } from "tailwind-merge";
import { api } from "wasp/client/api";
import { Pill } from "../../shared/components/Chrome";
import { Icon, type IconName } from "../../shared/components/Icon";
import type {
  ProposedObjective,
  ProposedResource,
} from "../agent/contract";
import {
  loadAssignments,
  loadMissionFeedback,
  loadMslInteractions,
  mslInteractionsStorageKey,
  type MslInteraction,
} from "../demoStorage";
import { defaultAssigneeId, DEMO_TEAM } from "../team";
import type { PhysicianProfileResponse } from "../physicianProfile/contract";

const MAYA_ID = "maya-patel";

const DEMO_ESMO_EXPERTS = [
  {
    name: "Byoung Chul Cho",
    focus: "EGFR-mutant NSCLC · adverse-event prevention",
    context:
      "ESMO 2026 COCOON cohort · prevention of dermatologic adverse events in EGFR-mutant advanced NSCLC",
  },
  {
    name: "Elena Elez Fernandez",
    focus: "GI oncology · anti-EGFR and BRAF",
    context:
      "ESMO 2026 · anti-EGFR and BRAF inhibitor combinations in metastatic colorectal cancer",
  },
  {
    name: "Fortunato Ciardiello",
    focus: "Colorectal cancer · first-line strategy",
    context:
      "ESMO 2026 · personalized first-line treatment strategies in RAS wild-type and BRAF wild-type metastatic colorectal cancer",
  },
  {
    name: "Scott Kopetz",
    focus: "GI oncology · emerging mCRC therapies",
    context:
      "ESMO 2026 · evolving therapies and antibody-drug conjugates in metastatic colorectal cancer",
  },
] as const;

interface SupportResult {
  kind: "validated" | "escalation";
  title: string;
  message: string;
  resources: ProposedResource[];
  assigneeId?: string;
}

function uniqueResources(resources: ProposedResource[]) {
  const seen = new Set<string>();
  return resources.filter((resource) => {
    const key = `${resource.type}:${resource.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function routeQuestion(
  question: string,
  resources: ProposedResource[],
): SupportResult {
  const normalized = question.toLowerCase();
  const validatedResources = resources.filter(
    (resource) => resource.type === "publication",
  );

  if (
    /competitor|positioning|share of voice|market message/.test(normalized)
  ) {
    return {
      kind: "escalation",
      title: "Route to Congress Intelligence",
      message:
        "This asks for interpretation of competitor activity. Maya can preserve the question and public observations, but the Insights team should prepare the response.",
      resources: [],
      assigneeId: "sophie-laurent",
    };
  }

  if (
    /dose|dosing|off-label|recommend|which treatment|comparative claim|switch|regimen/.test(
      normalized,
    )
  ) {
    return {
      kind: "escalation",
      title: "Medical review required",
      message:
        "This question could require product-specific or off-label interpretation. Route it for Medical review rather than answering from adjacent evidence.",
      resources: [],
      assigneeId: "olivia-martinez",
    };
  }

  if (
    /skin|rash|safety|toxicity|prevention|proactive|real-world|rwd|evidence/.test(
      normalized,
    ) &&
    validatedResources.length > 0
  ) {
    return {
      kind: "validated",
      title: "Validated research resources found",
      message:
        "These verified publications can support internal response preparation. They remain research evidence—not automatically approved HCP-facing content.",
      resources: validatedResources.slice(0, 3),
    };
  }

  return {
    kind: "escalation",
    title: "Evidence owner review needed",
    message:
      "The linked resources do not directly answer this question. Preserve the wording and route it to the Safety & Evidence lead instead of improvising a response.",
    resources: [],
    assigneeId: "olivia-martinez",
  };
}

function ResourceRow({ resource }: { resource: ProposedResource }) {
  const icon: IconName =
    resource.type === "convoke"
      ? "plug"
      : resource.type === "publication"
        ? "flask"
        : "calendar";
  const body = (
    <>
      <span className="bg-brand-50 text-brand-700 flex size-8 shrink-0 items-center justify-center rounded-lg">
        <Icon name={icon} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-xs font-semibold leading-4 text-neutral-800">
          {resource.title}
        </span>
        <span className="mt-0.5 block text-[11px] leading-4 text-neutral-500">
          {resource.detail}
        </span>
      </span>
    </>
  );
  const className =
    "border-hairline flex items-start gap-2 rounded-lg border bg-white px-3 py-2.5 text-left";

  return resource.href && resource.type === "publication" ? (
    <a
      href={resource.href}
      target="_blank"
      rel="noreferrer"
      className={`${className} hover:border-brand-300 hover:bg-brand-50/30`}
    >
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}

export function MslView({
  conferenceId,
  objectives,
  onOpenPlan,
  physicianRequest,
}: {
  conferenceId: string;
  objectives: ProposedObjective[];
  onOpenPlan: () => void;
  physicianRequest?: { id: string; name: string; context: string };
}) {
  const [assignments] = useState(() => loadAssignments(conferenceId));
  const [feedback] = useState(() => loadMissionFeedback(conferenceId));
  const [interactions, setInteractions] = useState<MslInteraction[]>(() =>
    loadMslInteractions(conferenceId),
  );
  const [physician, setPhysician] = useState("");
  const [discussion, setDiscussion] = useState("");
  const [followUpQuestion, setFollowUpQuestion] = useState("");
  const [supportQuestion, setSupportQuestion] = useState("");
  const [supportResult, setSupportResult] = useState<SupportResult | null>(null);
  const [escalated, setEscalated] = useState(false);
  const [profilePhysician, setProfilePhysician] = useState("");
  const [profileResult, setProfileResult] =
    useState<PhysicianProfileResponse | null>(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    window.localStorage.setItem(
      mslInteractionsStorageKey(conferenceId),
      JSON.stringify(interactions),
    );
  }, [conferenceId, interactions]);

  const myTasks = objectives.flatMap((objective, objectiveIndex) =>
    objective.missions.flatMap((mission, missionIndex) => {
      const key = `${objectiveIndex}:${missionIndex}`;
      const assigneeId =
        assignments[key] || defaultAssigneeId(objective.owner, missionIndex);
      return assigneeId === MAYA_ID
        ? [{ key, mission, objective, captured: feedback[key]?.captured || false }]
        : [];
    }),
  );
  const myObjectiveTitles = new Set(
    myTasks.map(({ objective }) => objective.title),
  );
  const myResources = uniqueResources(
    objectives.flatMap((objective) =>
      myObjectiveTitles.has(objective.title) ? objective.resources ?? [] : [],
    ),
  );
  const physicianOptions = [
    ...new Set(
      myTasks.flatMap(({ mission }) =>
        mission.person ? [mission.person] : [],
      ),
    ),
  ];
  const completedTasks = myTasks.filter(({ captured }) => captured).length;

  function submitInteraction() {
    if (!discussion.trim() && !followUpQuestion.trim()) return;
    const selectedPhysician = physician || physicianOptions[0] || "Physician";
    const interaction: MslInteraction = {
      id: crypto.randomUUID(),
      physician: selectedPhysician,
      discussion: discussion.trim(),
      followUpQuestion: followUpQuestion.trim(),
      createdAt: new Date().toISOString(),
    };
    setInteractions((current) => [interaction, ...current].slice(0, 8));

    if (interaction.followUpQuestion) {
      setSupportQuestion(interaction.followUpQuestion);
      setSupportResult(routeQuestion(interaction.followUpQuestion, myResources));
      setEscalated(false);
    }
    setDiscussion("");
    setFollowUpQuestion("");
  }

  function checkSupportQuestion() {
    if (!supportQuestion.trim()) return;
    setSupportResult(routeQuestion(supportQuestion, myResources));
    setEscalated(false);
  }

  async function openPhysicianProfile(name: string, context = "") {
    if (!name) return;
    setProfilePhysician(name);
    setProfileResult(null);
    setProfileError("");
    setProfileBusy(true);
    try {
      const result = await api
        .post("/api/physicians/profile", {
          json: { name, programmeContext: context },
          timeout: 120_000,
        })
        .json<PhysicianProfileResponse>();
      setProfileResult(result);
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Physician research could not complete.",
      );
    } finally {
      setProfileBusy(false);
    }
  }

  useEffect(() => {
    if (!physicianRequest) return;
    void openPhysicianProfile(
      physicianRequest.name,
      physicianRequest.context,
    );
  }, [physicianRequest?.id]);

  const maya = DEMO_TEAM.find((member) => member.id === MAYA_ID)!;
  const escalationOwner = supportResult?.assigneeId
    ? DEMO_TEAM.find((member) => member.id === supportResult.assigneeId)
    : undefined;

  return (
    <div className="min-h-full bg-neutral-50">
      <header className="border-hairline flex items-center justify-between gap-6 border-b bg-white px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="bg-brand-900 flex size-11 items-center justify-center rounded-full text-sm font-semibold text-white">
            {maya.initials}
          </span>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-brand-700 uppercase">
              My ESMO field workspace
            </p>
            <h1 className="text-lg font-semibold text-neutral-900">
              {maya.name}
            </h1>
            <p className="text-xs text-neutral-500">
              {maya.role} · {maya.focus} · {maya.region} · fictional demo team
            </p>
          </div>
        </div>
        <div className="flex items-center gap-5 text-right">
          <div>
            <p className="text-lg font-semibold text-neutral-900">
              {myTasks.length}
            </p>
            <p className="text-[11px] text-neutral-500">Assigned tasks</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-neutral-900">
              {completedTasks}
            </p>
            <p className="text-[11px] text-neutral-500">Captured</p>
          </div>
          <button
            type="button"
            onClick={onOpenPlan}
            className="border-hairline rounded-md border bg-white px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
          >
            View full plan
          </button>
          <a
            href={`/conferences/${conferenceId}/msl`}
            className="bg-brand-900 hover:bg-brand-800 rounded-md px-3 py-2 text-xs font-semibold text-white"
          >
            Open iOS workspace
          </a>
        </div>
      </header>

      <section className="border-hairline mx-6 mt-4 rounded-xl border bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-semibold text-neutral-900">
              ESMO expert profiles
            </h2>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              Demo-ready speakers from the verified ESMO programme export
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_ESMO_EXPERTS.map((expert) => (
              <button
                key={expert.name}
                type="button"
                onClick={() =>
                  openPhysicianProfile(expert.name, expert.context)
                }
                className="border-hairline hover:border-violet-300 hover:bg-violet-50 flex items-center gap-2 rounded-lg border bg-white px-2.5 py-2 text-left"
                title={`Research ${expert.name} with Bright Data`}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-700">
                  <Icon name="user" className="size-3.5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-neutral-900">
                    {expert.name}
                  </span>
                  <span className="block text-[10px] text-neutral-500">
                    {expert.focus}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {myTasks.length === 0 ? (
        <div className="m-6 max-w-2xl rounded-xl border border-dashed border-neutral-300 bg-white px-5 py-8">
          <Icon name="workflow" className="size-6 text-neutral-300" />
          <h2 className="mt-3 text-sm font-semibold text-neutral-900">
            No tasks assigned to Maya yet
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Open Plan and assign a task to Maya Patel to populate this workspace.
          </p>
          <button
            type="button"
            onClick={onOpenPlan}
            className="bg-brand-900 mt-4 rounded-md px-3 py-2 text-sm font-semibold text-white"
          >
            Open Plan
          </button>
        </div>
      ) : (
        <div className="grid gap-4 p-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="flex min-w-0 flex-col gap-4">
            <section className="border-hairline overflow-hidden rounded-xl border bg-white shadow-sm">
              <header className="border-hairline flex items-center justify-between border-b px-4 py-3">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    My tasks
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Assigned from the congress plan
                  </p>
                </div>
                <span className="text-xs font-medium text-neutral-500">
                  {completedTasks}/{myTasks.length} captured
                </span>
              </header>
              <div className="divide-hairline divide-y">
                {myTasks.map(({ key, mission, objective, captured }, index) => (
                  <article key={key} className="px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <span
                        className={twJoin(
                          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                          captured
                            ? "bg-brand-100 text-brand-900"
                            : "bg-neutral-100 text-neutral-500",
                        )}
                      >
                        {captured ? "✓" : index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                          {mission.type}
                        </span>
                        <h3 className="text-sm font-semibold text-neutral-900">
                          {mission.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-neutral-500">
                          {mission.description}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {mission.when && (
                            <Pill icon="clock">{mission.when}</Pill>
                          )}
                          {mission.room && <Pill icon="pin">{mission.room}</Pill>}
                          {mission.person && (
                            <button
                              type="button"
                              onClick={() =>
                                openPhysicianProfile(
                                  mission.person!,
                                  [
                                    mission.session,
                                    mission.title,
                                    mission.when,
                                    mission.room,
                                    mission.personLocation,
                                  ]
                                    .filter(Boolean)
                                    .join(" · "),
                                )
                              }
                              className="border-brand-200 bg-brand-50 text-brand-800 hover:border-brand-400 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-semibold"
                              title={`Research ${mission.person} with Bright Data`}
                            >
                              <Icon name="user" className="size-3" />
                              {mission.person}
                            </button>
                          )}
                        </div>
                        <p className="mt-2 text-[11px] text-neutral-400">
                          Serves: {objective.title}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="border-hairline rounded-xl border bg-white p-4 shadow-sm">
              <header>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Log a physician conversation
                </h2>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Capture what you heard and the exact follow-up question.
                </p>
              </header>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-neutral-700">
                  Physician or programme speaker
                  <select
                    value={physician}
                    onChange={(event) => setPhysician(event.target.value)}
                    className="border-hairline mt-1.5 w-full rounded-md border bg-white px-3 py-2 text-sm font-normal text-neutral-700 outline-none focus:border-neutral-400"
                  >
                    {physicianOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  {(physician || physicianOptions[0]) && (
                    <button
                      type="button"
                      onClick={() =>
                        openPhysicianProfile(physician || physicianOptions[0])
                      }
                      className="mt-1.5 text-[11px] font-semibold text-brand-800 hover:text-brand-950"
                    >
                      Research this physician with Bright Data →
                    </button>
                  )}
                </label>
                <label className="text-xs font-semibold text-neutral-700">
                  What did you discuss?
                  <textarea
                    value={discussion}
                    onChange={(event) => setDiscussion(event.target.value)}
                    rows={3}
                    placeholder="Capture the key observation…"
                    className="border-hairline mt-1.5 w-full resize-y rounded-md border px-3 py-2 text-sm font-normal leading-5 outline-none focus:border-neutral-400"
                  />
                </label>
              </div>
              <label className="mt-3 block text-xs font-semibold text-neutral-700">
                Physician follow-up question
                <textarea
                  value={followUpQuestion}
                  onChange={(event) => setFollowUpQuestion(event.target.value)}
                  rows={2}
                  placeholder="Enter the question exactly as it was asked…"
                  className="border-hairline mt-1.5 w-full resize-y rounded-md border px-3 py-2 text-sm font-normal leading-5 outline-none focus:border-neutral-400"
                />
              </label>
              <button
                type="button"
                onClick={submitInteraction}
                disabled={!discussion.trim() && !followUpQuestion.trim()}
                className="bg-brand-900 hover:bg-brand-800 mt-3 rounded-md px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                Save conversation and check follow-up
              </button>
            </section>

            {interactions.length > 0 && (
              <section className="border-hairline rounded-xl border bg-white p-4 shadow-sm">
                <h2 className="text-sm font-semibold text-neutral-900">
                  Recent conversations
                </h2>
                <div className="mt-3 flex flex-col gap-2">
                  {interactions.slice(0, 3).map((interaction) => (
                    <div
                      key={interaction.id}
                      className="border-hairline rounded-lg border px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold text-neutral-800">
                          <button
                            type="button"
                            onClick={() =>
                              openPhysicianProfile(interaction.physician)
                            }
                            className="hover:text-brand-800 hover:underline"
                          >
                            {interaction.physician}
                          </button>
                        </p>
                        <p className="text-[10px] text-neutral-400">
                          {new Date(interaction.createdAt).toLocaleTimeString(
                            [],
                            { hour: "numeric", minute: "2-digit" },
                          )}
                        </p>
                      </div>
                      {interaction.discussion && (
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-500">
                          {interaction.discussion}
                        </p>
                      )}
                      {interaction.followUpQuestion && (
                        <p className="bg-brand-50 text-brand-900 mt-2 rounded-md px-2 py-1.5 text-xs">
                          Follow-up: {interaction.followUpQuestion}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <section className="border-hairline rounded-xl border bg-white p-4 shadow-sm">
              <header className="flex items-start gap-3">
                <span className="bg-brand-900 flex size-9 shrink-0 items-center justify-center rounded-lg text-white">
                  <Icon name="pulse" className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Medical response support
                  </h2>
                  <p className="mt-0.5 text-xs leading-5 text-neutral-500">
                    Find validated research or route the question to the right
                    Northstar teammate.
                  </p>
                </div>
              </header>
              <label className="mt-4 block text-xs font-semibold text-neutral-700">
                Ask the follow-up question
                <textarea
                  value={supportQuestion}
                  onChange={(event) => setSupportQuestion(event.target.value)}
                  rows={3}
                  placeholder="For example: What evidence supports proactive management of anti-EGFR skin toxicity?"
                  className="border-hairline mt-1.5 w-full resize-y rounded-lg border px-3 py-2.5 text-sm font-normal leading-5 outline-none focus:border-neutral-400"
                />
              </label>
              <button
                type="button"
                onClick={checkSupportQuestion}
                disabled={!supportQuestion.trim()}
                className="bg-brand-900 hover:bg-brand-800 mt-3 inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                <Icon name="pulse" className="size-4" />
                Check resources
              </button>

              {supportResult && (
                <div
                  className={twJoin(
                    "mt-4 rounded-xl border p-3",
                    supportResult.kind === "validated"
                      ? "border-brand-200 bg-brand-50/50"
                      : "border-amber-200 bg-amber-50/60",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <Icon
                      name={
                        supportResult.kind === "validated" ? "flask" : "user"
                      }
                      className={twJoin(
                        "mt-0.5 size-4 shrink-0",
                        supportResult.kind === "validated"
                          ? "text-brand-700"
                          : "text-amber-700",
                      )}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-900">
                        {supportResult.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-neutral-600">
                        {supportResult.message}
                      </p>
                    </div>
                  </div>

                  {supportResult.resources.length > 0 && (
                    <div className="mt-3 flex flex-col gap-2">
                      {supportResult.resources.map((resource) => (
                        <ResourceRow
                          key={`${resource.type}-${resource.title}`}
                          resource={resource}
                        />
                      ))}
                    </div>
                  )}

                  {supportResult.kind === "validated" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSupportResult({
                          kind: "escalation",
                          title: "Optional Medical review",
                          message:
                            "Maya has relevant research, but can still request a Medical review before responding.",
                          resources: supportResult.resources,
                          assigneeId: "olivia-martinez",
                        });
                        setEscalated(false);
                      }}
                      className="mt-3 text-xs font-semibold text-brand-800 hover:text-brand-950"
                    >
                      Escalate for Medical review
                    </button>
                  ) : escalationOwner ? (
                    <button
                      type="button"
                      onClick={() => setEscalated(true)}
                      disabled={escalated}
                      className="bg-amber-900 hover:bg-amber-800 mt-3 rounded-md px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                    >
                      {escalated
                        ? `Escalation created for ${escalationOwner.name}`
                        : `Escalate to ${escalationOwner.name}`}
                    </button>
                  ) : null}
                </div>
              )}
            </section>

            <section className="border-hairline rounded-xl border bg-white p-4 shadow-sm">
              <header className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-neutral-900">
                    My linked resources
                  </h2>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Available through Maya’s assigned objectives
                  </p>
                </div>
                <span className="text-xs font-medium text-neutral-500">
                  {myResources.length}
                </span>
              </header>
              <p className="mt-3 rounded-md bg-amber-50 px-2.5 py-2 text-[11px] leading-4 text-amber-900">
                Publication and Convoke context supports internal preparation.
                Only approved Library content is HCP-ready.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                {myResources.map((resource) => (
                  <ResourceRow
                    key={`${resource.type}-${resource.title}`}
                    resource={resource}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {profilePhysician && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-neutral-950/25 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Public profile for ${profilePhysician}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setProfilePhysician("");
          }}
        >
          <aside className="flex h-full w-full max-w-xl flex-col border-l border-neutral-200 bg-neutral-50 shadow-2xl">
            <header className="border-hairline flex items-start justify-between border-b bg-white px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-50 px-2 py-1 text-[10px] font-semibold tracking-wide text-violet-800 uppercase">
                    Bright Data research
                  </span>
                  <span className="rounded-full bg-sky-50 px-2 py-1 text-[10px] font-semibold tracking-wide text-sky-800 uppercase">
                    Structured by OpenAI
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-semibold text-neutral-950">
                  {profilePhysician}
                </h2>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Public congress-preparation profile · not a CRM record
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfilePhysician("")}
                className="rounded-md p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                aria-label="Close physician profile"
              >
                <Icon name="close" className="size-4" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              {profileBusy && (
                <div className="border-hairline rounded-xl border bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="size-4 animate-spin rounded-full border-2 border-violet-200 border-t-violet-700" />
                    <div>
                      <p className="text-sm font-semibold text-neutral-900">
                        Researching public sources…
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Bright Data is searching; OpenAI will structure only the
                        returned evidence.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {profileError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                  <p className="font-semibold">Profile research failed</p>
                  <p className="mt-1 text-xs leading-5">{profileError}</p>
                </div>
              )}

              {profileResult && !profileResult.configured && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-950">
                    Physician research is not configured
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-900">
                    {profileResult.message}
                  </p>
                </div>
              )}

              {profileResult?.trace && (
                <section className="border-hairline mb-4 rounded-xl border bg-white p-3 shadow-sm">
                  <p className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                    Research trace
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    {profileResult.trace.map((step) => (
                      <div
                        key={step.label}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="font-semibold text-neutral-800">
                          {step.label}
                        </span>
                        <span className="text-right text-neutral-500">
                          {step.detail}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {profileResult?.profile && (
                <div className="flex flex-col gap-4">
                  <section className="border-hairline overflow-hidden rounded-xl border bg-white shadow-sm">
                    <div className="bg-brand-950 px-4 py-4 text-white">
                      <p className="text-base font-semibold">
                        {profileResult.profile.headline}
                      </p>
                      <p className="mt-1 text-xs text-white/65">
                        {profileResult.profile.affiliation} · {profileResult.profile.location}
                      </p>
                    </div>
                    <div className="grid gap-4 px-4 py-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                          Specialties
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {profileResult.profile.specialties.map((item) => (
                            <span
                              key={item}
                              className="rounded-full bg-neutral-100 px-2 py-1 text-[11px] font-medium text-neutral-700"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                          Clinical interests
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {profileResult.profile.clinicalInterests.map((item) => (
                            <span
                              key={item}
                              className="rounded-full bg-brand-50 px-2 py-1 text-[11px] font-medium text-brand-800"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="border-hairline rounded-xl border bg-white p-4 shadow-sm">
                    <p className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                      Why this conversation matters
                    </p>
                    <p className="mt-2 text-sm leading-6 text-neutral-700">
                      {profileResult.profile.whyRelevant}
                    </p>
                    <p className="mt-4 text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                      Suggested scientific openers
                    </p>
                    <ol className="mt-2 flex flex-col gap-2">
                      {profileResult.profile.conversationStarters.map(
                        (question, index) => (
                          <li
                            key={question}
                            className="flex gap-2 text-sm leading-5 text-neutral-700"
                          >
                            <span className="text-brand-700 font-semibold">
                              {index + 1}.
                            </span>
                            {question}
                          </li>
                        ),
                      )}
                    </ol>
                  </section>

                  <section className="border-hairline rounded-xl border bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                        Public sources
                      </p>
                      <span className="text-[11px] font-medium text-neutral-500">
                        {profileResult.sources.length} via Bright Data
                      </span>
                    </div>
                    <div className="mt-3 flex flex-col gap-2">
                      {profileResult.sources.map((source) => (
                        <a
                          key={source.url}
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="border-hairline rounded-lg border px-3 py-2.5 hover:border-violet-300 hover:bg-violet-50/30"
                        >
                          <span className="block text-xs font-semibold text-neutral-900">
                            {source.title}
                          </span>
                          <span className="mt-1 line-clamp-2 block text-[11px] leading-4 text-neutral-500">
                            {source.snippet || source.source}
                          </span>
                          <span className="mt-1 block text-[10px] font-medium text-violet-700">
                            {source.source}
                          </span>
                        </a>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-amber-950">
                        Evidence confidence: {profileResult.profile.confidence}
                      </p>
                      <span className="text-[10px] font-semibold text-amber-800 uppercase">
                        Verify before outreach
                      </span>
                    </div>
                    {profileResult.profile.caveats.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-4 text-amber-900">
                        {profileResult.profile.caveats.map((caveat) => (
                          <li key={caveat}>{caveat}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              )}

              {profileResult?.configured && !profileResult.profile && (
                <div className="border-hairline rounded-xl border bg-white p-4 text-sm text-neutral-600">
                  <p>
                    {profileResult.message || "No profile could be constructed."}
                  </p>
                  <p className="mt-3 text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                    Try another ESMO expert
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DEMO_ESMO_EXPERTS.filter(
                      (expert) => expert.name !== profilePhysician,
                    ).map((expert) => (
                      <button
                        key={expert.name}
                        type="button"
                        onClick={() =>
                          openPhysicianProfile(expert.name, expert.context)
                        }
                        className="rounded-md bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-800 hover:bg-violet-100"
                      >
                        {expert.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
