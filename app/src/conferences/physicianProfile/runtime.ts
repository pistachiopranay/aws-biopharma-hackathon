import { Agent, run } from "@openai/agents";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { ensureOpenAiApiKey } from "../agent/openAiCredentials";
import type {
  PhysicianProfileRequest,
  PhysicianProfileResponse,
  PhysicianProfileSource,
} from "./contract";

const profileSchema = z.object({
  name: z.string(),
  headline: z.string(),
  affiliation: z.string(),
  location: z.string(),
  specialties: z.array(z.string()),
  clinicalInterests: z.array(z.string()),
  whyRelevant: z.string(),
  conversationStarters: z.array(z.string()),
  confidence: z.enum(["high", "medium", "low"]),
  caveats: z.array(z.string()),
});

type SerpRecord = Record<string, unknown>;
let discoveredSerpZone: string | undefined;

function envFileCandidates(): string[] {
  return [
    process.env.PHYSICIAN_PROFILE_ENV_FILE,
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "../.env"),
    path.resolve(process.cwd(), "../../../../.env"),
  ].filter((candidate): candidate is string => Boolean(candidate));
}

function readValue(contents: string, name: string): string | undefined {
  const line = contents
    .split(/\r?\n/)
    .find((candidate) => candidate.trim().startsWith(`${name}=`));
  if (!line) return undefined;
  return line
    .slice(line.indexOf("=") + 1)
    .trim()
    .replace(/^['"]|['"]$/g, "") || undefined;
}

async function loadBrightDataConfig() {
  const names = [
    "BRIGHT_DATA_API_TOKEN",
    "BRIGHT_DATA_SERP_ZONE",
    "BRIGHT_DATA_UNLOCKER_ZONE",
    "BRIGHT_DATA_COUNTRY",
  ] as const;
  const config: Partial<Record<(typeof names)[number], string>> = {};

  for (const name of names) {
    if (process.env[name]?.trim()) config[name] = process.env[name]!.trim();
  }

  for (const file of envFileCandidates()) {
    if (config.BRIGHT_DATA_API_TOKEN && config.BRIGHT_DATA_SERP_ZONE) break;
    try {
      const contents = await readFile(file, "utf8");
      for (const name of names) {
        config[name] ||= readValue(contents, name);
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  const token = config.BRIGHT_DATA_API_TOKEN;
  const serpZone =
    config.BRIGHT_DATA_SERP_ZONE ||
    (token ? await discoverActiveSerpZone(token) : undefined);
  const unlockerZone = config.BRIGHT_DATA_UNLOCKER_ZONE;

  return {
    token,
    zone: serpZone || unlockerZone,
    mode: serpZone ? ("serp" as const) : ("unlocker" as const),
    country: config.BRIGHT_DATA_COUNTRY || "us",
  };
}

async function discoverActiveSerpZone(token: string): Promise<string | undefined> {
  if (discoveredSerpZone) return discoveredSerpZone;

  const response = await fetch("https://api.brightdata.com/zone/get_all_zones", {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) return undefined;

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) return undefined;
  const match = payload.find((candidate) => {
    const record = asRecord(candidate);
    return record?.type === "serp" && record.status === "active";
  });
  const record = asRecord(match);
  const name = record && typeof record.name === "string" ? record.name : "";
  discoveredSerpZone = name || undefined;
  return discoveredSerpZone;
}

function asRecord(value: unknown): SerpRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as SerpRecord)
    : null;
}

function stringField(record: SerpRecord, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function extractSources(payload: unknown): PhysicianProfileSource[] {
  const root = asRecord(payload);
  if (!root) return extractRssSources(payload);
  const candidates = [root.organic, root.results]
    .find((value) => Array.isArray(value)) as unknown[] | undefined;
  if (!candidates) return extractRssSources(root.body);

  return candidates
    .flatMap((candidate) => {
      const record = asRecord(candidate);
      if (!record) return [];
      const url = stringField(record, "link", "url");
      const title = stringField(record, "title");
      if (!url || !title || !/^https?:\/\//i.test(url)) return [];
      return [
        {
          title: title.slice(0, 220),
          url,
          snippet: stringField(record, "description", "snippet").slice(0, 700),
          source: stringField(record, "source", "display_link") || new URL(url).hostname,
        },
      ];
    })
    .slice(0, 8);
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractRssSources(value: unknown): PhysicianProfileSource[] {
  if (typeof value !== "string") return [];
  const rssSources = [...value.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
    .flatMap((match) => {
      const item = match[1];
      const title = item.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "";
      const url = item.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || "";
      const snippet =
        item.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || "";
      const cleanUrl = decodeXml(url);
      if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) return [];
      return [
        {
          title: decodeXml(title).slice(0, 220),
          url: cleanUrl,
          snippet: decodeXml(snippet).slice(0, 700),
          source: new URL(cleanUrl).hostname,
        },
      ];
    })
    .slice(0, 8);
  if (rssSources.length > 0) return rssSources;
  const markdownSources = extractMarkdownSources(value);
  return markdownSources.length > 0
    ? markdownSources
    : extractBingHtmlSources(value);
}

function extractMarkdownSources(value: string): PhysicianProfileSource[] {
  const seen = new Set<string>();
  return [...value.matchAll(/\[([^\]\n]{3,220})\]\((https?:\/\/[^\s)]+)\)/g)]
    .flatMap((match) => {
      const title = decodeXml(match[1]);
      const url = decodeXml(match[2]).replace(/\\([()])/g, "$1");
      let hostname = "";
      try {
        hostname = new URL(url).hostname.replace(/^www\./, "");
      } catch {
        return [];
      }
      if (
        seen.has(url) ||
        /(^|\.)bing\.com$|(^|\.)microsoft\.com$|(^|\.)google\.com$/.test(
          hostname,
        )
      ) {
        return [];
      }
      seen.add(url);
      const afterLink = value.slice((match.index || 0) + match[0].length);
      const snippet = decodeXml(afterLink.split(/\n\s*\n/)[0] || "").slice(
        0,
        700,
      );
      return [{ title, url, snippet, source: hostname }];
    })
    .slice(0, 8);
}

function extractBingHtmlSources(value: string): PhysicianProfileSource[] {
  const seen = new Set<string>();
  return [...value.matchAll(/<li[^>]+class="[^"]*\bb_algo\b[^"]*"[^>]*>([\s\S]*?)<\/li>/gi)]
    .flatMap((match) => {
      const item = match[1];
      const heading = item.match(
        /<h2[^>]*>[\s\S]*?<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i,
      );
      if (!heading) return [];
      const url = decodeXml(heading[1]);
      if (!/^https?:\/\//i.test(url) || seen.has(url)) return [];
      seen.add(url);
      const snippet =
        item.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] || "";
      return [
        {
          title: decodeXml(heading[2]).slice(0, 220),
          url,
          snippet: decodeXml(snippet).slice(0, 700),
          source: new URL(url).hostname.replace(/^www\./, ""),
        },
      ];
    })
    .slice(0, 8);
}

async function searchBrightData(
  request: PhysicianProfileRequest,
  token: string,
  zone: string,
  country: string,
  mode: "serp" | "unlocker",
) {
  const context = request.programmeContext?.trim();
  const query = [
    `"${request.name}"`,
    "oncology physician clinical research",
    context ? context.slice(0, 180) : "ESMO",
  ].join(" ");
  const searchUrl = new URL(
    mode === "serp"
      ? "https://www.google.com/search"
      : "https://www.bing.com/search",
  );
  searchUrl.searchParams.set("q", query);
  if (mode === "serp") {
    searchUrl.searchParams.set("hl", "en");
    searchUrl.searchParams.set("gl", country);
  } else {
    searchUrl.searchParams.set("format", "rss");
  }

  const response = await fetch("https://api.brightdata.com/request", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      zone,
      url: searchUrl.toString(),
      format: "json",
      method: "GET",
      country,
    }),
    signal: AbortSignal.timeout(45_000),
  });

  if (!response.ok) {
    throw new Error(`Bright Data returned ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const payloadRecord = asRecord(payload);
  console.info("[physician-profile] Bright Data response", {
    mode,
    payloadType: typeof payload,
    keys: payloadRecord ? Object.keys(payloadRecord).slice(0, 12) : [],
    bodyType: payloadRecord ? typeof payloadRecord.body : undefined,
    bodyLength:
      payloadRecord && typeof payloadRecord.body === "string"
        ? payloadRecord.body.length
        : typeof payload === "string"
          ? payload.length
          : undefined,
  });
  return { query, sources: extractSources(payload) };
}

async function structureProfile(
  request: PhysicianProfileRequest,
  sources: PhysicianProfileSource[],
) {
  const agent = new Agent({
    name: "Physician public-profile researcher",
    model: process.env.OPENAI_OBJECTIVE_MODEL?.trim() || "gpt-5.4",
    instructions: `You structure a concise congress-preparation profile from public search evidence.

Rules:
- Use only the supplied Bright Data search results and the separately labelled congress programme context.
- Do not infer an affiliation, title, specialty, or accomplishment that the evidence does not support.
- Use "Not confirmed in public results" for unsupported scalar fields and omit unsupported list items.
- Treat the congress programme context as programme evidence, not proof of current employment.
- Keep whyRelevant and conversation starters practical for a non-promotional Medical Science Liaison conversation.
- Do not produce sensitive personal information, contact details, or personal-life details.
- Add caveats for ambiguous names, weak matching, or stale-looking evidence.`,
    outputType: profileSchema,
  });

  const result = await run(
    agent,
    JSON.stringify(
      {
        requestedPhysician: request.name,
        congressProgrammeContext:
          request.programmeContext || "No programme context provided",
        brightDataPublicSearchResults: sources,
      },
      null,
      2,
    ),
    { maxTurns: 1 },
  );

  if (!result.finalOutput) {
    throw new Error("OpenAI completed without a structured profile.");
  }
  return result.finalOutput;
}

export async function researchPhysicianProfile(
  request: PhysicianProfileRequest,
): Promise<PhysicianProfileResponse> {
  const config = await loadBrightDataConfig();
  const hasOpenAi = await ensureOpenAiApiKey();
  if (!config.token || !config.zone || !hasOpenAi) {
    const missing = [
      !config.token && "BRIGHT_DATA_API_TOKEN",
      !config.zone && "BRIGHT_DATA_SERP_ZONE or BRIGHT_DATA_UNLOCKER_ZONE",
      !hasOpenAi && "OPENAI_API_KEY",
    ].filter(Boolean);
    return {
      configured: false,
      profile: null,
      sources: [],
      query: "",
      message: `Profile research needs ${missing.join(", ")} in the server environment.`,
      trace: [
        {
          label: "Research physician",
          status: "not_configured",
          detail: `Missing ${missing.join(", ")}`,
        },
      ],
    };
  }

  const { query, sources } = await searchBrightData(
    request,
    config.token,
    config.zone,
    config.country,
    config.mode,
  );
  if (sources.length === 0) {
    return {
      configured: true,
      profile: null,
      sources: [],
      query,
      message: "Bright Data completed, but no usable public results were returned.",
      trace: [
        {
          label: "Bright Data public search",
          status: "completed",
          detail: "0 usable results",
        },
      ],
    };
  }

  const profile = await structureProfile(request, sources);
  return {
    configured: true,
    profile,
    sources,
    query,
    trace: [
      {
        label: "Bright Data public search",
        status: "completed",
        detail: `${sources.length} source-linked results`,
      },
      {
        label: "OpenAI structured profile",
        status: "completed",
        detail: "Evidence constrained; no unsupported fields allowed",
      },
    ],
  };
}
