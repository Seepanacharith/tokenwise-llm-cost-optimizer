import { models, tasks, qualities, checked } from "./lib/registry.js";
import { report, followUpFor, validate, validateIntake } from "./lib/engine.js";
const $ = (id) => document.getElementById(id),
  currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
const money = (v) => currency.format(v);
const fresh = () => ({
  model: models[0].id,
  requests: 100000,
  input: 6000,
  output: 500,
  task: "chat",
  quality: "good enough is fine",
  prefix: 75,
  batch: 30,
});
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let lines = [fresh()],
  inferred = [[]],
  last = null,
  shareId = null;
const storageKey = "tokenwise.workloads.v1";
const oldIds = new Map([
  ["mistral-large-4", "mistral-large-4-0"],
  ["mistral-small-4", "mistral-small-2603"],
  ["ministral-3-3b", "ministral-3b-2512"],
]);
const localNote = "Valid workloads are saved in this browser. Limit 12 lines.";
let revision = 0;
function restore() {
  $("storage").textContent = localNote;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const legacy = Array.isArray(saved);
    const workloads = legacy ? saved : saved.lines;
    for (const w of workloads) w.model = oldIds.get(w.model) ?? w.model;
    const checked = validateIntake({
      lines: workloads,
      inferred: legacy ? workloads.map(() => []) : saved.inferred,
    });
    lines = checked.lines;
    inferred = checked.inferred;
  } catch {
    $("storage").textContent =
      "Could not restore local data. Check the example values before calculating.";
  }
}
function persist() {
  try {
    validate(lines);
  } catch {
    $("storage").textContent =
      "Fix incomplete or invalid fields to save changes. Your last valid draft is preserved.";
    return;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify({ lines, inferred }));
    $("storage").textContent = localNote;
  } catch {
    $("storage").textContent =
      "Browser storage unavailable. Changes only last until reload.";
  }
}
const option = (v, t, cur) =>
  `<option value="${esc(v)}" ${cur === v ? "selected" : ""}>${esc(t)}</option>`;
const providers = [...new Set(models.map((m) => m.provider))];
function rates(id) {
  const m = models.find((m) => m.id === id);
  const note =
    m.provider === "DeepSeek"
      ? " · Peak rates"
      : m.id === "qwen/qwen3.8-27b"
        ? " · Preview"
        : "";
  return `<a href="${esc(m.source)}" target="_blank" rel="noopener">${esc(m.provider)} pricing</a> · $${m.input} input / $${m.output} output per 1M tokens${note}`;
}
function renderLines() {
  $("lines").innerHTML = lines
    .map((w, i) => {
      const marker = (k) =>
        inferred[i]?.includes(k)
          ? '<span class="inferred">AI inferred · review</span>'
          : "";
      const select = (k, label, opts) =>
        `<label>${label}${marker(k)}<select data-i="${i}" data-k="${k}">${opts}</select></label>`;
      const num = (k, label, min, max) =>
        `<label>${label}${marker(k)}<input data-i="${i}" data-k="${k}" type="number" inputmode="numeric" required min="${min}" max="${max}" step="1" value="${Number.isFinite(w[k]) ? w[k] : ""}"></label>`;
      const tools =
        lines.length === 1
          ? ""
          : `<div class="tools">
 <button type="button" data-move="-1" aria-label="Move workload ${i + 1} up" ${i === 0 ? "disabled" : ""}>↑</button>
 <button type="button" data-move="1" aria-label="Move workload ${i + 1} down" ${i === lines.length - 1 ? "disabled" : ""}>↓</button>
 <button type="button" data-remove aria-label="Remove workload ${i + 1}">Remove</button></div>`;
      return `<fieldset class="line" data-row="${i}" aria-labelledby="row-${i}">
 <div class="line-head"><h3 id="row-${i}"><span class="index">${String(i + 1).padStart(2, "0")}</span> Workload</h3>${tools}</div>
 <div class="fields">
 ${select(
   "model",
   "Provider / model",
   providers
     .map(
       (p) =>
         `<optgroup label="${p}">${models
           .filter((m) => m.provider === p)
           .map((m) => option(m.id, m.label, w.model))
           .join("")}</optgroup>`,
     )
     .join(""),
 )}
 ${num("requests", "Requests / month", 0, 1e9)}
 ${num("input", "Input tokens / request", 1, 16000)}
 ${num("output", "Output tokens / request", 0, 8000)}
 ${select("task", "Task type", tasks.map((t) => option(t, t, w.task)).join(""))}
 ${select("quality", "Quality requirement", qualities.map((t) => option(t, t, w.quality)).join(""))}
 ${num("prefix", "Repeated prefix (%)", 0, 100)}
 ${num("batch", "Can wait 24 hours (%)", 0, 100)}
 </div><p class="rate">${rates(w.model)}</p></fieldset>`;
    })
    .join("");
  $("add").disabled = lines.length >= 12;
}
function invalidate() {
  revision++;
  last = null;
  shareId = null;
  $("result").hidden = true;
  $("share-status").textContent = "";
  $("lead-status").textContent = "";
  $("error").textContent = "";
}
function refresh(i) {
  invalidate();
  persist();
  renderLines();
  $("lines").querySelector(`[data-row="${i}"] select`).focus();
}
$("lines").addEventListener("input", (e) => {
  const t = e.target,
    k = t.dataset.k,
    i = Number(t.dataset.i);
  if (!k) return;
  lines[i][k] = t.type === "number" ? t.valueAsNumber : t.value;
  if (k === "model")
    t.closest("fieldset").querySelector(".rate").innerHTML = rates(t.value);
  inferred[i] = inferred[i].filter((key) => key !== k);
  t.closest("label").querySelector(".inferred")?.remove();
  persist();
  invalidate();
});
$("lines").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t || lines.length <= 1) return;
  const i = Number(t.closest("fieldset").dataset.row);
  if (t.hasAttribute("data-remove")) {
    lines.splice(i, 1);
    inferred.splice(i, 1);
    refresh(Math.min(i, lines.length - 1));
  } else {
    const j = i + Number(t.dataset.move);
    for (const list of [lines, inferred])
      [list[i], list[j]] = [list[j], list[i]];
    refresh(j);
  }
});
$("add").onclick = () => {
  if (lines.length < 12) {
    lines.push(fresh());
    inferred.push([]);
    refresh(lines.length - 1);
  }
};
$("example").onclick = () => {
  if (
    (revision || hasSavedDraft()) &&
    !confirm("Replace your workloads with two example lines?")
  )
    return;
  lines = [
    fresh(),
    {
      ...fresh(),
      model: "claude-opus-5-5",
      requests: 200000,
      input: 1200,
      output: 120,
      task: "classification/extraction",
      quality: "cheapest that works",
      prefix: 0,
      batch: 100,
    },
  ];
  inferred = [[], []];
  refresh(0);
};
function hasSavedDraft() {
  try {
    return !!localStorage.getItem(storageKey);
  } catch {
    return false;
  }
}
function renderReport(r, publicView = false) {
  last = r;
  const { before, after, savings, annual, levers } = r;
  const offer = followUpFor(savings);
  const percent = before ? (100 * savings) / before : 0;
  const metrics = [
    ["Current / month", money(before)],
    ["Optimized / month", money(after)],
    ["Potential annual savings", money(annual)],
  ];
  $("report-content").innerHTML =
    `<div class="cards">${metrics.map(([a, b], i) => `<div class="metric"><small>${a}</small><strong class="${i === 2 ? "green" : ""}">${b}</strong></div>`).join("")}</div><p><strong>${money(savings)} / month · ${percent.toFixed(1)}% estimated reduction.</strong> ${offer === "price-updates" ? "Your setup has limited estimated savings; watch for price changes." : offer === "consultation" ? "High potential savings. A Meterline consultation could help validate quality and capture the opportunity." : "Validate model quality before changing production traffic."}</p><div class="breakdown"><h3>Monthly savings by lever</h3>${Object.entries(
      levers,
    )
      .map(
        ([k, v]) =>
          `<div class="bar-label"><span>${esc(k)}</span><strong>${money(v)}</strong></div><div class="bar" role="img" aria-label="${esc(k)}: ${money(v)}"><span style="width:${savings ? Math.min(100, (100 * v) / savings) : 0}%"></span></div>`,
      )
      .join(
        "",
      )}<p class="hint">Model change or routing first, then cache and batch on separate request portions. Meterline's fictional 20% discount adds ${money(r.commitment)}/month separately (estimated spend ${money(r.withCommitment)}).</p></div>${r.lines.map((l, i) => `<article class="line"><h3>Workload ${i + 1} · ${esc(l.workload.task)}</h3><p>${esc(l.current)} → ${esc(l.recommendation)} · ${money(l.before)} → ${money(l.after)} / month · <strong>${money(l.savings)} saved / month</strong></p><p>${esc(l.kind)}: ${l.qualityCompatible === false ? "No cost-saving eligible migration found; review the alternatives, which may cost more." : "Estimated cost among eligible scenarios; validate task quality before migration."}</p>${l.qualityWarning ? '<p class="error">Current model does not satisfy the provisional task or quality policy. Verify production quality before adopting a replacement.</p>' : ""}<p class="hint">${l.workload.requests.toLocaleString()} requests/month, ${l.workload.input} input / ${l.workload.output} output tokens. ${l.routingOption ? `Alternative routing: 30% ${esc(l.routingOption.model)}, ${money(l.routingOption.monthly)}/month.` : "No eligible lower-cost routing scenario."}</p><div class="table-wrap"><table><thead><tr><th>Alternative</th><th>Provisional tier</th><th>Optimized / month</th><th>Trade-off</th></tr></thead><tbody>${l.alternatives.map((a) => `<tr><td><a href="${esc(a.source)}" target="_blank" rel="noopener">${esc(a.provider)} · ${esc(a.model)}</a></td><td>${a.tier === 3 ? "Frontier" : a.tier === 2 ? "Balanced" : "Economy"}</td><td>${money(a.monthly)}</td><td>${a.monthly > l.after ? `Costs ${money(a.monthly - l.after)} more/month than the recommended scenario. ` : a.monthly < l.after ? `Costs ${money(l.after - a.monthly)} less/month than the recommended scenario; verify eligibility. ` : "Same estimated monthly cost as the recommended scenario. "}${a.tier === 3 ? "Frontier tier (provisional); test accuracy and latency." : a.tier === 2 ? "Balanced tier (provisional); test task accuracy and latency." : "Economy tier (provisional); higher quality risk on complex tasks. Benchmark before switching."}</td></tr>`).join("")}</tbody></table></div></article>`).join("")}<p class="note">Price snapshot ${checked}. Public report estimates are not guaranteed savings.</p>`;
  $("result").hidden = false;
  $("share-area").hidden = publicView;
  $("lead").reset();
  const interest = $("lead").elements.namedItem("interest");
  interest.disabled = publicView || !offer;
  interest.value = offer ?? "";
  $("follow-up").hidden = interest.disabled;
  $("interest-label").textContent = offer === "consultation"
    ? "Contact me about a cost review (optional)."
    : "Contact me about model price changes (optional).";
  $("result").focus();
}
$("work-form").onsubmit = (e) => {
  e.preventDefault();
  try {
    $("error").textContent = "";
    invalidate();
    renderReport(report(lines));
  } catch (err) {
    $("error").textContent = err.message;
  }
};
async function api(path, data) {
  const r = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || "Request failed");
  return j;
}
$("extract").onclick = async () => {
  const requestedAt = revision;
  const requestedDescription = $("intake").value;
  const b = $("extract");
  if (!requestedDescription.trim()) {
    $("intake-status").textContent = "Enter a workload description or use the manual form.";
    return;
  }
  b.disabled = true;
  $("intake-status").textContent = "Extracting fields…";
  try {
    const j = await api("/api/intake", { description: requestedDescription });
    const result = validateIntake(j);
    if (requestedAt !== revision || requestedDescription !== $("intake").value)
      throw Error("Description or workloads changed during extraction. Your edits were kept.");
    lines = result.lines;
    inferred = result.inferred;
    refresh(0);
    $("intake-status").textContent =
      "Review all extracted fields, especially those marked AI inferred, before calculating.";
  } catch (e) {
    $("intake-status").textContent = `${e.message} Please use the manual form.`;
  } finally {
    b.disabled = false;
  }
};
async function createShare() {
  if (shareId) return shareId;
  const at = revision;
  const j = await api("/api/reports", {
    lines: last.lines.map((l) => l.workload),
  });
  if (at !== revision)
    throw Error("Workload changed. Recalculate before sharing.");
  shareId = j.id;
  const url = new URL(`/r/${shareId}`, location.origin);
  $("share-status").replaceChildren();
  const a = document.createElement("a");
  a.href = url.href;
  a.textContent = url.href;
  $("share-status").append(a);
  return shareId;
}
$("share").onclick = async () => {
  try {
    await createShare();
  } catch (e) {
    $("share-status").textContent = e.message;
  }
};
$("lead").onsubmit = async (e) => {
  e.preventDefault();
  const button = e.target.querySelector("button");
  button.disabled = true;
  try {
    const data = Object.fromEntries(new FormData(e.target));
    const j = await api("/api/leads", { ...data, id: await createShare() });
    $("lead-status").textContent = j.message;
  } catch (e) {
    $("lead-status").textContent = e.message;
  } finally {
    button.disabled = false;
  }
};
$("sources").innerHTML = [
  ...new Map(models.map((m) => [m.provider, m.source])).entries(),
]
  .map(
    ([p, u]) =>
      `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(p)} pricing</a>`,
  )
  .join(" · ");
$("price-date").textContent = checked;
const match = location.pathname.match(/^\/r\/([a-f0-9-]+)$/);
if (match) {
  $("workload").hidden = true;
  document.querySelector(".hero").hidden = true;
  fetch("/api/reports/" + match[1])
    .then((r) => {
      if (!r.ok) throw Error("Report not found");
      return r.json();
    })
    .then((r) => {
      $("workload").hidden = true;
      renderReport(r, true);
    })
    .catch((e) => {
      $("workload").hidden = false;
      $("error").textContent = e.message;
      restore();
      renderLines();
    });
} else {
  restore();
  renderLines();
}
