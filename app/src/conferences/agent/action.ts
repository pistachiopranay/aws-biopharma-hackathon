import { HttpError } from "wasp/server";
import type { AgentRequest, AgentResponse } from "./contract";
import { ensureOpenAiApiKey } from "./openAiCredentials";
import { runObjectivesAgent } from "./runtime";

export async function askObjectivesAgent(
  request: AgentRequest,
): Promise<AgentResponse> {
  const question = request.question?.trim() || "";

  if (!(await ensureOpenAiApiKey())) {
    throw new HttpError(
      503,
      "The Objectives assistant needs OPENAI_API_KEY in the server environment.",
    );
  }

  if (!question) {
    throw new HttpError(400, "Ask the Objectives assistant a question first.");
  }

  try {
    return await runObjectivesAgent({
      conferenceId: request.conferenceId?.trim() || "esmo-2026",
      question,
      sessionId: request.sessionId?.trim() || "local-default",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown agent error";
    throw new HttpError(
      502,
      `The Objectives assistant could not complete: ${message}`,
    );
  }
}
