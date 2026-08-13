import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { Icon, type IconName } from "../shared/components/Icon";
import { library, type EvidenceBlock } from "./fixture";
import {
  feedbackStorageKey,
  fieldCapturesStorageKey,
  fieldContentGapsStorageKey,
  loadAssignments,
  loadFieldCaptures,
  loadFieldContentGaps,
  loadMissionFeedback,
  loadObjectives,
  mslIosStorageKey,
  type FieldCapture,
  type FieldContentGap,
} from "./demoStorage";
import { defaultAssigneeId } from "./team";

type MobileTab = "today" | "ask" | "capture" | "library";

interface FieldAssignment {
  id: string;
  type: "Session" | "Conversation" | "Debrief";
  title: string;
  subtitle: string;
  time: string;
  location: string;
  objective: string;
}

interface FieldConversation {
  id: string;
  physician: string;
  heard: string;
  question: string;
  time: string;
}

interface LibraryAnswer {
  answer: string;
  source?: EvidenceBlock;
  guarded?: boolean;
}

function missionType(type: "attend" | "conversation" | "debrief") {
  if (type === "attend") return "Session" as const;
  if (type === "conversation") return "Conversation" as const;
  return "Debrief" as const;
}

function missionTime(when?: string) {
  return when?.match(/\b\d{2}:\d{2}\b/)?.[0] || "Today";
}

function loadMayaAssignments(conferenceId: string): FieldAssignment[] {
  const objectives = loadObjectives(conferenceId);
  const assignments = loadAssignments(conferenceId);

  return objectives.flatMap((objective, objectiveIndex) =>
    objective.missions.flatMap((mission, missionIndex) => {
      const id = `${objectiveIndex}:${missionIndex}`;
      const assigneeId =
        assignments[id] || defaultAssigneeId(objective.owner, missionIndex);
      if (assigneeId !== "maya-patel") return [];
      return [
        {
          id,
          type: missionType(mission.type),
          title: mission.title,
          subtitle:
            mission.person && mission.session
              ? `${mission.person} · ${mission.session}`
              : mission.description,
          time: missionTime(mission.when),
          location: mission.room || mission.personLocation || "Field workspace",
          objective: objective.title,
        },
      ];
    }),
  );
}

const SAMPLE_QUESTIONS = [
  "What is approved for proactive skin management?",
  "What can I say about scalp care?",
  "What is approved for Vectibix prophylaxis?",
];

function answerFromApprovedLibrary(question: string): LibraryAnswer {
  const normalized = question.toLowerCase();
  const approved = library.filter((item) => item.status === "Approved");

  if (/vectibix|panitumumab/.test(normalized)) {
    return {
      answer:
        "The approved library does not contain a detailed prophylactic regimen for Vectibix. The current label block only says to limit sun exposure. Preserve the physician’s exact question and route it to Medical rather than borrowing guidance from another product.",
      source: library.find((item) => item.asset.includes("VECTIBIX")),
      guarded: true,
    };
  }

  if (/scalp|clindamycin|lotion/.test(normalized)) {
    return {
      answer:
        "For RYBREVANT, the approved label block says that after oral antibiotic treatment, antibiotic lotion is administered to the scalp for the next nine months of treatment.",
      source: approved.find((item) => item.claim.includes("scalp")),
    };
  }

  if (/hand|foot|feet|hygiene|chlorhexidine/.test(normalized)) {
    return {
      answer:
        "The approved RYBREVANT label block says to wash hands and feet with 4% chlorhexidine solution once daily.",
      source: approved.find((item) => item.claim.includes("Hand and foot")),
    };
  }

  if (/skin|rash|proactive|prophyl|antibiotic|management/.test(normalized)) {
    return {
      answer:
        "The approved RYBREVANT label block specifies an oral antibiotic beginning on Day 1 for the first 12 weeks. This answer is product-specific and should not be transferred to Vectibix or another therapy.",
      source: approved.find((item) => item.claim.includes("oral antibiotic")),
    };
  }

  return {
    answer:
      "I could not find an approved block that directly answers this question. I’ve kept the wording intact so it can be routed to Medical for review.",
    guarded: true,
  };
}

function tabIcon(tab: MobileTab): IconName {
  if (tab === "today") return "calendar";
  if (tab === "ask") return "pulse";
  if (tab === "capture") return "plus";
  return "layers";
}

function StatusBar() {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between px-6 text-[11px] font-semibold text-neutral-950">
      <span>9:41</span>
      <span className="absolute top-2 left-1/2 h-6 w-24 -translate-x-1/2 rounded-full bg-neutral-950" />
      <span
        className="flex items-center gap-1.5"
        aria-label="Wi-Fi and battery status"
      >
        <span className="flex items-end gap-px">
          <span className="h-1 w-0.5 rounded bg-neutral-950" />
          <span className="h-1.5 w-0.5 rounded bg-neutral-950" />
          <span className="h-2 w-0.5 rounded bg-neutral-950" />
        </span>
        <span className="h-2.5 w-5 rounded-[3px] border border-neutral-700 p-px">
          <span className="block h-full w-3.5 rounded-[1px] bg-neutral-950" />
        </span>
      </span>
    </div>
  );
}

function AppHeader({ onClose }: { onClose: () => void }) {
  return (
    <header className="flex shrink-0 items-center justify-between border-b border-neutral-200/80 bg-white/95 px-5 pt-2 pb-3 backdrop-blur">
      <div>
        <p className="text-[10px] font-bold tracking-[0.14em] text-emerald-700 uppercase">
          Field Signal · ESMO 2026
        </p>
        <h1 className="mt-0.5 text-[19px] font-semibold tracking-tight text-neutral-950">
          Good afternoon, Maya
        </h1>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="flex size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-600"
        aria-label="Return to congress plan"
      >
        <Icon name="close" className="size-4" />
      </button>
    </header>
  );
}

function ProgressCard({
  completed,
  total,
  objective,
}: {
  completed: number;
  total: number;
  objective: string;
}) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <section className="overflow-hidden rounded-[22px] bg-[#173f31] p-4 text-white shadow-[0_10px_30px_rgba(17,59,44,0.18)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.12em] text-white/60 uppercase">
            Objective 1 · Live
          </p>
          <h2 className="mt-1 text-[17px] leading-5 font-semibold">
            {objective || "Waiting for a field assignment"}
          </h2>
        </div>
        <div className="rounded-full bg-white/12 px-2.5 py-1 text-xs font-semibold">
          {percent}%
        </div>
      </div>
      <p className="mt-2 text-xs leading-5 text-white/70">
        Complete the assigned activity, capture exactly what you heard, and
        preserve any question the approved library cannot answer.
      </p>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-[#b9e5c9] transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-white/65">
        <span>
          {completed} of {total} assigned activities captured
        </span>
        <span>Shared live</span>
      </div>
    </section>
  );
}

function TodayScreen({
  assignments,
  completedIds,
  onOpenAsk,
  onOpenCapture,
}: {
  assignments: FieldAssignment[];
  completedIds: Set<string>;
  onOpenAsk: () => void;
  onOpenCapture: (assignment: FieldAssignment) => void;
}) {
  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      <ProgressCard
        completed={completedIds.size}
        total={assignments.length}
        objective={assignments[0]?.objective || ""}
      />

      <button
        type="button"
        onClick={onOpenAsk}
        className="flex w-full items-center gap-3 rounded-[18px] border border-emerald-200 bg-emerald-50 p-3 text-left"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
          <Icon name="pulse" className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-emerald-950">
            Ask the approved library first
          </span>
          <span className="mt-0.5 block text-[11px] leading-4 text-emerald-800/75">
            Check what is approved before a physician conversation.
          </span>
        </span>
        <span className="text-lg text-emerald-700">›</span>
      </button>

      <section>
        <div className="mb-2 flex items-end justify-between px-1">
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-neutral-400 uppercase">
              Saturday · 24 October
            </p>
            <h2 className="text-[17px] font-semibold tracking-tight text-neutral-950">
              My assignments
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700">
            {assignments.length} {assignments.length === 1 ? "activity" : "activities"}
          </span>
        </div>
        <div className="overflow-hidden rounded-[20px] border border-neutral-200 bg-white shadow-sm">
          {assignments.length === 0 ? (
            <div className="p-5 text-center">
              <p className="text-[13px] font-semibold text-neutral-900">
                No tasks assigned yet
              </p>
              <p className="mt-1 text-[11px] leading-4 text-neutral-500">
                Assign a Plan task to Maya Patel, then reopen this workspace.
              </p>
            </div>
          ) : assignments.map((assignment) => {
            const completed = completedIds.has(assignment.id);
            return (
              <button
                key={assignment.id}
                type="button"
                onClick={() => onOpenCapture(assignment)}
                className="flex w-full gap-3 border-b border-neutral-100 p-3.5 text-left last:border-0 active:bg-neutral-50"
              >
                <span className="w-10 shrink-0 pt-0.5 text-[11px] font-semibold text-neutral-500">
                  {assignment.time}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wide text-emerald-700 uppercase">
                      {assignment.type}
                    </span>
                    {completed && (
                      <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800 uppercase">
                        Captured
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-[17px] font-semibold text-neutral-900">
                    {assignment.title}
                  </span>
                  <span className="mt-1 block text-[11px] leading-4 text-neutral-500">
                    {assignment.subtitle}
                  </span>
                  <span className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-neutral-400">
                    <Icon name="pin" className="size-3" />
                    {assignment.location}
                  </span>
                </span>
                <span className="pt-5 text-lg text-neutral-300">›</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function AskScreen({
  question,
  setQuestion,
  answer,
  onAsk,
  onCapture,
}: {
  question: string;
  setQuestion: (value: string) => void;
  answer: LibraryAnswer | null;
  onAsk: (question?: string) => void;
  onCapture: () => void;
}) {
  const approvedCount = library.filter(
    (item) => item.status === "Approved",
  ).length;
  return (
    <div className="flex min-h-full flex-col px-4 pt-4 pb-6">
      <div className="rounded-[22px] bg-[#173f31] p-4 text-white">
        <div className="flex items-center justify-between">
          <span className="flex size-9 items-center justify-center rounded-full bg-white/12">
            <Icon name="pulse" className="size-[18px]" />
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white/75 uppercase">
            Approved sources only
          </span>
        </div>
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          What can I say?
        </h2>
        <p className="mt-1 text-xs leading-5 text-white/65">
          Answers are limited to {approvedCount} current, approved content
          blocks. Missing evidence is routed—not invented.
        </p>
      </div>

      <div className="mt-4 space-y-2">
        <p className="px-1 text-[10px] font-bold tracking-[0.12em] text-neutral-400 uppercase">
          Try asking
        </p>
        {SAMPLE_QUESTIONS.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setQuestion(sample);
              onAsk(sample);
            }}
            className="flex w-full items-center justify-between rounded-[15px] border border-neutral-200 bg-white px-3.5 py-3 text-left text-[12px] font-medium text-neutral-700 shadow-sm"
          >
            <span>{sample}</span>
            <span className="text-lg text-neutral-300">›</span>
          </button>
        ))}
      </div>

      {answer && (
        <section className="mt-4 rounded-[18px] border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span
              className={`flex size-7 items-center justify-center rounded-full ${answer.guarded ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}
            >
              <Icon
                name={answer.guarded ? "flask" : "layers"}
                className="size-3.5"
              />
            </span>
            <p className="text-[11px] font-bold tracking-wide text-neutral-500 uppercase">
              {answer.guarded ? "Boundary protected" : "Approved answer found"}
            </p>
          </div>
          <p className="mt-3 text-[13px] leading-5 text-neutral-800">
            {answer.answer}
          </p>
          {answer.source && (
            <div className="mt-3 rounded-xl bg-neutral-50 p-3">
              <p className="text-[10px] font-bold text-emerald-800 uppercase">
                Source
              </p>
              <p className="mt-1 text-[11px] leading-4 font-semibold text-neutral-800">
                {answer.source.asset} · {answer.source.claim}
              </p>
              <p className="mt-1 text-[10px] leading-4 text-neutral-500">
                {answer.source.anchor} · {answer.source.effective}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onCapture}
            className="mt-3 w-full rounded-xl bg-[#173f31] px-4 py-3 text-[12px] font-semibold text-white"
          >
            Capture the physician conversation
          </button>
        </section>
      )}

      <div className="mt-auto pt-5">
        <div className="flex items-end gap-2 rounded-[18px] border border-neutral-200 bg-white p-2 shadow-sm focus-within:border-emerald-500">
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            rows={2}
            placeholder="Ask the approved library…"
            className="min-h-11 flex-1 resize-none bg-transparent px-2 py-1.5 text-[13px] leading-5 outline-none placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={() => onAsk()}
            disabled={!question.trim()}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#173f31] text-white disabled:opacity-30"
            aria-label="Ask approved library"
          >
            <span className="-mt-0.5 text-xl">↑</span>
          </button>
        </div>
        <p className="mt-2 text-center text-[9px] leading-3 text-neutral-400">
          Internal field aid · verify the source before use · no cross-product
          inference
        </p>
      </div>
    </div>
  );
}

function CaptureScreen({
  assignment,
  conversations,
  onSave,
  onOpenDebrief,
}: {
  assignment: FieldAssignment;
  conversations: FieldConversation[];
  onSave: (conversation: Omit<FieldConversation, "id" | "time">) => void;
  onOpenDebrief: () => void;
}) {
  const [physician, setPhysician] = useState(
    assignment.title.replace("Speak with ", ""),
  );
  const [heard, setHeard] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [saved, setSaved] = useState(false);

  function save() {
    if (!heard.trim() && !followUp.trim()) return;
    onSave({
      physician: physician.trim() || "Physician",
      heard: heard.trim(),
      question: followUp.trim(),
    });
    setHeard("");
    setFollowUp("");
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  }

  function useDemoCapture() {
    setHeard(
      "The proactive-management concept is clear, but teams want a simple product-specific workflow they can use before the first skin event.",
    );
    setFollowUp(
      "What approved Vectibix guidance can I share on which prophylactic regimen to use and when to start it?",
    );
  }

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {saved && (
        <div className="flex items-center justify-between gap-3 rounded-[14px] bg-emerald-100 px-3 py-2.5 text-[11px] font-semibold text-emerald-900">
          <div className="flex items-center gap-2">
            <span className="flex size-5 items-center justify-center rounded-full bg-emerald-700 text-white">
              ✓
            </span>
            <span>Saved · content gap sent to leadership</span>
          </div>
          <button
            type="button"
            onClick={onOpenDebrief}
            className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-bold shadow-sm"
          >
            View debrief →
          </button>
        </div>
      )}

      <section className="rounded-[20px] bg-[#173f31] p-4 text-white">
        <p className="text-[10px] font-bold tracking-[0.12em] text-white/55 uppercase">
          Capturing against
        </p>
        <h2 className="mt-1 text-[16px] leading-5 font-semibold">
          {assignment.title}
        </h2>
        <p className="mt-2 text-[11px] leading-4 text-white/65">
          {assignment.objective}
        </p>
      </section>

      <section className="rounded-[20px] border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-emerald-50 px-3 py-2.5">
          <div>
            <p className="text-[10px] font-bold tracking-wide text-emerald-900 uppercase">
              Hackathon demo
            </p>
            <p className="mt-0.5 text-[10px] text-emerald-800/75">
              Load one believable field observation and unanswered question.
            </p>
          </div>
          <button
            type="button"
            onClick={useDemoCapture}
            className="shrink-0 rounded-lg bg-white px-2.5 py-2 text-[10px] font-bold text-emerald-900 shadow-sm"
          >
            Use demo capture
          </button>
        </div>
        <label className="block text-[11px] font-semibold text-neutral-600">
          Physician or speaker
          <input
            value={physician}
            onChange={(event) => setPhysician(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-[13px] font-medium text-neutral-900 outline-none focus:border-emerald-600"
          />
        </label>
        <label className="mt-4 block text-[11px] font-semibold text-neutral-600">
          What did you hear?
          <textarea
            value={heard}
            onChange={(event) => setHeard(event.target.value)}
            rows={4}
            placeholder="Capture the observation in their words…"
            className="mt-1.5 w-full resize-none rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-[13px] leading-5 outline-none focus:border-emerald-600"
          />
        </label>
        <label className="mt-4 block text-[11px] font-semibold text-neutral-600">
          Exact follow-up question
          <textarea
            value={followUp}
            onChange={(event) => setFollowUp(event.target.value)}
            rows={3}
            placeholder="Record the physician’s question exactly…"
            className="mt-1.5 w-full resize-none rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-[13px] leading-5 outline-none focus:border-emerald-600"
          />
        </label>
        <button
          type="button"
          onClick={save}
          disabled={!heard.trim() && !followUp.trim()}
          className="mt-4 h-12 w-full rounded-xl bg-[#173f31] text-[13px] font-semibold text-white disabled:opacity-30"
        >
          Save and update progress
        </button>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-[14px] font-semibold text-neutral-900">
            Recent captures
          </h2>
          <span className="text-[10px] font-semibold text-neutral-400">
            Synced
          </span>
        </div>
        <div className="space-y-2">
          {conversations.slice(0, 3).map((conversation) => (
            <article
              key={conversation.id}
              className="rounded-[16px] border border-neutral-200 bg-white p-3.5 shadow-sm"
            >
              <div className="flex justify-between gap-3">
                <h3 className="text-[12px] font-semibold text-neutral-900">
                  {conversation.physician}
                </h3>
                <time className="text-[10px] text-neutral-400">
                  {conversation.time}
                </time>
              </div>
              {conversation.heard && (
                <p className="mt-1.5 text-[11px] leading-4 text-neutral-600">
                  {conversation.heard}
                </p>
              )}
              {conversation.question && (
                <p className="mt-2 rounded-lg bg-emerald-50 px-2.5 py-2 text-[10px] leading-4 text-emerald-900">
                  Follow-up: {conversation.question}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function LibraryScreen({ onAsk }: { onAsk: (question: string) => void }) {
  const approved = library.filter((item) => item.status === "Approved");
  const boundaries = library.filter((item) => item.status !== "Approved");
  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      <section className="rounded-[20px] bg-[#173f31] p-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-white/55 uppercase">
              Field library
            </p>
            <h2 className="mt-1 text-xl font-semibold">Approved sources</h2>
          </div>
          <span className="flex size-11 items-center justify-center rounded-full bg-white/10 text-lg font-semibold">
            {approved.length}
          </span>
        </div>
        <p className="mt-2 text-[11px] leading-4 text-white/65">
          Current content blocks available in this personal workspace.
        </p>
      </section>

      <div className="space-y-2.5">
        {approved.map((item) => (
          <article
            key={item.id}
            className="rounded-[18px] border border-neutral-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <Icon name="layers" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-bold tracking-wide text-emerald-700 uppercase">
                    Approved
                  </span>
                  <span className="text-[9px] text-neutral-400">
                    {item.effective.replace("Effective ", "")}
                  </span>
                </div>
                <h3 className="mt-1 text-[12px] leading-4 font-semibold text-neutral-900">
                  {item.claim}
                </h3>
                <p className="mt-1 text-[10px] font-medium text-neutral-500">
                  {item.asset}
                </p>
                <p className="mt-2 line-clamp-3 text-[11px] leading-4 text-neutral-600">
                  “{item.quote}”
                </p>
                <p className="mt-2 text-[9px] font-medium text-neutral-400">
                  {item.anchor}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onAsk(`What is approved for ${item.claim.toLowerCase()}?`)
                  }
                  className="mt-3 text-[11px] font-semibold text-emerald-800"
                >
                  Ask this source →
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {boundaries.map((item) => (
        <section
          key={item.id}
          className="rounded-[18px] border border-amber-200 bg-amber-50 p-4"
        >
          <div className="flex items-center gap-2">
            <Icon name="flask" className="size-4 text-amber-800" />
            <p className="text-[10px] font-bold tracking-wide text-amber-900 uppercase">
              Known content gap
            </p>
          </div>
          <h3 className="mt-2 text-[12px] font-semibold text-amber-950">
            {item.asset} · {item.claim}
          </h3>
          <p className="mt-1 text-[11px] leading-4 text-amber-900/80">
            No detailed approved block is available. Questions are preserved and
            routed to Medical.
          </p>
        </section>
      ))}
    </div>
  );
}

function BottomNav({
  active,
  onSelect,
}: {
  active: MobileTab;
  onSelect: (tab: MobileTab) => void;
}) {
  const tabs: Array<{ id: MobileTab; label: string }> = [
    { id: "today", label: "Today" },
    { id: "ask", label: "Ask" },
    { id: "capture", label: "Capture" },
    { id: "library", label: "Library" },
  ];
  return (
    <nav
      className="shrink-0 border-t border-neutral-200 bg-white/95 px-2 pt-1.5 pb-4 backdrop-blur"
      aria-label="MSL app navigation"
    >
      <div className="grid grid-cols-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[9px] font-semibold ${active === tab.id ? "text-emerald-800" : "text-neutral-400"}`}
          >
            <Icon name={tabIcon(tab.id)} className="size-[18px]" />
            {tab.label}
          </button>
        ))}
      </div>
      <div className="mx-auto mt-1 h-1 w-28 rounded-full bg-neutral-950" />
    </nav>
  );
}

export function MslMobilePage() {
  const { conferenceId = "esmo-2026" } = useParams<{ conferenceId: string }>();
  const storageKey = mslIosStorageKey(conferenceId);
  const [assignments] = useState<FieldAssignment[]>(() =>
    loadMayaAssignments(conferenceId),
  );
  const [activeTab, setActiveTab] = useState<MobileTab>("today");
  const [selectedAssignment, setSelectedAssignment] =
    useState<FieldAssignment | null>(
      () => loadMayaAssignments(conferenceId)[0] || null,
  );
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<LibraryAnswer | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set<string>();
    try {
      const stored = JSON.parse(
        window.localStorage.getItem(storageKey) || "null",
      ) as { completedIds?: string[] } | null;
      const feedback = loadMissionFeedback(conferenceId);
      return new Set([
        ...(stored?.completedIds || []),
        ...Object.entries(feedback).flatMap(([key, value]) =>
          value.captured ? [key] : [],
        ),
      ]);
    } catch {
      return new Set<string>();
    }
  });
  const [conversations, setConversations] = useState<FieldConversation[]>(
    () => {
      if (typeof window === "undefined") return [];
      try {
        const stored = JSON.parse(
          window.localStorage.getItem(storageKey) || "null",
        ) as { conversations?: FieldConversation[] } | null;
        return stored?.conversations || [];
      } catch {
        return [];
      }
    },
  );
  const [fieldCaptures, setFieldCaptures] = useState<FieldCapture[]>(() =>
    loadFieldCaptures(conferenceId),
  );
  const [contentGaps, setContentGaps] = useState<FieldContentGap[]>(() =>
    loadFieldContentGaps(conferenceId),
  );

  useEffect(() => {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ completedIds: [...completedIds], conversations }),
    );
  }, [completedIds, conversations, storageKey]);

  useEffect(() => {
    window.localStorage.setItem(
      fieldCapturesStorageKey(conferenceId),
      JSON.stringify(fieldCaptures),
    );
  }, [conferenceId, fieldCaptures]);

  useEffect(() => {
    window.localStorage.setItem(
      fieldContentGapsStorageKey(conferenceId),
      JSON.stringify(contentGaps),
    );
  }, [conferenceId, contentGaps]);

  const completedCount = assignments.filter((assignment) =>
    completedIds.has(assignment.id),
  ).length;

  function ask(nextQuestion = question) {
    const trimmed = nextQuestion.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    setAnswer(answerFromApprovedLibrary(trimmed));
    setActiveTab("ask");
  }

  function openCapture(
    assignment = selectedAssignment || assignments[0] || null,
  ) {
    if (!assignment) {
      setActiveTab("today");
      return;
    }
    setSelectedAssignment(assignment);
    setActiveTab("capture");
  }

  function saveConversation(
    conversation: Omit<FieldConversation, "id" | "time">,
  ) {
    if (!selectedAssignment) return;
    const createdAt = new Date().toISOString();
    const response = conversation.question
      ? answerFromApprovedLibrary(conversation.question)
      : null;

    setConversations((current) => [
      { ...conversation, id: crypto.randomUUID(), time: "Just now" },
      ...current,
    ]);
    setCompletedIds((current) => new Set([...current, selectedAssignment.id]));
    setFieldCaptures((current) => [
      {
        id: crypto.randomUUID(),
        missionKey: selectedAssignment.id,
        objectiveTitle: selectedAssignment.objective,
        taskTitle: selectedAssignment.title,
        physician: conversation.physician,
        insight: conversation.heard,
        followUpQuestion: conversation.question,
        createdAt,
      },
      ...current,
    ]);

    const feedback = loadMissionFeedback(conferenceId);
    window.localStorage.setItem(
      feedbackStorageKey(conferenceId),
      JSON.stringify({
        ...feedback,
        [selectedAssignment.id]: {
          captured: true,
          note: [conversation.physician, conversation.heard]
            .filter(Boolean)
            .join(": "),
        },
      }),
    );

    if (conversation.question && response?.guarded) {
      setContentGaps((current) => {
        const withoutSameQuestion = current.filter(
          (gap) => gap.question !== conversation.question,
        );
        return [
          {
            id: crypto.randomUUID(),
            missionKey: selectedAssignment.id,
            objectiveTitle: selectedAssignment.objective,
            physician: conversation.physician,
            question: conversation.question,
            reason:
              "No approved content block directly answers the product-specific question.",
            routedTo: "Olivia Martinez · Safety & Evidence",
            createdAt,
          },
          ...withoutSameQuestion,
        ];
      });
    }

    if (conversation.question) {
      setQuestion(conversation.question);
      setAnswer(response);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#dfe4df] p-0 sm:p-6 lg:grid lg:grid-cols-[minmax(260px,420px)_430px] lg:gap-14 lg:px-12">
      <aside className="hidden max-w-[420px] lg:block">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-emerald-900 shadow-sm">
          <span className="size-2 rounded-full bg-emerald-600" />
          Field Signal · iOS workspace
        </div>
        <h2 className="mt-5 text-4xl font-semibold tracking-[-0.035em] text-[#173f31]">
          The congress plan, in every MSL’s pocket.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-6 text-neutral-600">
          Maya sees only her sessions and conversations, checks approved content
          before engaging, captures exactly what she heard, and sends objective
          progress back to leadership immediately.
        </p>
        <div className="mt-8 grid grid-cols-3 gap-2">
          {[
            [String(assignments.length), "Assigned"],
            [String(completedCount), "Captured"],
            ["Live", "Leadership"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl bg-white/65 p-3 shadow-sm">
              <p className="text-xl font-semibold text-[#173f31]">{value}</p>
              <p className="mt-0.5 text-[10px] font-semibold tracking-wide text-neutral-500 uppercase">
                {label}
              </p>
            </div>
          ))}
        </div>
        <a
          href={`/conferences/${conferenceId}#plan`}
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-900"
        >
          ← Return to leadership plan
        </a>
      </aside>

      <section
        className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#f6f7f5] sm:h-[min(900px,calc(100dvh-3rem))] sm:w-[430px] sm:rounded-[48px] sm:border-[9px] sm:border-neutral-950 sm:shadow-[0_30px_80px_rgba(20,40,27,0.28)]"
        aria-label="iOS MSL app simulation"
      >
        <StatusBar />
        <AppHeader
          onClose={() => {
            window.location.href = `/conferences/${conferenceId}#plan`;
          }}
        />
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {activeTab === "today" && (
            <TodayScreen
              assignments={assignments}
              completedIds={completedIds}
              onOpenAsk={() => setActiveTab("ask")}
              onOpenCapture={openCapture}
            />
          )}
          {activeTab === "ask" && (
            <AskScreen
              question={question}
              setQuestion={setQuestion}
              answer={answer}
              onAsk={ask}
              onCapture={() => openCapture()}
            />
          )}
          {activeTab === "capture" && selectedAssignment && (
            <CaptureScreen
              key={selectedAssignment.id}
              assignment={selectedAssignment}
              conversations={conversations}
              onSave={saveConversation}
              onOpenDebrief={() => {
                window.location.href = `/conferences/${conferenceId}#debrief`;
              }}
            />
          )}
          {activeTab === "library" && <LibraryScreen onAsk={ask} />}
        </main>
        <BottomNav
          active={activeTab}
          onSelect={(tab) =>
            tab === "capture" ? openCapture() : setActiveTab(tab)
          }
        />
      </section>
    </div>
  );
}
