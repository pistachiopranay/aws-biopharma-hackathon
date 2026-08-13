import { readFile } from "node:fs/promises";
import path from "node:path";

function envFileCandidates(): string[] {
  return [
    process.env.OBJECTIVES_AGENT_ENV_FILE,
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

  const value = line.slice(line.indexOf("=") + 1).trim();
  return value.replace(/^['"]|['"]$/g, "") || undefined;
}

/** Load the existing event-level key without ever exposing it to the client. */
export async function ensureOpenAiApiKey(): Promise<boolean> {
  if (process.env.OPENAI_API_KEY?.trim()) return true;

  for (const file of envFileCandidates()) {
    try {
      const value = readValue(await readFile(file, "utf8"), "OPENAI_API_KEY");
      if (value) {
        process.env.OPENAI_API_KEY = value;
        return true;
      }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") throw error;
    }
  }

  return false;
}
