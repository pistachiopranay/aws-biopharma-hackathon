import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getConference, useQuery } from "wasp/client/operations";
import { Link } from "wasp/client/router";
import { StageBar } from "../shared/components/Chrome";
import { Icon } from "../shared/components/Icon";
import type { ProposedObjective } from "./agent/contract";
import { TabBar } from "./components/TabBar";
import { MslView } from "./components/MslView";
import {
  AgendaTab,
  DebriefTab,
  GapsTab,
  LibraryTab,
  ObjectivesTab,
  PlanTab,
} from "./components/tabPanels";
import { programme } from "./programme";
import { STAGES, stageIndex } from "./stages";
import { TABS, type TabId } from "./tabs";
import { loadObjectives, objectivesStorageKey } from "./demoStorage";

/** `#gaps` deep-links straight to a tab, so a demo beat is one URL away. */
function tabFromHash(): TabId {
  const hash = window.location.hash.replace("#", "");
  const match = TABS.find((tab) => tab.id === hash);
  return match ? match.id : "objectives";
}

export const ConferencePage = () => {
  const { conferenceId } = useParams<{ conferenceId: string }>();
  const [tab, setTab] = useState<TabId>(tabFromHash);
  const resolvedConferenceId = conferenceId || "esmo-2026";
  const [objectives, setObjectives] = useState<ProposedObjective[]>(() =>
    loadObjectives(resolvedConferenceId),
  );
  const [physicianRequest, setPhysicianRequest] = useState<{
    id: string;
    name: string;
    context: string;
  }>();
  const {
    data: conference,
    isLoading,
    error,
  } = useQuery(getConference, { id: conferenceId! });

  useEffect(() => {
    window.localStorage.setItem(
      objectivesStorageKey(resolvedConferenceId),
      JSON.stringify(objectives),
    );
  }, [objectives, resolvedConferenceId]);

  if (isLoading) {
    return <p className="px-6 py-8 text-sm text-neutral-500">Loading…</p>;
  }

  if (error || !conference) {
    return (
      <p className="px-6 py-8 text-sm text-red-600">
        {error?.message ?? "No such congress."}
      </p>
    );
  }

  // Only ESMO 2026 has a programme export behind it today; everything else
  // gets an honest empty state rather than borrowed rows.
  const items = conference.name.includes("ESMO Congress 2026") ? programme : [];
  const selectTab = (next: TabId) => {
    window.location.hash = next;
    setTab(next);
  };
  const researchPhysician = (name: string, context: string) => {
    setPhysicianRequest({ id: crypto.randomUUID(), name, context });
    selectTab("msl");
  };

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-h-0 w-full flex-col overflow-hidden">
      <div className="border-hairline bg-surface flex items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100"
            aria-label="Back to the congress portfolio"
          >
            <Icon name="layers" className="size-5" />
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">
              {conference.name}
            </h1>
            <p className="text-sm text-neutral-500">
              {conference.location} · {conference.dates} · {conference.stage}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <StageBar
            reached={stageIndex(conference.stage) + 1}
            total={STAGES.length}
            label={conference.stage}
          />
        </div>
      </div>

      <TabBar active={tab} onSelect={selectTab} />

      <div
        className={
          tab === "objectives"
            ? "min-h-0 flex-1 overflow-hidden"
            : "min-h-0 flex-1 overflow-auto"
        }
      >
        {tab === "objectives" && (
          <ObjectivesTab
            objectives={objectives}
            onAccept={(objective) =>
              setObjectives((current) => [...current, objective])
            }
            onBuildPlan={() => selectTab("plan")}
          />
        )}
        {tab === "agenda" && (
          <AgendaTab items={items} onResearchPhysician={researchPhysician} />
        )}
        {tab === "plan" && (
          <PlanTab
            conferenceId={resolvedConferenceId}
            objectives={objectives}
            onCreateObjective={() => selectTab("objectives")}
            onOpenAgenda={() => selectTab("agenda")}
            onResearchPhysician={researchPhysician}
          />
        )}
        {tab === "msl" && (
          <MslView
            conferenceId={resolvedConferenceId}
            objectives={objectives}
            onOpenPlan={() => selectTab("plan")}
            physicianRequest={physicianRequest}
          />
        )}
        {tab === "library" && <LibraryTab />}
        {tab === "gaps" && <GapsTab />}
        {tab === "debrief" && (
          <DebriefTab
            conferenceId={resolvedConferenceId}
            dates={conference.dates}
          />
        )}
      </div>
    </div>
  );
};
