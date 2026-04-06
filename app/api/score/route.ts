import OpenAI from "openai";
import { NextResponse } from "next/server";

function getOpenAI(): OpenAI {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export type ScoreResponse = {
  score: number;
  feedback: string;
};

const MAX_HOOK_LENGTH = 8000;
const MAX_ATTEMPTS = 3;

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function normalizeScore(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(Math.max(0, Math.min(100, value)));
  }
  if (typeof value === "string") {
    const n = Number.parseFloat(value.trim());
    if (Number.isFinite(n)) return Math.round(Math.max(0, Math.min(100, n)));
  }
  return null;
}

/** Strict validation: exactly score + feedback, no extra keys; safe parse. */
function parseScorePayload(raw: string): ScoreResponse | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) return null;
  const obj = parsed as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (keys.length !== 2 || !("score" in obj) || !("feedback" in obj)) return null;

  const score = normalizeScore(obj.score);
  if (score === null) return null;

  if (typeof obj.feedback !== "string") return null;
  const feedback = obj.feedback.trim();
  if (!feedback) return null;

  return { score, feedback };
}

async function requestScoreFromOpenAI(hook: string): Promise<{ content: string | null; error?: string }> {
  const system = `You evaluate short-form video hooks (first line or opening beat).
Output a single overall score from 0 to 100 (integer) combining attention, curiosity, clarity, and payoff.
Write one "feedback" string: concise strengths and one improvement—no preamble, no bullet labels, no score repeated inside feedback.

Reply with ONLY a JSON object. No markdown fences, no keys other than these two, no text before or after the JSON:
{"score": <integer 0-100>, "feedback": "<string>"}`;

  try {
    const completion = await getOpenAI().chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Hook:\n\n"""${hook.replace(/"""/g, '"')}"""` },
      ],
    });
    const content = completion.choices[0]?.message?.content ?? null;
    return { content };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "OpenAI request failed";
    return { content: null, error: message };
  }
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      {
        error:
          "HookMaster isn’t configured to reach the AI yet. Add OPENAI_API_KEY and try again.",
        code: "CONFIG",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "That request wasn’t valid JSON. Refresh the page and try again.",
        code: "BAD_REQUEST",
      },
      { status: 400 },
    );
  }

  const hookRaw =
    typeof body === "object" &&
    body !== null &&
    "hook" in body &&
    typeof (body as { hook: unknown }).hook === "string"
      ? (body as { hook: string }).hook
      : null;

  if (hookRaw === null) {
    return NextResponse.json(
      {
        error:
          "We need your hook text as a string in JSON, like {\"hook\": \"Your first line here\"}.",
        code: "INVALID_BODY",
      },
      { status: 400 },
    );
  }

  const hook = hookRaw.trim();

  if (!hook) {
    return NextResponse.json(
      {
        error: "Add at least one line of your hook before submitting—we can’t score an empty prompt.",
        code: "EMPTY_HOOK",
      },
      { status: 400 },
    );
  }

  if (hook.length > MAX_HOOK_LENGTH) {
    return NextResponse.json(
      {
        error: `Keep your hook under ${MAX_HOOK_LENGTH} characters so we can score it reliably. Yours is ${hook.length} characters.`,
        code: "HOOK_TOO_LONG",
      },
      { status: 400 },
    );
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (attempt > 0) await sleep(350 * attempt);

    const { content, error } = await requestScoreFromOpenAI(hook);

    if (error) {
      continue;
    }

    if (!content) {
      continue;
    }

    const parsed = parseScorePayload(content);
    if (parsed) {
      return NextResponse.json(parsed satisfies ScoreResponse);
    }
  }

  return NextResponse.json(
    {
      error:
        "Oops — the AI had trouble scoring that hook. Wait a second and tap Try again, or shorten your line and retry.",
      code: "AI_FAILED",
    },
    { status: 502 },
  );
}
