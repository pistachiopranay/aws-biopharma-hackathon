import { Tag } from "wasp/entities";
import { type GetTags } from "wasp/server/operations";

export const getTags: GetTags<void, Tag[]> = (_, context) => {
  return context.entities.Tag.findMany({
    orderBy: { name: "asc" },
  });
};
