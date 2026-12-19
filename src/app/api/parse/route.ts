import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { MODELS } from "@/data/models";
import { ParseRequestSchema, ParseResponseSchema } from "@/lib/intake-schema";
import { checkRateLimit } from "@/lib/rate-limit";

const MODEL_LIST = MODELS.map((m) => `${m.id} (${m.provider}, ${m.tier})`).join(", ");

const MODEL_FALLBACKS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
];

const SYSTEM_PROMPT = `You convert plain-English descriptions of LLM API workloads into structured JSON.
Allowed modelId values: ${MODEL_LIST}.
If a user doesn't specify an exact number (like avgInputTokens, avgOutputTokens, cachedPrefixShare, or asyncBatchShare), make a reasonable conservative estimate and include that field name in "inferredFields".
Return ONLY valid JSON matching this shape:
{
  "workloads": [
    {
      "name": "short descriptive name",
      "provider": "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq",
      "modelId": "exact id from allowed list",
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic",
      "qualityRequirement": "frontier" | "good_enough" | "cheapest",
      "cachedPrefixShare": number between 0 and 1,
      "asyncBatchShare": number between 0 and 1,
      "inferredFields": ["fieldName"]
    }
  ]
}`;

const GEMINI_CALL_TIMEOUT_MS = 8_000;

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(ip, "parse");
    if (!rate.allowed) {
      return NextResponse.json({ error: rate.reason, fallbackToManual: true }, { status: 429 });
    }

    const body = await req.json().catch(() => null);
    const parsedReq = ParseRequestSchema.safeParse(body);
    if (!parsedReq.success) {
      return NextResponse.json(
        { error: "Please enter a short description (5 to 1500 characters).", fallbackToManual: false },
        { status: 400 }
      );
    }

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GOOGLE_API_KEY is not configured.", fallbackToManual: true },
        { status: 503 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    let rawText: string | undefined;
    let lastError: unknown;

    for (const model of MODEL_FALLBACKS) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: parsedReq.data.prompt,
            config: {
              systemInstruction: SYSTEM_PROMPT,
              responseMimeType: "application/json",
              temperature: 0.1,
              abortSignal: AbortSignal.timeout(GEMINI_CALL_TIMEOUT_MS),
            },
          }),
          GEMINI_CALL_TIMEOUT_MS,
          `Gemini intake (${model})`
        );
        if (response.text) {
          rawText = response.text;
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`Model ${model} failed or timed out, trying fallback...`, err);
      }
    }

    if (!rawText) {
      console.error("ALL_GEMINI_MODELS_FAILED:", lastError);
      return NextResponse.json(
        {
          error: "AI intake is temporarily busy. Please try again or use the manual form.",
          fallbackToManual: true,
        },
        { status: 503 }
      );
    }

    const json = JSON.parse(rawText);
    const validated = ParseResponseSchema.safeParse(json);

    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Could not reliably parse that description. Try the manual form below.",
          details: validated.error.flatten(),
          fallbackToManual: true,
        },
        { status: 422 }
      );
    }

    const workloads = validated.data.workloads.map((w, idx) => ({
      ...w,
      id: `parsed-${Date.now()}-${idx}`,
    }));

    return NextResponse.json({ workloads });
  } catch (err) {
    console.error("PARSE_API_ERROR:", err);
    return NextResponse.json(
      { error: "AI intake is temporarily unavailable. Please use the manual form.", fallbackToManual: true },
      { status: 500 }
    );
  }
}