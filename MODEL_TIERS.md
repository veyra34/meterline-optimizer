# Model Quality Tiers

Each model is grouped into quality tiers per task type (`chat`, `classification`, `summarisation`, `code`, `rag`, `agentic`).
Placements are based on public provider positioning, official documentation, and benchmark ecosystems (e.g., Chatbot Arena / LMSYS, SWE-bench, MMLU-Pro).

## Tier Definitions
- **Frontier (`must stay frontier`):** Flagship reasoning, complex multi-step agentic workflows, and hard code generation.
- **Good enough (`good enough is fine`):** Balanced production intelligence suitable for chat, RAG, summarisation, and standard coding.
- **Cheapest (`cheapest that works`):** High-volume, latency-sensitive routing, tagging, extraction, and simple classification.

## Provider Tier Mapping (18 Models)

| Provider | Flagship (Frontier) | Mid-Tier (Good Enough) | Small (Cheapest) |
| :--- | :--- | :--- | :--- |
| **Anthropic** | Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| **OpenAI** | gpt-6.1-sol | gpt-6.1-terra | gpt-6-luna |
| **Google** | Gemini 4 Carbon | Gemini 4 Hydrogen | Gemini 2.5 Flash-Lite |
| **DeepSeek** | DeepSeek V4 Pro | DeepSeek V4.1 Flash (Think) | DeepSeek V4.1 Flash (Non-Think) |
| **Mistral** | Mistral Large | Mistral Medium | Mistral Small |
| **Groq (Open-Weight)** | GPT-OSS 120B | GPT-OSS 20B | Llama 3.1 8B Instant |

## Sources & Judgment Calls
- **Anthropic Docs:** https://platform.claude.com/docs/en/about-claude/pricing — explicitly positions Opus 5.5 for *"long-running agentic coding and knowledge work"*, Sonnet 5.5 as *"best combination of speed and intelligence"*, and Haiku 5.5 for *"high-volume, latency-sensitive tasks such as classification, extraction, and routing"*.
- **OpenAI Docs:** https://developers.openai.com/api/docs/pricing — Sol/Terra/Luna represent the flagship/mid/small hierarchy as of late 2026.
- **Google Cloud Pricing:** https://cloud.google.com/model-garden/pricing — Gemini 4 Carbon/Hydrogen lead flagship and mid-tier multimodal workloads; Flash-Lite handles budget high-volume traffic.
- **DeepSeek Docs:** https://api-docs.deepseek.com/quick_start/pricing/ — Because DeepSeek consolidated around V4 Pro and V4.1 Flash (with Thinking vs. Non-Thinking modes), **judgment call:** we treat V4.1 Flash (Non-Think) as the small/cheap tier and V4.1 Flash (Think) as the mid-tier.
- **Where judgment was required:** For `classification`, small models (`Claude Haiku 5.5`, `gpt-6-luna`, `DeepSeek V4.1 Flash`) are explicitly allowed to serve `frontier` quality bars in our cost engine because extraction/tagging rarely benefits from flagship reasoning models. For `agentic` and `code`, small models are restricted to `cheapest` only.