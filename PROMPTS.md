# LLM Prompts & Structured Output Schema

Meterline uses an LLM in **exactly one place**: converting plain-English workload descriptions into structured `WorkloadLine` JSON in `src/app/api/parse/route.ts`. Cost calculation, model tier filtering, routing splits, caching/batch math, and recommendations are 100% deterministic TypeScript in `src/lib/cost-engine.ts`.

---

## 1. Model Fallback Chain & Timeout Controls

Configured in `src/app/api/parse/route.ts`:

```ts
const MODEL_FALLBACKS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
];

const GEMINI_CALL_TIMEOUT_MS = 8_000;
```

- **Why Flash-Lite first:** Structured extraction of 1–10 JSON objects from short user text (5–1,500 characters) is a low-complexity extraction task. Starting with `gemini-2.5-flash-lite` keeps per-parse cost sub-tenth-of-a-cent and latency low, while `MODEL_FALLBACKS` handles transient model availability errors.
- **Timeout guard:** Each `ai.models.generateContent` call is wrapped in `withTimeout(..., 8_000)` paired with `abortSignal: AbortSignal.timeout(8_000)` and `temperature: 0.1` + `responseMimeType: "application/json"`.

---

## 2. Exact System Prompt (`src/app/api/parse/route.ts`)

`MODEL_LIST` is dynamically interpolated from `MODELS` in `src/data/models.ts` (`${m.id} (${m.provider}, ${m.tier})`):

```text
You convert plain-English descriptions of LLM API workloads into structured JSON.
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
}
```

---

## 3. Input & Output Zod Schemas (`src/lib/intake-schema.ts`)

```ts
export const ParseRequestSchema = z.object({
  prompt: z.string().trim().min(5).max(1500),
});

export const ParsedWorkloadLineSchema = z.object({
  name: z.string().min(1).max(80),
  provider: z.enum(["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"]),
  modelId: z.string().refine((id) => VALID_MODEL_IDS.has(id), {
    message: "Invalid modelId not in catalog",
  }),
  requestsPerMonth: z.number().finite().positive().max(100_000_000),
  avgInputTokens: z.number().finite().positive().max(200_000),
  avgOutputTokens: z.number().finite().positive().max(100_000),
  taskType: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  qualityRequirement: z.enum(["frontier", "good_enough", "cheapest"]),
  cachedPrefixShare: z.number().finite().min(0).max(1),
  asyncBatchShare: z.number().finite().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
});

export const ParseResponseSchema = z.object({
  workloads: z.array(ParsedWorkloadLineSchema).min(1).max(10),
});
```

---

## 4. Failure, Invalid JSON & Fallback Behavior

| Failure Condition | HTTP Status | Response & UI Behavior |
| :--- | :--- | :--- |
| Prompt `< 5` or `> 1,500` chars | `400` | Returns `{ error, fallbackToManual: false }`; inline prompt validation message shown. |
| Per-IP (`10/min`) or daily (`250/day`) cap hit | `429` | Returns `{ error: rate.reason, fallbackToManual: true }`; UI shows manual `+ Add Workload` fallback. |
| `GOOGLE_API_KEY` missing | `503` | Returns `{ error, fallbackToManual: true }`; manual editor and client cost engine continue working. |
| All fallback models fail or exceed 8s timeout | `503` | Logs `ALL_GEMINI_MODELS_FAILED` server-side; returns `{ error, fallbackToManual: true }`. |
| Non-JSON output or Zod schema mismatch (e.g., hallucinated `modelId` or out-of-range share) | `422` / `500` | Returns `{ error, fallbackToManual: true }`; UI displays polite Muted Rose alert with one-click `+ Add Workload`. |

### Prompt Iteration Notes
- **Early single-model failure:** Pinning only `gemini-3.5-flash-lite` failed when that preview endpoint returned transient availability errors; adding `MODEL_FALLBACKS` starting with `gemini-2.5-flash-lite` resolved intake reliability.
- **Catalog enforcement:** Early prompts risked returning legacy names (e.g., `gpt-4o`) not in `src/data/models.ts`. Injecting `MODEL_LIST` directly into `SYSTEM_PROMPT` and validating `modelId` against `VALID_MODEL_IDS` guarantees `calculateLineOptimization` never throws `Unknown modelId`. Additionally, `WorkspaceShell.tsx` normalizes `provider` to `matched.provider` from `MODELS`.
- **Inferred field transparency:** Requiring `inferredFields` lets `WorkloadCard.tsx` render Soft Peach `"estimated"` badges on every AI guess and automatically clear each badge once the user edits that field.
