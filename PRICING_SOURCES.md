# Pricing sources

Standard paid USD per million billed text tokens. Checked 2026-12-16 against official pages. Recheck submission week. DeepSeek uses peak rates; currently two direct API models listed, not three. Explicit storage pricing not assumed. No tools, taxes or long-context pricing in scope.

## OpenAI
- GPT-6.3 Astra (gpt-6.3-astra): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.4; write $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Batch: input $4 / output $20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol (gpt-6.2-sol): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.1; write $2.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Batch: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna (gpt-6-luna): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.01; write $0.125 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

## Anthropic
- Claude Fable 5.2 (claude-fable-5-2): input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: read $0.2; write $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5 (claude-opus-5-5): input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: read $0.2; write $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5 (claude-sonnet-5-5): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: read $0.1; write $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5 (claude-haiku-5-5): input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: read $0.01; write $0.125 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google
- Gemini 4 Carbon (gemini-4-carbon): input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-16
  - Prompt caching: read $0.2; miss assumed at normal input rate per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-16
  - Batch: input $2 / output $10 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-carbon — checked 2026-12-16
- Gemini 4 Hydrogen (gemini-4-hydrogen): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-hydrogen — checked 2026-12-16
  - Prompt caching: read $0.075; miss assumed at normal input rate per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-hydrogen — checked 2026-12-16
  - Batch: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-hydrogen — checked 2026-12-16
- Gemini 4 Neon (gemini-4-neon): input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-neon — checked 2026-12-16
  - Prompt caching: read $0.15; miss assumed at normal input rate per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-neon — checked 2026-12-16
  - Batch: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-4-neon — checked 2026-12-16
- Gemini 3.5 Flash-Lite (gemini-3.5-flash-lite): input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite — checked 2026-12-16
  - Batch: input $0.15 / output $1.25 per 1M tokens — https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite — checked 2026-12-16

## Mistral
- Mistral Large 4 (mistral-large-4-0): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Prompt caching: read $0.07; miss assumed at normal input rate per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Mistral Small 4 (mistral-small-2603): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 3B (ministral-3b-2512): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16

## DeepSeek
- DeepSeek V4 Pro (peak) (deepseek-v4-pro): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
  - Prompt caching: read $0.044; miss assumed at normal input rate per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- DeepSeek V4.1 Flash (peak) (deepseek-flash): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
  - Prompt caching: read $0.006; miss assumed at normal input rate per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16

## Groq
- GPT-OSS 120B (openai/gpt-oss-120b): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-16
  - Prompt caching: read $0.17; miss assumed at normal input rate per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-16
- Qwen 3.8 27B (qwen/qwen3.8-27b): input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/model/qwen/qwen3.8-27b — checked 2026-12-16
- GPT-OSS 20B (openai/gpt-oss-20b): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-16
  - Prompt caching: read $0.09; miss assumed at normal input rate per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-16

Model labels and prices are a selected registry, not a completeness claim. Gemini 3.5 Flash-Lite cache storage pricing is excluded from the engine, so its caching lever is disabled. Mistral, DeepSeek and Groq batch discounts not modeled without confirmed terms. Cache misses/writes and assumed hit rates are explained in ARCHITECTURE.md. DeepSeek peak/off-peak scheduling is not modeled. The 20% Meterline scenario is fictional and comes from the assignment, not a provider quote.

## Scope of the price check

On 2026-12-16 IST the provider tables were compared with all 19 standard global paid text rates, cache reads and enabled batch prices. This is a price lookup, not a benchmark or an invoice. No regional processing, fast tiers, tool calls or free allowances. The form limits inputs to 16,000 and outputs to 8,000 billed tokens per request to stay in short-context pricing, including the Claude Haiku 100k and OpenAI 272k input thresholds. The engine checks published model context and available output limits separately; where Mistral does not publish a separate output cap in its model card, the form limit remains a product assumption.

- [OpenAI caching](https://developers.openai.com/api/docs/guides/prompt-caching/) lists a 1,024-token minimum for these models. Prices above use 30-minute writes. [Anthropic caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) lists 512 for the selected models. Prices use 5-minute writes. The December 17 estimator now uses those documented minima and caps expected hits at 80% after accounting for at least one initial miss.
- Gemini 4 uses implicit caching. Recheck before January 12, 2027 because Google announces a change in write pricing. Flash-Lite lists $0.03 cached input plus $1 per million tokens per hour of storage. This lever stays off without a duration.
- Use the API table and model pages for [Large](https://docs.mistral.ai/models/mistral-large-4-0), [Small](https://docs.mistral.ai/models/mistral-small-4-0-26-03) and [Ministral](https://docs.mistral.ai/models/ministral-3-3b-25-12). These resolve the IDs and the generic Mistral marketing FAQ's conflicting example. [Medium 3.5](https://docs.mistral.ai/models/mistral-medium-3-5-26-04) is deprecated. Small occupies the middle of this selection.
- DeepSeek peak hours are 01:00–04:00 and 06:00–10:00 UTC weekdays excluding Chinese public holidays. Other times cost half the rates above. The two legacy Flash names now point to one model. There is no third distinct direct option in the table.
- [Groq](https://console.groq.com/docs/models) lists Qwen as a preview. Check availability before adopting it. Its context is 131,072 and max output 16,384. Both GPT-OSS entries allow 65,536 output tokens in 131,072 context.

## December 17: eligibility and cache mechanics review
Rates in the ledger retain the December 16 verification date; this review changed mechanics, not the price snapshot.

| Model group | Token limits used | Cache modeling and evidence |
|---|---|---|
| OpenAI selected GPT-6 models | 1,050,000 context; 128,000 output | 1,024 repeated tokens, 30-minute writes; [comparison](https://developers.openai.com/api/docs/models/compare), [cache guide](https://developers.openai.com/api/docs/guides/prompt-caching) |
| Claude selected models | 1,000,000 context; 128,000 output | 512 repeated tokens, 5-minute writes; [model overview](https://platform.claude.com/docs/en/models/overview), [cache guide](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) |
| Gemini 4 | 1,048,576 total; 65,536 normal synchronous output | 4,096 minimum, no current write or storage surcharge; conservatively leave the final 2,050 input tokens uncached. [Caching](https://aistudio.google.com/docs/caching), [Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon), [Neon](https://aistudio.google.com/docs/models/gemini-4-neon), [Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen) |
| Gemini 3.5 Flash-Lite | 1,048,576 input (engine treats as combined conservatively); 65,536 output | Cache disabled because storage duration is not available. [Model card](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) |
| Mistral Large 4 / Small 4 / Ministral 3B | 1M / 256K / 256K context; no separate output maximum confirmed | 4,096 assumed conservative prefix for Large only; others remain disabled. [Large](https://docs.mistral.ai/models/mistral-large-4-0), [Small](https://docs.mistral.ai/models/mistral-small-4-0-26-03), [Ministral](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek selected models | 1M context; 384K maximum output | 4,096 conservative estimate, not a guaranteed provider threshold. [Prices and limits](https://api-docs.deepseek.com/quick_start/pricing/), [cache matching rules](https://api-docs.deepseek.com/guides/kv_cache/) |
| Groq GPT-OSS 120B/20B and Qwen 27B | 131,072 context; 65,536 / 65,536 / 16,384 output | 1,024 conservative prefix for GPT-OSS (published range across models is 128–1,024); Qwen cache not modeled and preview excluded from new migrations. [Model catalog](https://console.groq.com/docs/models), [cache guide](https://console.groq.com/docs/prompt-caching) |

The 80% hit ceiling and 30% routing share are explicit scenario assumptions, not measured customer hit or classifier accuracy. In a small workload, an initial cache miss can outweigh read savings; the engine then does not recommend caching. Provider tokenization, model-specific overhead and actual request timing still require verification. Batch rates remain those in the dated ledger; no additional provider batch discounts are inferred from feature availability.
