import {
  models,
  tasks,
  qualities,
  requiredTier,
  tierFor,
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
    return Object.fromEntries(fields.map((k) => [k, r[k]])) as Workload;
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
  let plain = 0,
    cache = 0,
    batch = 0;
  for (const { m, fraction } of parts) {
    const b = baseline(w, m) * fraction;
    plain += b;
    const batchFraction = m.batch === undefined ? 0 : w.batch / 100;
    // Partition batch traffic and interactive traffic. No assumed batch/cache stacking.
    const eligiblePrefix = (w.input * w.prefix) / 100;
    const prefixPrice =
      m.read === undefined
        ? m.input
        : 0.8 * m.read + 0.2 * (m.write ?? m.input);
    const perTokenSaving =
      eligiblePrefix >= 4096 ? Math.max(0, m.input - prefixPrice) : 0;
    cache +=
      (w.requests *
        fraction *
        (1 - batchFraction) *
        eligiblePrefix *
        perTokenSaving) /
      1e6;
    batch += b * batchFraction * (1 - (m.batch ?? 1));
  }
  return { plain, cache, batch, total: Math.max(0, plain - cache - batch) };
}
export function optimize(w: Workload) {
  const current = models.find((m) => m.id === w.model)!;
  const before = baseline(w, current);
  const min = requiredTier(w.task, w.quality);
  const eligible = models.filter(
    (m) =>
      tierFor(m, w.task) >= min &&
      !(
        m.id === "ministral-3b-2512" &&
        !["classification/extraction", "summarisation"].includes(w.task)
      ),
  );
  const candidates = eligible
    .map((m) => ({
      model: m,
      base: baseline(w, m),
      ...scenario(w, [{ m, fraction: 1 }]),
    }))
    .sort((a, b) => a.total - b.total || a.model.id.localeCompare(b.model.id));
  let best = {
    parts: [{ m: current, fraction: 1 }],
    kind: "Keep current model",
    ...scenario(w, [{ m: current, fraction: 1 }]),
  };
  for (const a of candidates) {
    if (a.base <= before && a.total < best.total - 1e-9)
      best = {
        parts: [{ m: a.model, fraction: 1 }],
        kind:
          a.model.id === current.id
            ? "Keep current model"
            : "Model substitution",
        plain: a.plain,
        cache: a.cache,
        batch: a.batch,
        total: a.total,
      };
  }
  // Only model splitting for simple requests; no routing below the quality floor.
  if (
    ["chat", "classification/extraction", "summarisation"].includes(w.task) &&
    w.quality !== "must stay frontier" &&
    tierFor(current, w.task) >= min
  ) {
    for (const a of candidates.filter(
      (x) => x.model.id !== current.id && x.model.tier <= current.tier,
    )) {
      const parts = [
        { m: current, fraction: 0.7 },
        { m: a.model, fraction: 0.3 },
      ];
      const s = scenario(w, parts);
      if (s.plain <= before && s.total < best.total - 1e-9)
        best = { parts, kind: "Route 30% of easy requests", ...s };
    }
  }
  const substitution =
    best.kind === "Model substitution" ? Math.max(0, before - best.plain) : 0;
  const routing = best.kind.startsWith("Route")
    ? Math.max(0, before - best.plain)
    : 0;
  // Routing is also surfaced as an alternative scenario even if full substitution wins.
  const routingOptions = eligible
    .filter(
      (m) =>
        m.id !== current.id &&
        tierFor(current, w.task) >= min &&
        ["chat", "classification/extraction", "summarisation"].includes(
          w.task,
        ) &&
        w.quality !== "must stay frontier",
    )
    .map((m) => ({
      model: m.label,
      monthly: scenario(w, [
        { m: current, fraction: 0.7 },
        { m, fraction: 0.3 },
      ]).total,
    }))
    .filter((x) => x.monthly < before)
    .sort((a, b) => a.monthly - b.monthly);
  return {
    workload: w,
    current: current.label,
    before,
    after: best.total,
    savings: Math.max(0, before - best.total),
    recommendation: best.parts
      .map((p) => `${Math.round(p.fraction * 100)}% ${p.m.label}`)
      .join(" + "),
    kind: best.kind,
    qualityWarning: tierFor(current, w.task) < min,
    alternatives: candidates
      .slice(0, 3)
      .map((x) => ({
        model: x.model.label,
        provider: x.model.provider,
        tier: tierFor(x.model, w.task),
        monthly: x.total,
        source: x.model.source,
      })),
    routingOption: routingOptions[0] ?? null,
    levers: { substitution, cache: best.cache, batch: best.batch, routing },
  };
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
