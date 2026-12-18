import {
  models,
  tasks,
  qualities,
  requiredTier,
  tierFor,
  supportsTask,
  fitsTokens,
  type Model,
  type Task,
  type Quality,
} from "./registry.js";
export type Workload = {
  model: string;
  requests: number;
  input: number;
  output: number;
  task: Task;
  quality: Quality;
  prefix: number;
  batch: number;
};
export const fields = [
  "model",
  "requests",
  "input",
  "output",
  "task",
  "quality",
  "prefix",
  "batch",
] as const;
export function validate(raw: unknown): Workload[] {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 12)
    throw Error("Enter 1–12 workload lines.");
  return raw.map((x: unknown, i: number) => {
    if (!x || typeof x !== "object" || Array.isArray(x))
      throw Error(`Line ${i + 1}: invalid object`);
    const r = x as Record<string, unknown>;
    if (
      !models.some((m) => m.id === r.model) ||
      !tasks.includes(r.task as Task) ||
      !qualities.includes(r.quality as Quality)
    )
      throw Error(`Line ${i + 1}: choose a valid model, task and quality.`);
    for (const [k, lo, hi] of [
      ["requests", 0, 1e9],
      ["input", 1, 16000],
      ["output", 0, 8000],
      ["prefix", 0, 100],
      ["batch", 0, 100],
    ] as const) {
      const v = r[k];
      if (typeof v !== "number" || !Number.isSafeInteger(v) || v < lo || v > hi)
        throw Error(
          `Line ${i + 1}: ${k} must be an integer from ${lo} to ${hi}.`,
        );
    }
    const w = Object.fromEntries(fields.map((k) => [k, r[k]])) as Workload;
    const model = models.find((m) => m.id === w.model)!;
    if (!fitsTokens(model, w.input, w.output))
      throw Error(`Line ${i + 1}: input/output exceeds the model's token limits.`);
    return w;
  });
}
export function validateIntake(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw Error("Invalid intake JSON");
  const obj = raw as Record<string, unknown>;
  const lines = validate(obj.lines);
  if (!Array.isArray(obj.inferred) || obj.inferred.length !== lines.length)
    throw Error("Missing inference markers");
  const inferred = obj.inferred.map((v: unknown) => {
    if (!Array.isArray(v) || !v.every((k) => fields.includes(k)))
      throw Error("Invalid inference marker");
    return [...new Set(v)] as string[];
  });
  return { lines, inferred };
}
export function baseline(w: Workload, m: Model) {
  return (w.requests * (w.input * m.input + w.output * m.output)) / 1e6;
}
type Part = { m: Model; fraction: number };
function scenario(w: Workload, parts: Part[]) {
  let plain = 0, cache = 0, batch = 0;
  for (const { m, fraction } of parts) {
    const count = w.requests * fraction;
    const b = baseline(w, m) * fraction;
    plain += b;
    const batchFraction = m.batch === undefined ? 0 : w.batch / 100;
    const interactive = count * (1 - batchFraction);
    // Batch and interactive requests are disjoint, and cache affects only input.
    const repeated = Math.floor(w.input * w.prefix / 100);
    const eligiblePrefix = Math.min(repeated, Math.max(0, w.input - (m.cacheTail ?? 0)));
    if (m.read !== undefined && m.cacheMin !== undefined && eligiblePrefix >= m.cacheMin) {
      // A cold workload needs an initial miss per model. 80% is an assumption,
      // never more than the number of calls after that first miss.
      const hits = Math.min(interactive * 0.8, Math.max(0, interactive - 1));
      const misses = interactive - hits;
      const avoiding = hits * (m.input - m.read) - misses * ((m.write ?? m.input) - m.input);
      // Only enable caching when the projected read/write economics benefit the user.
      cache += Math.max(0, eligiblePrefix * avoiding / 1e6);
    }
    batch += b * batchFraction * (1 - (m.batch ?? 1));
  }
  return { plain, cache, batch, total: Math.max(0, plain - cache - batch) };
}
export function estimateModelCost(w: Workload, m: Model) {
  return scenario(w, [{ m, fraction: 1 }]);
}
export function optimize(w: Workload) {
  const current = models.find((m) => m.id === w.model)!;
  const before = baseline(w, current);
  const min = requiredTier(w.task, w.quality);
  const meetsRequirements = (m: Model) =>
    supportsTask(m, w.task) && tierFor(m, w.task) >= min &&
    fitsTokens(m, w.input, w.output);
  const currentEligible = meetsRequirements(current);
  const eligible = models.filter((m) =>
    meetsRequirements(m) && (!m.preview || m.id === current.id));
  const candidates = eligible
    .map((m) => ({ model: m, base: baseline(w, m), ...estimateModelCost(w, m) }))
    .sort((a, b) => a.total - b.total || a.model.id.localeCompare(b.model.id));
  // Do not count savings from keeping an incompatible model. A more expensive
  // eligible option is still visible in alternatives, not sold as a saving.
  const statusQuo = currentEligible ? estimateModelCost(w, current) :
    { plain: before, cache: 0, batch: 0, total: before };
  let best = {
    parts: [{ m: current, fraction: 1 }],
    kind: currentEligible ? "Keep current model" : "No eligible cost-saving migration",
    compatible: currentEligible,
    ...statusQuo,
  };
  for (const a of candidates) {
    if (a.base <= before && (a.total < best.total - 1e-9 ||
      (!best.compatible && a.total <= best.total))) {
      best = {
        parts: [{ m: a.model, fraction: 1 }],
        kind: a.model.id === current.id ? "Keep current model" : "Model substitution",
        compatible: true,
        plain: a.plain, cache: a.cache, batch: a.batch, total: a.total,
      };
    }
  }
  // Route only simple, truly lower-cost traffic, and only if both models meet
  // the quality policy. Compare to optimized current setup, not list prices.
  const routingScenarios = currentEligible &&
    ["chat", "classification/extraction", "summarisation"].includes(w.task) &&
    w.quality !== "must stay frontier"
    ? candidates.filter((a) => a.model.id !== current.id &&
        tierFor(a.model, w.task) <= tierFor(current, w.task))
      .map((a) => {
        const parts = [{ m: current, fraction: 0.7 }, { m: a.model, fraction: 0.3 }];
        return { model: a.model, parts, ...scenario(w, parts) };
      })
      .filter((s) => s.plain <= before && s.total < statusQuo.total - 1e-9)
      .sort((a, b) => a.total - b.total || a.model.id.localeCompare(b.model.id))
    : [];
  const routed = routingScenarios[0];
  if (routed && routed.total < best.total - 1e-9)
    best = { ...routed, kind: "Route 30% of easy requests", compatible: true };
  const substitution = best.kind === "Model substitution" ? Math.max(0, before - best.plain) : 0;
  const routing = best.kind.startsWith("Route") ? Math.max(0, before - best.plain) : 0;
  return {
    workload: w,
    current: current.label,
    before,
    after: best.total,
    savings: Math.max(0, before - best.total),
    recommendation: best.compatible
      ? best.parts.map((p) => `${Math.round(p.fraction * 100)}% ${p.m.label}`).join(" + ")
      : "baseline only; quality policy not met",
    kind: best.kind,
    qualityWarning: !currentEligible,
    qualityCompatible: best.compatible,
    alternatives: candidates.slice(0, 3).map((x) => ({
      model: x.model.label, provider: x.model.provider,
      tier: tierFor(x.model, w.task), monthly: x.total, source: x.model.source,
    })),
    routingOption: routed ? { model: routed.model.label, monthly: routed.total } : null,
    levers: { substitution, cache: best.cache, batch: best.batch, routing },
  };
}
export function followUpFor(savings: number) {
  const cents = Math.round(savings * 100);
  return cents < 5000 ? "price-updates" : cents > 100000 ? "consultation" : null;
}
export function report(raw: unknown) {
  const workloads = validate(raw);
  const lines = workloads.map(optimize);
  const before = lines.reduce((s, l) => s + l.before, 0),
    after = lines.reduce((s, l) => s + l.after, 0);
  const savings = Math.max(0, before - after);
  return {
    lines,
    before,
    after,
    savings,
    annual: savings * 12,
    commitment: after * 0.2,
    withCommitment: after * 0.8,
    levers: {
      substitution: lines.reduce((s, l) => s + l.levers.substitution, 0),
      cache: lines.reduce((s, l) => s + l.levers.cache, 0),
      batch: lines.reduce((s, l) => s + l.levers.batch, 0),
      routing: lines.reduce((s, l) => s + l.levers.routing, 0),
    },
  };
}
