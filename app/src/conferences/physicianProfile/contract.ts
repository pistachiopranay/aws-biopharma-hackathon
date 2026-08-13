export interface PhysicianProfileRequest {
  [key: string]: any;
  name: string;
  programmeContext?: string;
}

export interface PhysicianProfileSource {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

export interface PhysicianProfile {
  name: string;
  headline: string;
  affiliation: string;
  location: string;
  specialties: string[];
  clinicalInterests: string[];
  whyRelevant: string;
  conversationStarters: string[];
  confidence: "high" | "medium" | "low";
  caveats: string[];
}

export interface PhysicianProfileResponse {
  [key: string]: any;
  configured: boolean;
  profile: PhysicianProfile | null;
  sources: PhysicianProfileSource[];
  query: string;
  message?: string;
  trace: Array<{
    label: string;
    status: "completed" | "not_configured";
    detail: string;
  }>;
}
