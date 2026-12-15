export type Tier = 1 | 2 | 3;
export type Model = {
  id: string;
  provider: string;
  label: string;
  input: number;
  output: number;
  tier: Tier;
  read?: number;
  write?: number;
  batch?: number;
  source: string;
  evidence: string;
};
const oa = "https://developers.openai.com/api/docs/pricing",
  oc = "https://developers.openai.com/api/docs/models/compare";
const an = "https://platform.claude.com/docs/en/about-claude/pricing",
  ac =
    "https://platform.claude.com/docs/en/about-claude/models/choosing-a-model";
const gg = "https://aistudio.google.com/docs/pricing",
  mi = "https://docs.mistral.ai/inference/pricing",
  mc = "https://docs.mistral.ai/inference/model-selection",
  ds = "https://api-docs.deepseek.com/quick_start/pricing/";
export const checked = "2026-12-16";
export const models: Model[] = [
  {
    id: "gpt-6.3-astra",
    provider: "OpenAI",
    label: "GPT-6.3 Astra",
    input: 8,
    output: 40,
    tier: 3,
    read: 0.4,
    write: 10,
    batch: 0.5,
    source: oa,
    evidence: oc,
  },
  {
    id: "gpt-6.2-sol",
    provider: "OpenAI",
    label: "GPT-6.2 Sol",
    input: 2,
    output: 10,
    tier: 2,
    read: 0.1,
    write: 2.5,
    batch: 0.5,
    source: oa,
    evidence: oc,
  },
  {
    id: "gpt-6-luna",
    provider: "OpenAI",
    label: "GPT-6 Luna",
    input: 0.1,
    output: 0.5,
    tier: 1,
    read: 0.01,
    write: 0.125,
    batch: 0.5,
    source: oa,
    evidence: oc,
  },
  {
    id: "claude-fable-5-2",
    provider: "Anthropic",
    label: "Claude Fable 5.2",
    input: 8,
    output: 40,
    tier: 3,
    read: 0.2,
    write: 10,
    batch: 0.5,
    source: an,
    evidence: "https://platform.claude.com/docs/en/models/overview",
  },
  {
    id: "claude-opus-5-5",
    provider: "Anthropic",
    label: "Claude Opus 5.5",
    input: 4,
    output: 20,
    tier: 3,
    read: 0.2,
    write: 5,
    batch: 0.5,
    source: an,
    evidence: ac,
  },
  {
    id: "claude-sonnet-5-5",
    provider: "Anthropic",
    label: "Claude Sonnet 5.5",
    input: 2,
    output: 10,
    tier: 2,
    read: 0.1,
    write: 2.5,
    batch: 0.5,
    source: an,
    evidence: ac,
  },
  {
    id: "claude-haiku-5-5",
    provider: "Anthropic",
    label: "Claude Haiku 5.5",
    input: 0.1,
    output: 0.5,
    tier: 1,
    read: 0.01,
    write: 0.125,
    batch: 0.5,
    source: an,
    evidence: ac,
  },
  {
    id: "gemini-4-carbon",
    provider: "Google",
    label: "Gemini 4 Carbon",
    input: 4,
    output: 20,
    tier: 3,
    read: 0.2,
    batch: 0.5,
    source: gg + "#gemini-4-carbon",
    evidence: gg + "#gemini-4-carbon",
  },
  {
    id: "gemini-4-neon",
    provider: "Google",
    label: "Gemini 4 Neon",
    input: 3,
    output: 15,
    tier: 3,
    read: 0.15,
    batch: 0.5,
    source: gg + "#gemini-4-neon",
    evidence: gg + "#gemini-4-neon",
  },
  {
    id: "gemini-4-hydrogen",
    provider: "Google",
    label: "Gemini 4 Hydrogen",
    input: 1.5,
    output: 7.5,
    tier: 2,
    read: 0.075,
    batch: 0.5,
    source: gg + "#gemini-4-hydrogen",
    evidence: gg + "#gemini-4-hydrogen",
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "Google",
    label: "Gemini 3.5 Flash-Lite",
    input: 0.3,
    output: 2.5,
    tier: 1,
    batch: 0.5,
    source: gg + "#gemini-3.5-flash-lite",
    evidence: gg + "#gemini-3.5-flash-lite",
  },
  {
    id: "mistral-large-4-0",
    provider: "Mistral",
    label: "Mistral Large 4",
    input: 0.7,
    output: 2.1,
    tier: 2,
    read: 0.07,
    source: mi,
    evidence: mc,
  },
  {
    id: "mistral-small-2603",
    provider: "Mistral",
    label: "Mistral Small 4",
    input: 0.15,
    output: 0.6,
    tier: 2,
    source: mi,
    evidence: mc,
  },
  {
    id: "ministral-3b-2512",
    provider: "Mistral",
    label: "Ministral 3 3B",
    input: 0.1,
    output: 0.1,
    tier: 1,
    source: mi,
    evidence: mc,
  },
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    label: "DeepSeek V4 Pro (peak)",
    input: 1.32,
    output: 3.96,
    tier: 2,
    read: 0.044,
    source: ds,
    evidence: ds,
  },
  {
    id: "deepseek-flash",
    provider: "DeepSeek",
    label: "DeepSeek V4.1 Flash (peak)",
    input: 0.3,
    output: 1.2,
    tier: 2,
    read: 0.006,
    source: ds,
    evidence: ds,
  },
  {
    id: "openai/gpt-oss-120b",
    provider: "Groq",
    label: "GPT-OSS 120B",
    input: 0.33,
    output: 0.71,
    tier: 2,
    read: 0.17,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    evidence: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
  },
  {
    id: "qwen/qwen3.8-27b",
    provider: "Groq",
    label: "Qwen 3.8 27B",
    input: 0.8,
    output: 4,
    tier: 2,
    source: "https://console.groq.com/docs/model/qwen/qwen3.8-27b",
    evidence: "https://console.groq.com/docs/model/qwen/qwen3.8-27b",
  },
  {
    id: "openai/gpt-oss-20b",
    provider: "Groq",
    label: "GPT-OSS 20B",
    input: 0.17,
    output: 0.36,
    tier: 1,
    read: 0.09,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    evidence: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
  },
];
export const tasks = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
] as const;
export const qualities = [
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
] as const;
export type Task = (typeof tasks)[number];
export type Quality = (typeof qualities)[number];
// Conservative task-specific screening, not a measured quality equivalence guarantee.
export function tierFor(m: Model, t: Task): Tier {
  if (
    m.id === "ministral-3b-2512" &&
    !["classification/extraction", "summarisation"].includes(t)
  )
    return 1;
  return m.tier;
}
export function requiredTier(t: Task, q: Quality): Tier {
  if (q === "must stay frontier") return 3;
  if (t === "code generation" || t === "agentic/multi-step" || t === "RAG/Q&A")
    return 2;
  return q === "cheapest that works" ? 1 : 2;
}
