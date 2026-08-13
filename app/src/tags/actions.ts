import { Tag } from "wasp/entities";
import { CreateTag } from "wasp/server/operations";

type CreateTagArgs = Pick<Tag, "name" | "color">;

export const createTag: CreateTag<CreateTagArgs, Tag> = (tag, context) => {
  return context.entities.Tag.create({
    data: {
      name: tag.name,
      color: tag.color,
    },
  });
};
