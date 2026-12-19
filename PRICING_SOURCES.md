# Pricing Sources

All prices in `src/data/models.ts` are in **USD per 1M tokens** and were checked on **2026-12-17** (with Groq and Mistral documentation URLs cross-verified on **2026-12-19**). Providers frequently adjust rates; always verify current tiers at the linked official URLs.

---

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17

- **Claude Opus 5.5 (`claude-opus-5.5`, flagship):** input `$4.00` / output `$20.00` per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Prompt caching: 5m write `$5.00` / 1h write `$8.00` / read `$0.20` per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Batch processing: `50%` off (`$2.00` in / `$10.00` out) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- **Claude Sonnet 5.5 (`claude-sonnet-5.5`, mid):** input `$2.00` / output `$10.00` per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Prompt caching: 5m write `$2.50` / 1h write `$4.00` / read `$0.10` per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Batch processing: `50%` off (`$1.00` in / `$5.00` out) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- **Claude Haiku 5.5 (`claude-haiku-5.5`, small):** input `$0.10` / output `$0.50` per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Prompt caching: 5m write `$0.125` / 1h write `$0.20` / read `$0.01` per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Batch processing: `50%` off (`$0.05` in / `$0.25` out) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17

---

## OpenAI
Source: https://developers.openai.com/api/docs/pricing — checked 2026-12-17

- **GPT-6.1 Sol (`gpt-6.1-sol`, flagship):** input `$2.00` / output `$10.00` per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Prompt caching: read `$0.50` per 1M tokens (`75%` cached-input discount modeled in `src/data/models.ts`) — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Batch processing: `50%` off — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- **GPT-6.1 Terra (`gpt-6.1-terra`, mid):** input `$1.00` / output `$5.00` per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Prompt caching: read `$0.25` per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Batch processing: `50%` off — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- **GPT-6 Luna (`gpt-6-luna`, small):** input `$0.10` / output `$0.50` per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Prompt caching: read `$0.025` per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Batch processing: `50%` off — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

---

## Google (Gemini)
Sources: https://cloud.google.com/model-garden/pricing and https://aistudio.google.com/docs/pricing — checked 2026-12-17

- **Gemini 4 Carbon (`gemini-4-carbon`, flagship):** input `$4.00` / output `$20.00` per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-17
  - Prompt caching: read `$0.20` per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
  - Batch processing: `50%` off — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- **Gemini 4 Hydrogen (`gemini-4-hydrogen`, mid):** input `$1.50` / output `$7.50` per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-17
  - Prompt caching: read `$0.075` per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
  - Batch processing: `50%` off — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- **Gemini 2.5 Flash-Lite (`gemini-2.5-flash-lite`, small):** input `$0.10` / output `$0.40` per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
  - Prompt caching: read `$0.025` per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
  - Batch processing: `50%` off — https://aistudio.google.com/docs/pricing — checked 2026-12-17

---

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17

- **DeepSeek V4 Pro (`deepseek-v4-pro`, flagship):** peak input `$1.32` / output `$3.96` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
  - Prompt caching: hit `$0.044` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
  - Batch processing: `0%` (`batchDiscount: 0` in `src/data/models.ts`; DeepSeek uses off-peak scheduling rather than a separate 24h Batch API discount)
- **DeepSeek V4.1 Flash (Think) (`deepseek-v4.1-flash-think`, mid):** peak input `$0.30` / output `$1.20` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
  - Prompt caching: hit `$0.006` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
  - Batch processing: `0%`
- **DeepSeek V4.1 Flash (Fast) (`deepseek-v4.1-flash-fast`, small):** peak input `$0.30` / output `$1.20` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
  - Prompt caching: hit `$0.006` per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
  - Batch processing: `0%`

---

## Mistral
Sources: https://docs.mistral.ai/inference/pricing/ and https://mistral.ai/pricing/ — checked 2026-12-17 (docs URL verified 2026-12-19)

- **Mistral Large (`mistral-large`, flagship):** input `$2.00` / output `$6.00` per 1M tokens — https://docs.mistral.ai/inference/pricing/ — checked 2026-12-17
  - Prompt caching: modeled conservatively at `$2.00` per 1M tokens (`cacheReadPricePer1M === inputPricePer1M`, yielding `0%` cache savings in `src/data/models.ts`)
  - Batch processing: `50%` off — https://docs.mistral.ai/inference/pricing/ — checked 2026-12-17
- **Mistral Medium (`mistral-medium`, mid):** input `$0.40` / output `$2.00` per 1M tokens — https://docs.mistral.ai/inference/pricing/ — checked 2026-12-17
  - Prompt caching: modeled conservatively at `$0.40` per 1M tokens (`0%` cache discount)
  - Batch processing: `50%` off — https://docs.mistral.ai/inference/pricing/ — checked 2026-12-17
- **Mistral Small (`mistral-small`, small):** input `$0.10` / output `$0.30` per 1M tokens — https://docs.mistral.ai/inference/pricing/ — checked 2026-12-17
  - Prompt caching: modeled conservatively at `$0.10` per 1M tokens (`0%` cache discount)
  - Batch processing: `50%` off — https://docs.mistral.ai/inference/pricing/ — checked 2026-12-17

---

## Groq (Open-Weight Hosted Models)
Source: https://console.groq.com/docs/models — checked 2026-12-17 (URL verified 2026-12-19)

- **GPT-OSS 120B (`gpt-oss-120b`, flagship):** input `$0.33` / output `$0.71` per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Prompt caching: read `$0.17` per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Batch processing: `50%` off — https://console.groq.com/docs/models — checked 2026-12-17
- **GPT-OSS 20B (`gpt-oss-20b`, mid):** input `$0.17` / output `$0.36` per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Prompt caching: read `$0.09` per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Batch processing: `50%` off — https://console.groq.com/docs/models — checked 2026-12-17
- **Llama 3.1 8B Instant (`llama-3.1-8b-instant`, small):** input `$0.05` / output `$0.08` per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Prompt caching: modeled conservatively at `$0.05` per 1M tokens (`cacheReadPricePer1M === inputPricePer1M`, `0%` cache discount)
  - Batch processing: `50%` off — https://console.groq.com/docs/models — checked 2026-12-17
