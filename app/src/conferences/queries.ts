import { Conference } from "wasp/entities";
import { HttpError } from "wasp/server";
import { type GetConference, type GetConferences } from "wasp/server/operations";

export const getConferences: GetConferences<void, Conference[]> = (
  _args,
  context,
) => {
  return context.entities.Conference.findMany({
    orderBy: { createdAt: "asc" },
  });
};

export const getConference: GetConference<{ id: string }, Conference> = async (
  { id },
  context,
) => {
  const conference = await context.entities.Conference.findUnique({
    where: { id },
  });

  if (!conference) {
    throw new HttpError(404, "No such conference.");
  }

  return conference;
};
