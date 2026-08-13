import { HttpError } from "wasp/server";
import { type AskObjectivesAgent as AskObjectivesAgentOperation } from "wasp/server/operations";
import type { AgentRequest, AgentResponse } from "./contract";
import { ensureOpenAiApiKey } from "./openAiCredentials";
import { runObjectivesAgent } from "./runtime";

export const askObjectivesAgent: AskObjectivesAgentOperation<
  AgentRequest,
  AgentResponse
> = async (request) => {
  if (!(await ensureOpenAiApiKey())) {
    throw new HttpError(
      503,
      "The Objectives assistant needs OPENAI_API_KEY in the server environment.",
    );
  }

  if (!request.question?.trim()) {
    throw new HttpError(400, "Ask the Objectives assistant a question first.");
  }

  try {
    return await runObjectivesAgent({
      conferenceId: request.conferenceId?.trim() || "esmo-2026",
      question: request.question.trim(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown agent error";
    throw new HttpError(
      502,
      `The Objectives assistant could not complete: ${message}`,
    );
  }
};
