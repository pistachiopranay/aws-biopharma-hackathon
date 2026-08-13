export interface DemoTeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  focus: string;
  region: string;
}

/** Fictional Northstar Oncology team used only for the hackathon demo. */
export const DEMO_TEAM: DemoTeamMember[] = [
  {
    id: "maya-patel",
    name: "Maya Patel",
    initials: "MP",
    role: "Senior MSL",
    focus: "GI Oncology",
    region: "Northeast",
  },
  {
    id: "james-okafor",
    name: "James Okafor",
    initials: "JO",
    role: "MSL",
    focus: "GI Oncology",
    region: "Central",
  },
  {
    id: "daniel-kim",
    name: "Daniel Kim",
    initials: "DK",
    role: "Senior MSL",
    focus: "Thoracic Oncology",
    region: "West",
  },
  {
    id: "olivia-martinez",
    name: "Olivia Martinez",
    initials: "OM",
    role: "Medical Director",
    focus: "Safety & Evidence",
    region: "National",
  },
  {
    id: "sophie-laurent",
    name: "Sophie Laurent",
    initials: "SL",
    role: "Insights Lead",
    focus: "Congress Intelligence",
    region: "Global",
  },
];

export function defaultAssigneeId(
  objectiveOwner: string,
  missionIndex: number,
): string {
  if (objectiveOwner.includes("Safety")) {
    return ["olivia-martinez", "daniel-kim", "olivia-martinez", "daniel-kim"][
      missionIndex % 4
    ];
  }
  if (objectiveOwner.includes("GI Evidence")) {
    return ["james-okafor", "olivia-martinez", "james-okafor", "olivia-martinez"][
      missionIndex % 4
    ];
  }
  return ["sophie-laurent", "daniel-kim", "sophie-laurent", "daniel-kim"][
    missionIndex % 4
  ];
}
