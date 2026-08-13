import { HttpError } from "wasp/server";
import type { MiddlewareConfigFn } from "wasp/server";
import type { PhysicianProfileApi } from "wasp/server/api";
import type {
  PhysicianProfileRequest,
  PhysicianProfileResponse,
} from "./contract";
import { researchPhysicianProfile } from "./runtime";

/** Apply Wasp's local-development CORS middleware to this custom API group. */
export const physiciansApiMiddleware: MiddlewareConfigFn = (config) => config;

export const physicianProfileApi: PhysicianProfileApi<
  never,
  PhysicianProfileResponse,
  PhysicianProfileRequest
> = async (request, response) => {
  const name = request.body.name?.trim();
  if (!name) throw new HttpError(400, "Choose a physician first.");

  try {
    response.json(
      await researchPhysicianProfile({
        name,
        programmeContext: request.body.programmeContext?.trim(),
      }),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new HttpError(502, `Physician research could not complete: ${message}`);
  }
};
