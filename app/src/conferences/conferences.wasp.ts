import {
  type Spec,
  action,
  api,
  apiNamespace,
  page,
  query,
  route,
} from "@wasp.sh/spec";
import {
  askObjectivesAgentApi,
  objectivesApiMiddleware,
} from "./agent/api" with { type: "ref" };
import {
  physicianProfileApi,
  physiciansApiMiddleware,
} from "./physicianProfile/api" with { type: "ref" };
import { createConference } from "./actions" with { type: "ref" };
import { ConferencePage } from "./ConferencePage" with { type: "ref" };
import { ConferencesPage } from "./ConferencesPage" with { type: "ref" };
import { MslMobilePage } from "./MslMobilePage" with { type: "ref" };
import { getConference, getConferences } from "./queries" with { type: "ref" };

export const conferencesSpec: Spec = [
  route("ConferencesRoute", "/", page(ConferencesPage)),
  route(
    "MslMobileRoute",
    "/conferences/:conferenceId/msl",
    page(MslMobilePage),
  ),
  route("ConferenceRoute", "/conferences/:conferenceId", page(ConferencePage)),
  query(getConferences, { entities: ["Conference"] }),
  query(getConference, { entities: ["Conference"] }),
  apiNamespace("/api/objectives", {
    middlewareConfigFn: objectivesApiMiddleware,
  }),
  apiNamespace("/api/physicians", {
    middlewareConfigFn: physiciansApiMiddleware,
  }),
  api("POST", "/api/objectives/ask", askObjectivesAgentApi),
  api("POST", "/api/physicians/profile", physicianProfileApi),
  action(createConference, { entities: ["Conference"] }),
];
