import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { audioUrl } from "../src/lib/audio";
import type { Lang } from "../src/lib/types";
import { scenarios } from "../src/scenarios";

const TTS_MODEL = "gemini-3.8-flash-lite-tts";
const LANGS: Lang[] = ["hi", "en"];
const MAX_RETRIES = 5;
const BASE_RETRY_MS = 2_000;

/** Every caller sounds the same, so the voice never reveals who is real before the replay. */
const VOICE = "Alnilam";
const STYLE = "clear, professional, natural phone call";

function parseArgs(argv: string[]): { force: boolean; onlyScenario: string | null } {
  let force = false;
  let onlyScenario: string | null = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--force") {
      force = true;
    } else if (arg === "--scenario") {
      onlyScenario = argv[i + 1] ?? "";
      i += 1;
    } else if (arg.startsWith("--scenario=")) {
      onlyScenario = arg.slice("--scenario=".length);
    }
  }
  return { force, onlyScenario };
}

function isRetryableError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const message = error instanceof Error ? error.message : String(error);
  if (/per day/i.test(message)) return false;
  const status = (error as { status?: unknown; code?: unknown }).status ?? (error as { code?: unknown }).code;
  if (status === 429 || status === "RESOURCE_EXHAUSTED") return true;
  return /\b429\b|rate.?limit|quota|resource.?exhausted|unusable|fetch failed|econnreset|etimedout/i.test(message);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function synthesizeToWav(ai: GoogleGenAI, text: string): Promise<Buffer> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: TTS_MODEL,
        input: [
          {
            type: "user_input",
            content: [
              {
                type: "text",
                text,
                annotations: [{ type: "speech_metadata", style: STYLE }],
              },
            ],
          },
        ],
        response_format: { type: "audio", mime_type: "audio/wav" },
        generation_config: {
          speech_config: [{ voice: VOICE }],
        },
      });

      const base64Audio = interaction.output_audio?.data;
      if (!base64Audio) {
        throw new Error("TTS response contained no audio data");
      }
      return Buffer.from(base64Audio, "base64");
    } catch (error) {
      if (!isRetryableError(error) || attempt === MAX_RETRIES) throw error;
      const waitMs = BASE_RETRY_MS * 2 ** attempt;
      console.log(`  retrying after transient error in ${Math.round(waitMs / 1000)}s (retry ${attempt + 1}/${MAX_RETRIES})...`);
      await sleep(waitMs);
    }
  }

  throw new Error("Unreachable retry state");
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY. Run with: npx tsx --env-file=.env.local scripts/make-audio.ts");
    process.exit(1);
  }

  const { force, onlyScenario } = parseArgs(process.argv.slice(2));
  if (onlyScenario === "") {
    console.error("--scenario needs an id, for example: --scenario arrest-a");
    process.exit(1);
  }
  const targets = scenarios.filter(
    (s) => s.channel === "call" && (onlyScenario === null || s.id === onlyScenario),
  );

  if (targets.length === 0) {
    console.log(
      onlyScenario
        ? `No call scenario found with id "${onlyScenario}".`
        : "No call scenarios found.",
    );
    return;
  }

  const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
  const publicDir = path.resolve(process.cwd(), "public");
  let created = 0;
  let skipped = 0;

  for (const scenario of targets) {
    for (const step of Object.values(scenario.steps)) {
      for (const lang of LANGS) {
        const relUrl = audioUrl(scenario.id, step.id, lang);
        const outPath = path.join(publicDir, relUrl.replace(/^\/+/, ""));
        if (!force && existsSync(outPath)) {
          console.log(`skip ${relUrl}`);
          skipped += 1;
          continue;
        }

        console.log(`make ${relUrl}`);
        const wav = await synthesizeToWav(ai, step.line[lang]);
        await mkdir(path.dirname(outPath), { recursive: true });
        await writeFile(outPath, wav);
        created += 1;
      }
    }
  }

  console.log(`Done. Created ${created}, skipped ${skipped}.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
