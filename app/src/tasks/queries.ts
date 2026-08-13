import { Tag, Task } from "wasp/entities";
import { type GetTasks } from "wasp/server/operations";

export type TaskWithTags = Task & { tags: Tag[] };

export const getTasks: GetTasks<void, TaskWithTags[]> = (_args, context) => {
  return context.entities.Task.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      tags: {
        orderBy: { name: "asc" },
      },
    },
  });
};
