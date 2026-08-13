import { chmod, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

interface StoredConvokeTokens {
  access_token?: string;
  refresh_token?: string;
  client_id?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
}

let tokenPromise: Promise<string | undefined> | undefined;

function tokenFileCandidates(): string[] {
  return [
    process.env.CONVOKE_MCP_TOKEN_FILE,
    path.resolve(process.cwd(), ".convoke_tokens.json"),
    path.resolve(process.cwd(), "../.convoke_tokens.json"),
    path.resolve(process.cwd(), "../../../../.convoke_tokens.json"),
  ].filter((candidate): candidate is string => Boolean(candidate));
}

async function readStoredTokens(): Promise<{
  file: string;
  tokens: StoredConvokeTokens;
} | null> {
  for (const file of tokenFileCandidates()) {
    try {
      const tokens = JSON.parse(
        await readFile(file, "utf8"),
      ) as StoredConvokeTokens;
      if (tokens.access_token) return { file, tokens };
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") throw error;
    }
  }

  return null;
}

async function refreshTokens(
  file: string,
  stored: StoredConvokeTokens,
): Promise<string | undefined> {
  if (!stored.refresh_token || !stored.client_id) return stored.access_token;

  const response = await fetch("https://mcp.convoke.bio/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: stored.refresh_token,
      client_id: stored.client_id,
    }),
  });

  if (!response.ok) return stored.access_token;

  const refreshed = (await response.json()) as StoredConvokeTokens;
  const merged = {
    ...stored,
    ...refreshed,
    refresh_token: refreshed.refresh_token || stored.refresh_token,
    client_id: stored.client_id,
  };
  await writeFile(file, `${JSON.stringify(merged, null, 2)}\n`, "utf8");
  await chmod(file, 0o600);
  return merged.access_token;
}

async function loadToken(): Promise<string | undefined> {
  const environmentToken = process.env.CONVOKE_MCP_ACCESS_TOKEN?.trim();
  if (environmentToken) return environmentToken;

  const stored = await readStoredTokens();
  if (!stored) return undefined;

  try {
    return await refreshTokens(stored.file, stored.tokens);
  } catch {
    // The current access token may still be valid. Let the MCP call decide;
    // runtime.ts will fall back without marking Convoke connected on failure.
    return stored.tokens.access_token;
  }
}

export function getConvokeAccessToken(): Promise<string | undefined> {
  tokenPromise ??= loadToken();
  return tokenPromise;
}
