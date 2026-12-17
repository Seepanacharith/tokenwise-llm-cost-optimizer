# Model tiers — provisional screening

Tier 3: frontier candidate; Tier 2: balanced candidate; Tier 1: economy candidate. The table uses provider capability descriptions, not measured cross-provider equivalence. Each row links to provider evidence; validate placements with task-specific benchmark scores and real workload testing before submission.

| Model | chat | classification/extraction | summarisation | code generation | RAG/Q&A | agentic/multi-step | Evidence |
|---|---:|---:|---:|---:|---:|---:|---|
| GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 | https://developers.openai.com/api/docs/models/compare |
| GPT-6.2 Sol | 2 | 2 | 2 | 2 | 2 | 2 | https://developers.openai.com/api/docs/models/compare |
| GPT-6 Luna | 1 | 1 | 1 | 1 | 1 | 1 | https://developers.openai.com/api/docs/models/compare |
| Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 | https://platform.claude.com/docs/en/models/overview |
| Claude Opus 5.5 | 3 | 3 | 3 | 3 | 3 | 3 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |
| Claude Sonnet 5.5 | 2 | 2 | 2 | 2 | 2 | 2 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |
| Claude Haiku 5.5 | 1 | 1 | 1 | 1 | 1 | 1 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |
| Gemini 4 Carbon | 3 | 3 | 3 | 3 | 3 | 3 | https://aistudio.google.com/docs/pricing#gemini-4-carbon |
| Gemini 4 Hydrogen | 2 | 2 | 2 | 2 | 2 | 2 | https://aistudio.google.com/docs/pricing#gemini-4-hydrogen |
| Gemini 4 Neon | 3 | 3 | 3 | 3 | 3 | 3 | https://aistudio.google.com/docs/pricing#gemini-4-neon |
| Gemini 3.5 Flash-Lite | 1 | 1 | 1 | 1 | 1 | 1 | https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite |
| Mistral Large 4 | 2 | 2 | 2 | 2 | 2 | 2 | https://docs.mistral.ai/inference/model-selection |
| Mistral Small 4 | 2 | 2 | 2 | 2 | 2 | 2 | https://docs.mistral.ai/inference/model-selection |
| Ministral 3 3B | — | 1 | 1 | — | — | — | https://docs.mistral.ai/inference/model-selection |
| DeepSeek V4 Pro (peak) | 2 | 2 | 2 | 2 | 2 | 2 | https://api-docs.deepseek.com/quick_start/pricing/ |
| DeepSeek V4.1 Flash (peak) | 2 | 2 | 2 | 2 | 2 | 2 | https://api-docs.deepseek.com/quick_start/pricing/ |
| GPT-OSS 120B | 2 | 2 | 2 | 2 | 2 | 2 | https://console.groq.com/docs/model/openai/gpt-oss-120b |
| Qwen 3.8 27B | 2 | 2 | 2 | 2 | 2 | 2 | https://console.groq.com/docs/model/qwen/qwen3.8-27b |
| GPT-OSS 20B | 1 | 1 | 1 | 1 | 1 | 1 | https://console.groq.com/docs/model/openai/gpt-oss-20b |

## Judgment
OpenAI/Anthropic top models and Gemini Carbon/Neon provisionally placed in tier 3 from provider positioning; mid-size and reasoning-capable models placed in tier 2; smallest/economy models in tier 1. DeepSeek V4 Pro is conservatively tier 2 pending independent comparative evidence. Ministral 3B is only considered for simple classification and summarisation. Code generation, RAG and agentic tasks require at least tier 2 even with cheapest preference. Frontier must remain tier 3. These placements are judgment, not guaranteed task-level quality. Need independent benchmark evidence and customer task evaluation for final submission.

## December 17 eligibility policy
A dash means excluded by the product's conservative task policy, not that the API cannot execute that task. A model must meet the task floor and input/output limits in the registry; preview availability (Qwen 27B) is not assumed for new migrations. The existing model still has a baseline estimate if it fails the policy, but its discounted spend is not promoted as a compatible recommendation. No benchmark-based equivalence or live accuracy test was established today; the remaining tiers retain their provisional status and source links.
