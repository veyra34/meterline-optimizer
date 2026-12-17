# Pricing Sources

All prices are in USD per 1M tokens. Checked on **2026-12-17**.
Note: Providers frequently adjust rates; always verify any legacy/promotional tiers on the linked official URLs.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-17)
- **Claude Opus 5.5 (flagship):** input $4.00 / output $20.00 per 1M tokens
  - Prompt caching: 5m write $5.00 / 1h write $8.00 / hit $0.20 per 1M tokens
  - Batch processing: input $2.00 / output $10.00 per 1M tokens (50% off)
- **Claude Sonnet 5.5 (mid):** input $2.00 / output $10.00 per 1M tokens
  - Prompt caching: 5m write $2.50 / 1h write $4.00 / hit $0.10 per 1M tokens
  - Batch processing: input $1.00 / output $5.00 per 1M tokens (50% off)
- **Claude Haiku 5.5 (small, prompts up to 100K):** input $0.10 / output $0.50 per 1M tokens
  - Prompt caching: 5m write $0.125 / 1h write $0.20 / hit $0.01 per 1M tokens
  - Batch processing: input $0.05 / output $0.25 per 1M tokens (50% off)

## OpenAI
Source: https://developers.openai.com/api/docs/pricing (checked 2026-12-17)
*(Verify exact current tiers on the official OpenAI pricing page before final submission)*
- **gpt-6.1-sol (flagship, up to 272K context):** input $2.00 / output $10.00 per 1M tokens
- **gpt-6.1-terra (mid):** input $1.00 / output $5.00 per 1M tokens
- **gpt-6-luna (small):** input $0.10 / output $0.50 per 1M tokens
- *Caching & Batch:* OpenAI typically offers ~50% off on Batch API and discounted cached-input reads; verify exact cache-read rate per model on the official page.

## Google (Gemini)
Source: https://cloud.google.com/model-garden/pricing and https://aistudio.google.com/docs/pricing (checked 2026-12-17)
- **Gemini 4 Carbon (flagship, global, effective Dec 1, 2026):** input $4.00 / output $20.00 per 1M tokens
  - Prompt caching read: ~$0.20 per 1M tokens (verify exact TTL rules on page)
- **Gemini 4 Hydrogen (mid, global):** input $1.50 / output $7.50 per 1M tokens
  - Prompt caching read: ~$0.075 per 1M tokens
- **Gemini 2.5 Flash-Lite (small):** input $0.10 / output $0.40 per 1M tokens
  - *(Note: Gemini 3.8 Flash promotional rate is $0.75 / $3.75 through Dec 31, 2026.)*

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing/ (checked 2026-12-17)
- **deepseek-v4-pro (`DeepSeek-V4-Pro-0813`, flagship):**
  - Peak (01:00–04:00 & 06:00–10:00 UTC Mon–Fri): input $1.32 / output $3.96 / cache hit $0.044 per 1M tokens
  - Off-peak (50% off): input $0.66 / output $1.98 / cache hit $0.022 per 1M tokens
- **deepseek-flash (`DeepSeek-V4.1-Flash-1017`, mid/small value tier):**
  - Peak: input $0.30 / output $1.20 / cache hit $0.006 per 1M tokens
  - Off-peak (50% off): input $0.15 / output $0.60 / cache hit $0.003 per 1M tokens
- **Batch pricing:** DeepSeek does not have a separate 24h Batch API discount; instead, off-peak scheduling serves the same async cost-reduction role (50% off peak).

## Mistral
Source: https://mistral.ai/pricing/ (checked 2026-12-17)
*(Verify exact current pay-as-you-go API rates on mistral.ai/pricing/)*
- **Mistral Large (flagship):** ~input $2.00 / output $6.00 per 1M tokens
- **Mistral Medium (mid):** ~input $0.40 / output $2.00 per 1M tokens
- **Mistral Small (small):** ~input $0.10 / output $0.30 per 1M tokens

## Groq (Open-Weight Hosted Models)
Source: Groq pricing docs (checked 2026-12-17; verify self-serve console availability)
- **GPT-OSS 120B (flagship hosted open-weight):** input $0.33 / output $0.71 / cached $0.17 per 1M tokens
- **GPT-OSS 20B (mid hosted open-weight):** input $0.17 / output $0.36 / cached $0.09 per 1M tokens
- **Llama 3.1 8B Instant (small):** Enterprise / Contact Sales on Groq (historical self-serve reference was ~$0.05 / $0.08 per 1M tokens).
- *Batch & Caching:* Groq supports ~50% off Batch API on eligible models (24h–7d window) and ~50% off cached input tokens.