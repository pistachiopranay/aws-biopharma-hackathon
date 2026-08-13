import type { MiddlewareConfigFn } from "wasp/server";
import type { AskObjectivesAgentApi } from "wasp/server/api";
import type { AgentRequest, AgentResponse } from "./contract";
import { askObjectivesAgent } from "./action";

/** Keep Wasp's default API middleware, including local-development CORS. */
export const objectivesApiMiddleware: MiddlewareConfigFn = (config) => config;

/**
 * The planner is intentionally an API rather than an Operation because a real
 * model + tool run can exceed the Operation client's short default timeout.
 */
export const askObjectivesAgentApi: AskObjectivesAgentApi<
  never,
  AgentResponse,
  AgentRequest
> = async (request, response) => {
  response.json(await askObjectivesAgent(request.body));
};
