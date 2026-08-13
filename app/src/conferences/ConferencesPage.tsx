import { Link } from "wasp/client/router";
import { getConferences, useQuery } from "wasp/client/operations";
import { Icon } from "../shared/components/Icon";
import { StageBar, ToolbarButton } from "../shared/components/Chrome";
import { AddConferenceDialog } from "./components/AddConferenceDialog";
import { STAGES, stageIndex } from "./stages";

export const ConferencesPage = () => {
  const { data: conferences, isLoading, error } = useQuery(getConferences);

  return (
    <div className="flex w-full flex-col">
      <div className="border-hairline bg-surface flex items-center justify-between border-b px-6 py-3">
        <h1 className="flex items-center gap-2 text-lg font-semibold text-neutral-900">
          <Icon name="layers" className="size-5 text-neutral-500" />
          Congress portfolio
        </h1>

        <div className="flex items-center gap-1">
          <ToolbarButton icon="chart">Visualizations</ToolbarButton>
          <AddConferenceDialog />
        </div>
      </div>

      {isLoading && (
        <p className="px-6 py-8 text-sm text-neutral-500">Loading…</p>
      )}
      {error && (
        <p className="px-6 py-8 text-sm text-red-600">{error.message}</p>
      )}

      {conferences && (
        <table className="w-full text-left">
          <thead>
            <tr className="bg-rail text-sm text-neutral-600">
              <th className="px-6 py-3 font-medium">Congress</th>
              <th className="px-6 py-3 font-medium">Where and when</th>
              <th className="w-80 px-6 py-3 font-medium">Stage</th>
            </tr>
          </thead>
          <tbody>
            {conferences.map((conference) => (
              <tr
                key={conference.id}
                className="border-hairline border-b hover:bg-neutral-50"
              >
                <td className="px-6 py-4">
                  <Link
                    to="/conferences/:conferenceId"
                    params={{ conferenceId: conference.id }}
                    className="flex flex-col gap-0.5"
                  >
                    <span className="font-medium text-neutral-900 hover:underline">
                      {conference.name}
                    </span>
                    <span className="text-sm text-neutral-500">
                      {conference.organization}
                    </span>
                  </Link>
                </td>

                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="pill">
                      <Icon name="pin" className="size-3.5 text-neutral-400" />
                      {conference.location}
                    </span>
                    <span className="pill">
                      <Icon
                        name="calendar"
                        className="size-3.5 text-neutral-400"
                      />
                      {conference.dates}
                    </span>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <StageBar
                    reached={stageIndex(conference.stage) + 1}
                    total={STAGES.length}
                    label={conference.stage}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {conferences?.length === 0 && (
        <p className="px-6 py-8 text-sm text-neutral-500">
          No congresses yet. Add one to start a field plan.
        </p>
      )}
    </div>
  );
};
