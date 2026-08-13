import { useParams } from "react-router";
import { getConference, useQuery } from "wasp/client/operations";
import { Link } from "wasp/client/router";
import {
  FilterChip,
  Pill,
  StageBar,
  ToolbarButton,
} from "../shared/components/Chrome";
import { Icon } from "../shared/components/Icon";
import { programme } from "./programme";
import { STAGES, stageIndex } from "./stages";

export const ConferencePage = () => {
  const { conferenceId } = useParams<{ conferenceId: string }>();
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
  const covered = items.reduce((sum, item) => sum + item.covered, 0);
  const total = items.reduce((sum, item) => sum + item.total, 0);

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
              {conference.name} · Field plan
            </h1>
            <p className="text-sm text-neutral-500">
              {conference.location} · {conference.dates} · {conference.stage}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <ToolbarButton icon="chart">Visualizations</ToolbarButton>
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

      <div className="flex flex-wrap items-center gap-2 px-6 py-3">
        <FilterChip icon="pulse" field="Objective" value="BRAF mCRC" />
        <FilterChip icon="flask" field="Evidence" value="Approved" />
        <button
          type="button"
          aria-label="Add filter"
          className="rounded-lg border border-dashed border-neutral-300 p-2 text-neutral-500 hover:bg-neutral-100"
        >
          <Icon name="plus" className="size-4" />
        </button>
        <div className="ml-auto">
          <StageBar
            reached={stageIndex(conference.stage) + 1}
            total={STAGES.length}
            label={conference.stage}
          />
        </div>
      </div>

      {items.length === 0 ? (
        <p className="border-hairline border-t px-6 py-10 text-sm text-neutral-500">
          No programme export loaded for this congress yet. Import one to compile
          a field plan.
        </p>
      ) : (
        <>
          <table className="border-hairline w-full border-t text-left">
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
            {items.length} sessions · {covered} of {total} triples covered ·
            sliced from the real ESMO 2026 programme export (6,804 items)
          </p>
        </>
      )}
    </div>
  );
};
