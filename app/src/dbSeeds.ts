import { PrismaClient } from "@prisma/client";
import { STAGES } from "./conferences/stages";

/**
 * Only ESMO 2026 is backed by a verified programme export
 * (OUTBOX/ESMO_2026_PROGRAM_EXPORT). The rest are placeholders on the board —
 * dates stay "TBC" rather than invented.
 */
export async function devSeed(prisma: PrismaClient) {
  const conferences = [
    {
      id: "esmo-2026",
      name: "ESMO Congress 2026",
      organization: "European Society for Medical Oncology",
      location: "Madrid, ES",
      dates: "23–27 Oct 2026",
      stage: STAGES[1],
    },
    {
      id: "asco-2026",
      name: "ASCO Annual Meeting 2026",
      organization: "American Society of Clinical Oncology",
      location: "Chicago, US",
      dates: "TBC",
      stage: STAGES[0],
    },
    {
      id: "esmo-gi-2026",
      name: "ESMO Gastrointestinal Cancers Congress 2026",
      organization: "European Society for Medical Oncology",
      location: "TBC",
      dates: "TBC",
      stage: STAGES[0],
    },
    {
      id: "ash-2025",
      name: "ASH Annual Meeting 2025",
      organization: "American Society of Hematology",
      location: "TBC",
      dates: "TBC",
      stage: STAGES[3],
    },
  ];

  for (const conference of conferences) {
    const existing = await prisma.conference.findFirst({
      where: { name: conference.name },
    });
    if (!existing) {
      await prisma.conference.create({ data: conference });
    }
  }
}
