# Model Quality Tiers

Each model in `src/data/models.ts` is assigned a `tier` (`flagship`, `mid`, `small`) and an explicit `supportedTasks` map across all six task types (`chat`, `classification`, `summarisation`, `code`, `rag`, `agentic`). Only models whose `supportedTasks[taskType]` includes the user's `qualityRequirement` are eligible during downgrade in `src/lib/cost-engine.ts`.

---

## Tier Definitions
- **Frontier (`frontier` — "Must stay frontier"):** Complex multi-step agentic tool use, hard code generation, and nuanced reasoning.
- **Good enough (`good_enough` — "Good enough is fine"):** Balanced production quality for customer support chat, RAG synthesis, summarisation, and standard coding.
- **Cheapest (`cheapest` — "Cheapest that works"):** High-volume, latency-sensitive routing, extraction, tagging, and simple classification.

---

## Provider Tier Mapping (18 Models)

| Provider | Flagship (`flagship`) | Mid-Tier (`mid`) | Small (`small`) | Official Source |
| :--- | :--- | :--- | :--- | :--- |
| **Anthropic** | Claude Opus 5.5 (`claude-opus-5.5`) | Claude Sonnet 5.5 (`claude-sonnet-5.5`) | Claude Haiku 5.5 (`claude-haiku-5.5`) | https://platform.claude.com/docs/en/about-claude/pricing |
| **OpenAI** | GPT-6.1 Sol (`gpt-6.1-sol`) | GPT-6.1 Terra (`gpt-6.1-terra`) | GPT-6 Luna (`gpt-6-luna`) | https://developers.openai.com/api/docs/pricing |
| **Google** | Gemini 4 Carbon (`gemini-4-carbon`) | Gemini 4 Hydrogen (`gemini-4-hydrogen`) | Gemini 2.5 Flash-Lite (`gemini-2.5-flash-lite`) | https://cloud.google.com/model-garden/pricing |
| **DeepSeek** | DeepSeek V4 Pro (`deepseek-v4-pro`) | DeepSeek V4.1 Flash Think (`deepseek-v4.1-flash-think`) | DeepSeek V4.1 Flash Fast (`deepseek-v4.1-flash-fast`) | https://api-docs.deepseek.com/quick_start/pricing/ |
| **Mistral** | Mistral Large (`mistral-large`) | Mistral Medium (`mistral-medium`) | Mistral Small (`mistral-small`) | https://docs.mistral.ai/inference/pricing/ |
| **Groq (Open-Weight)** | GPT-OSS 120B (`gpt-oss-120b`) | GPT-OSS 20B (`gpt-oss-20b`) | Llama 3.1 8B Instant (`llama-3.1-8b-instant`) | https://console.groq.com/docs/models |

---

## Exact Task-Type Eligibility in `src/data/models.ts`

- **All tasks (`frontier`, `good_enough`, `cheapest`):** `claude-opus-5.5`, `claude-sonnet-5.5`, `gpt-6.1-sol`, `gemini-4-carbon`, `gemini-4-hydrogen`, `deepseek-v4-pro`.
- **Mid-tier exclusions on hard reasoning:**
  - `gpt-6.1-terra`: supports `frontier` on `chat`, `classification`, `summarisation`, `code`, `rag`, and is restricted to `good_enough`/`cheapest` on `agentic`.
  - `deepseek-v4.1-flash-think` & `mistral-large`: support `frontier` on `chat`, `classification`, `summarisation` (and `rag` for `mistral-large`), and `good_enough`/`cheapest` on `code` and `agentic` (plus `rag` for `deepseek-v4.1-flash-think`).
  - `mistral-medium` & `gpt-oss-120b`: capped at `good_enough`/`cheapest` on `chat`, `summarisation`, `rag` (plus `code` for `gpt-oss-120b`), `cheapest` only on `agentic` (and `code` for `mistral-medium`), while supporting `frontier`/`good_enough`/`cheapest` on `classification` for `gpt-oss-120b`.
- **Small-tier eligibility:**
  - `claude-haiku-5.5` & `gpt-6-luna`: support `frontier` on `classification`, `good_enough`/`cheapest` on `chat`, `summarisation`, `rag`, and `cheapest` only on `code` and `agentic`.
  - `gemini-2.5-flash-lite` & `deepseek-v4.1-flash-fast`: support `frontier` on `classification`, and `cheapest` only on `chat`, `summarisation`, `code`, `rag`, `agentic`.
  - `mistral-small` & `gpt-oss-20b`: support `good_enough`/`cheapest` on `classification`, and `cheapest` only on all other tasks.
  - `llama-3.1-8b-instant`: restricted strictly to `cheapest` across all 6 task types.

---

## Sources & Judgment Calls
- **Anthropic Docs (https://platform.claude.com/docs/en/about-claude/pricing):** Positions Opus 5.5 for long-running agentic coding and knowledge work, Sonnet 5.5 as the speed/intelligence balance, and Haiku 5.5 for high-volume classification, extraction, and routing.
- **OpenAI Docs (https://developers.openai.com/api/docs/pricing):** Establishes the Sol / Terra / Luna flagship-mid-small hierarchy.
- **Google Cloud & AI Studio Docs (https://cloud.google.com/model-garden/pricing, https://aistudio.google.com/docs/pricing):** Positions Gemini 4 Carbon and Hydrogen for flagship/mid multimodal workloads, and Flash-Lite for high-volume low-cost inference.
- **DeepSeek Docs (https://api-docs.deepseek.com/quick_start/pricing/):** Judgment call—DeepSeek consolidates around V4 Pro and V4.1 Flash (Thinking vs. Non-Thinking modes), so V4.1 Flash (Think) is mapped to `mid` and V4.1 Flash (Fast) to `small`.
- **Mistral Docs (https://docs.mistral.ai/inference/pricing/):** Uses Mistral Large / Medium / Small as the flagship / mid / small tiers; Large is capped below `frontier` on `code` and `agentic` to avoid over-recommending it over Anthropic/OpenAI/Google flagships on multi-step coding.
- **Groq Docs (https://console.groq.com/docs/models):** Maps hosted open-weight models by parameter scale (`120B` flagship, `20B` mid, `Llama 3.1 8B Instant` small) and keeps `8B` strictly in `cheapest` so production chat/code quality is never compromised.
- **Classification override:** Small models (`claude-haiku-5.5`, `gpt-6-luna`, `gemini-2.5-flash-lite`, `deepseek-v4.1-flash-fast`, `gpt-oss-120b`) are permitted for `classification` even under `frontier` quality because structured tagging/extraction rarely benefits from flagship reasoning models.
