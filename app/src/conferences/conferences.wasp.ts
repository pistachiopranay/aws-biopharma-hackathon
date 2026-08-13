import { type Spec, action, page, query, route } from "@wasp.sh/spec";
import { askObjectivesAgent } from "./agent/action" with { type: "ref" };
import { createConference } from "./actions" with { type: "ref" };
import { ConferencePage } from "./ConferencePage" with { type: "ref" };
import { ConferencesPage } from "./ConferencesPage" with { type: "ref" };
import { getConference, getConferences } from "./queries" with { type: "ref" };

export const conferencesSpec: Spec = [
  route("ConferencesRoute", "/", page(ConferencesPage)),
  route(
    "ConferenceRoute",
    "/conferences/:conferenceId",
    page(ConferencePage),
  ),
  query(getConferences, { entities: ["Conference"] }),
  query(getConference, { entities: ["Conference"] }),
  action(askObjectivesAgent),
  action(createConference, { entities: ["Conference"] }),
];
