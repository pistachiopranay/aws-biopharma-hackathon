import { Conference } from "wasp/entities";
import { HttpError } from "wasp/server";
import { type CreateConference } from "wasp/server/operations";
import { STAGES, type Stage } from "./stages";

type CreateConferenceArgs = Pick<
  Conference,
  "name" | "organization" | "location" | "dates" | "stage"
>;

export const createConference: CreateConference<
  CreateConferenceArgs,
  Conference
> = (conference, context) => {
  if (!conference.name.trim()) {
    throw new HttpError(400, "A conference needs a name.");
  }

  if (!STAGES.includes(conference.stage as Stage)) {
    throw new HttpError(400, `Unknown stage: ${conference.stage}`);
  }

  return context.entities.Conference.create({
    data: {
      name: conference.name.trim(),
      organization: conference.organization.trim(),
      location: conference.location.trim(),
      dates: conference.dates.trim() || "TBC",
      stage: conference.stage,
    },
  });
};
