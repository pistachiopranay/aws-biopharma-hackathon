import { useState } from "react";
import { useParams } from "react-router";
import { getConference, useQuery } from "wasp/client/operations";
import { Link } from "wasp/client/router";
import { StageBar, ToolbarButton } from "../shared/components/Chrome";
import { Icon } from "../shared/components/Icon";
import { TabBar } from "./components/TabBar";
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

/** `#gaps` deep-links straight to a tab, so a demo beat is one URL away. */
function tabFromHash(): TabId {
  const hash = window.location.hash.replace("#", "");
  const match = TABS.find((tab) => tab.id === hash);
  return match ? match.id : "objectives";
}

export const ConferencePage = () => {
  const { conferenceId } = useParams<{ conferenceId: string }>();
  const [tab, setTab] = useState<TabId>(tabFromHash);
  const {
    data: conference,
    isLoading,
    error,
  } = useQuery(getConference, { id: conferenceId! });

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

  return (
    <div className="flex w-full flex-col">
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
          <div className="flex items-center gap-1">
            <ToolbarButton icon="workflow">Workflows</ToolbarButton>
            <button
              type="button"
              className="bg-brand-900 hover:bg-brand-800 ml-2 inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white"
            >
              <Icon name="plug" className="size-4" />
              Connect with MCP
            </button>
          </div>
        </div>
      </div>

      <TabBar
        active={tab}
        onSelect={(next) => {
          window.location.hash = next;
          setTab(next);
        }}
      />

      {tab === "objectives" && <ObjectivesTab />}
      {tab === "agenda" && <AgendaTab items={items} />}
      {tab === "plan" && <PlanTab />}
      {tab === "library" && <LibraryTab />}
      {tab === "gaps" && <GapsTab />}
      {tab === "debrief" && <DebriefTab dates={conference.dates} />}
    </div>
  );
};
