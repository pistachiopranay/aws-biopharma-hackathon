import { app } from "@wasp.sh/spec";
import { App } from "./src/App" with { type: "ref" };
import { conferencesSpec } from "./src/conferences/conferences.wasp";
import { devSeed } from "./src/dbSeeds" with { type: "ref" };
import { tagsSpec } from "./src/tags/tags.wasp";
import { tasksSpec } from "./src/tasks/task.wasp";

export default app({
  name: "app",
  wasp: { version: "^0.25.0" },
  title: "Field Signal",
  head: ["<link rel='icon' href='/favicon.ico' />"],
  client: {
    rootComponent: App,
  },
  db: { seeds: [devSeed] },
  spec: [conferencesSpec, tasksSpec, tagsSpec],
});
