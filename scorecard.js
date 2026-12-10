/* Draft scorecard page. Data: src/08_score_plan.py -> data/scorecard/ (D-032). */
"use strict";
const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.round(n).toLocaleString("en-IN");
const getJSON = async (p) => { const r = await fetch(p, { cache: "no-cache" }); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
const COLS = [
  ["cut_edges", "Boundary length", true], ["max_abs_dev_pct", "Balance", true], ["mean_polsby_popper", "Compactness", false],
  ["min_polsby_popper", "Worst seat", false], ["subdistrict_splits", "Taluka splits", true],
];
let R, map, filter = "all";

async function boot() {
  const index = await getJSON("data/gujarat/scorecard/index.json").catch(() => []);
  const sel = $("plan");
  if (!index.length) { $("verdict").innerHTML = `<p class="empty">No plan has been scored yet.</p>`; return; }
  // a real draft first, then examples
  index.sort((a, b) => (a.example - b.example) || b.generated.localeCompare(a.generated));
  sel.innerHTML = index.map((x) => `<option value="${esc(x.tag)}">${esc(x.label)}</option>`).join("");
  const want = new URLSearchParams(location.search).get("plan");
  if (want && index.some((x) => x.tag === want)) sel.value = want;
  sel.onchange = () => load(sel.value);
  await load(sel.value);
}

async function load(tag) {
  R = await getJSON(`data/gujarat/scorecard/${tag}.json`);
  history.replaceState(null, "", `?plan=${encodeURIComponent(tag)}`);
  $("example").hidden = !R.example;
  $("example").textContent = "EXAMPLE: this is not the Commission's draft. It shows how the scorecard reads a plan.";
  $("plan-label").textContent = R.label;
  $("gen").textContent = `Scored ${R.generated} · thresholds: unusual ≤ ${R.thresholds.unusual_pct}% of plans, extreme ≤ ${R.thresholds.extreme_pct}%`;
  renderVerdict(); renderFlags(); renderBA(); renderTable(); $("ddetail").hidden = true;
  await renderMap(tag);
}

function renderVerdict() {
  const c = R.flag_counts, cal = R.calibration, s = R.statewide;
  const card = (v, t, bad) => `<div class="stat"><b class="${bad ? "bad" : ""}">${v}</b><small>${t}</small></div>`;
  let base = "";
  const n = (x, w) => `${x} ${w}${x === 1 ? "" : "s"}`;
  if (cal) base = `<p class="base">District tests: a rule-following map gets <b>${n(cal.typical_plan_p50, "finding")}</b> in a typical case and <b>${cal.typical_plan_p95}</b> or fewer 95% of the time.
    This plan has <b>${cal.draft_statistical_flags}</b> from the district tests; ${cal.share_of_plans_with_as_many}% of rule-following maps have at least as many.
    The before/after test has its own check, below.</p>`;
  else if (!s.comparable_with_ensemble) base = `<p class="base">Some districts can't be compared with the rule-following maps because the plan gives them a different number of seats or its seats cross district lines; see the rule findings.</p>`;
  $("verdict").innerHTML = card(c.rule, "rule findings", c.rule > 0) + card(c.extreme, "extreme findings", c.extreme > 0) +
    card(c.unusual, "unusual findings", false) + card(`${s.acs_outside_district_band}`, "MLA seats outside ±10%", s.acs_outside_district_band > 0) + base;
}

function renderFlags() {
  const levels = ["all", "rule", "extreme", "unusual"];
  $("filters").innerHTML = levels.map((l) => `<button data-l="${l}" class="${l === filter ? "on" : ""}">${l === "all" ? "All" : l[0].toUpperCase() + l.slice(1)}</button>`).join("");
  $("filters").querySelectorAll("button").forEach((b) => b.onclick = () => { filter = b.dataset.l; renderFlags(); });
  const fl = R.flags.filter((f) => filter === "all" || f.level === filter);
  $("flags").innerHTML = fl.length ? fl.map((f) => {
    const q = new URLSearchParams({ plan: R.tag, ...(f.district ? { d: f.district } : {}), ...(f.ac ? { ac: f.ac } : {}) });
    return `<li class="${f.level}"><span class="lv ${f.level}">${f.level}</span>${esc(f.text)}${SHOW_OBJECTIONS ? `<a href="objections.html?${q}">Use in an objection →</a>` : ""}</li>`;
  }).join("") : `<li class="empty">No findings at this level.</li>`;
}

function bar(bad) { return `<span class="pbar" title="worse than ${bad.toFixed(1)}% of plans"><i style="left:${Math.max(0, Math.min(100, bad))}%"></i></span>`; }

function renderTable() {
  const ds = Object.values(R.districts).sort((a, b) => a.name.localeCompare(b.name));
  const nf = (d) => R.flags.filter((f) => f.district === d.name).length;
  $("dtab").innerHTML = `<thead><tr><th>District</th><th>Seats (rule / plan)</th>${COLS.map((c) => `<th>${c[1]}</th>`).join("")}<th>SC pattern</th><th>ST pattern</th><th>Rare taluka splits</th><th>Findings</th></tr></thead><tbody>` +
    ds.map((d) => {
      const seats = `${d.seats_rule} / ${d.seats_draft}${d.seats_rule !== d.seats_draft ? " ⚠" : ""}`;
      if (!d.comparable) return `<tr><td>${esc(d.name)}</td><td>${seats}</td><td class="na" colspan="${COLS.length + 3}">${d.seats_rule === 1 ? "single seat" : "not comparable (see rule findings)"}</td><td>${nf(d)}</td></tr>`;
      const cells = COLS.map(([k, , hi]) => { const x = d.stats[k]; return `<td>${bar(hi ? x.percentile : 100 - x.percentile)}</td>`; }).join("");
      return `<tr class="click" data-id="${d.id}"><td>${esc(d.name)}</td><td>${seats}</td>${cells}<td>${bar(100 - d.sorted_sc_joint.percentile)}</td><td>${bar(100 - d.sorted_st_joint.percentile)}</td><td>${d.rare_splits.draft}</td><td>${nf(d) || ""}</td></tr>`;
    }).join("") + "</tbody>";
  $("dtab").querySelectorAll("tr.click").forEach((tr) => tr.onclick = () => detail(R.districts[tr.dataset.id]));
}

function bandChart(bands, label, color) {
  const W = 520, H = 200, L = 40, B = 24, n = bands.length;
  const ymax = Math.max(0.05, ...bands.map((b) => Math.max(b.p95, b.draft))) * 1.1;
  const x = (i) => L + (i + 0.5) * (W - L - 8) / n, y = (v) => H - B - (v / ymax) * (H - B - 8);
  let g = `<line x1="${L}" y1="${H - B}" x2="${W}" y2="${H - B}" stroke="currentColor" opacity=".3"/>`;
  for (const t of [0, ymax / 2, ymax]) g += `<text x="${L - 6}" y="${y(t) + 4}" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">${Math.round(t * 100)}%</text>`;
  bands.forEach((b, i) => {
    const out = b.draft < b.p5 || b.draft > b.p95;
    g += `<line x1="${x(i)}" x2="${x(i)}" y1="${y(b.p5)}" y2="${y(b.p95)}" stroke="${color}" stroke-width="8" stroke-linecap="round" opacity=".35"/>`;
    g += `<line x1="${x(i) - 5}" x2="${x(i) + 5}" y1="${y(b.p50)}" y2="${y(b.p50)}" stroke="${color}" stroke-width="2"/>`;
    g += `<circle cx="${x(i)}" cy="${y(b.draft)}" r="4" fill="${out ? "#dc2626" : "currentColor"}"/>`;
  });
  g += `<text x="${L}" y="${H - 6}" font-size="11" fill="currentColor" opacity=".7">seats, lowest to highest ${label} share →</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label} share by seat rank">${g}</svg>`;
}

function detail(d) {
  const el = $("ddetail");
  const tal = d.talukas.filter((t) => t.split_in_draft || t.ensemble_split_pct < 50).sort((a, b) => (b.split_in_draft - a.split_in_draft) || a.ensemble_split_pct - b.ensemble_split_pct);
  el.innerHTML = `<h3>${esc(d.name)}</h3>
    <p class="sub">Shaded bar: where 90% of rule-following plans put that seat's share; tick: typical; dot: this plan (red when outside the bar).</p>
    <div class="two"><div><b>SC share by seat</b>${bandChart(d.sorted_sc, "SC", "#c2410c")}</div><div><b>ST share by seat</b>${bandChart(d.sorted_st, "ST", "#15803d")}</div></div>
    <h3>Talukas</h3>
    <div class="tablewrap"><table><thead><tr><th>Taluka</th><th>Split in this plan</th><th>Split in rule-following plans</th></tr></thead><tbody>
    ${tal.map((t) => `<tr><td>${esc(t.name)}</td><td>${t.split_in_draft ? `yes (${t.pieces_in_draft} pieces)` : "no"}</td><td>${t.ensemble_split_pct}%</td></tr>`).join("")}
    </tbody></table></div>
    ${SHOW_OBJECTIONS ? `<p><a href="objections.html?${new URLSearchParams({ plan: R.tag, d: d.name })}">Write an objection about ${esc(d.name)} →</a></p>` : ""}`;
  el.hidden = false;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function renderMap(tag) {
  const [acs, dist] = await Promise.all([getJSON(`data/gujarat/scorecard/${tag}_acs.geojson`), getJSON("data/gujarat/layers/districts.geojson")]);
  const flagged = new Set(R.flags.filter((f) => f.district).map((f) => f.district));
  dist.features.forEach((f) => (f.properties.flag = flagged.has(f.properties.name) ? 1 : 0));
  const byAc = Object.fromEntries(R.acs.map((a) => [a.ac, a]));
  const draw = () => {
    for (const id of ["acf", "acl", "dl"]) if (map.getLayer(id)) map.removeLayer(id);
    for (const id of ["acs", "dist"]) if (map.getSource(id)) map.removeSource(id);
    map.addSource("acs", { type: "geojson", data: acs });
    map.addSource("dist", { type: "geojson", data: dist });
    const res = acs.features[0] && "draft_reservation" in acs.features[0].properties ? "draft_reservation" : "rule_reservation";
    map.addLayer({ id: "acf", type: "fill", source: "acs", paint: { "fill-color": ["match", ["get", res], "SC", "#fdba74", "ST", "#86efac", "#e9edf2"] } });
    map.addLayer({ id: "acl", type: "line", source: "acs", paint: { "line-color": "#64748b", "line-width": 0.5 } });
    map.addLayer({ id: "dl", type: "line", source: "dist", paint: { "line-color": ["case", ["==", ["get", "flag"], 1], "#dc2626", "#0f172a"], "line-width": ["case", ["==", ["get", "flag"], 1], 2.5, 1] } });
  };
  if (!map) {
    map = new maplibregl.Map({ container: "smap", style: { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#f1f5f9" } }] },
      bounds: [[68.1, 20.1], [74.5, 24.7]], attributionControl: false, dragRotate: false });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
    map.on("click", "acf", (e) => {
      const a = byAc[e.features[0].properties.ac]; if (!a) return;
      const res = a.draft_reservation ? `${a.draft_reservation} in plan · rule says ${a.rule_reservation}` : `rule says ${a.rule_reservation}`;
      new maplibregl.Popup().setLngLat(e.lngLat).setHTML(`<b>MLA seat ${a.ac}</b> · ${esc(a.district)}<br>${fmt(a.pop)} people (${a.dev_district_pct > 0 ? "+" : ""}${a.dev_district_pct}% vs district avg)<br>SC ${(100 * a.sc_share).toFixed(1)}% · ST ${(100 * a.st_share).toFixed(1)}% · ${res}<br>Compactness ${a.polsby_popper}${a.pp_percentile !== undefined ? ` (${a.pp_percentile}th pct)` : ""}<br>Talukas: ${a.talukas.map(esc).join(", ")}${SHOW_OBJECTIONS ? `<br><a href="objections.html?${new URLSearchParams({ plan: R.tag, d: a.district, ac: a.ac })}">Object to this seat →</a>` : ""}`).addTo(map);
    });
    await new Promise((r) => map.on("load", r));
  }
  draw();
  $("smapwm").textContent = R.example ? "EXAMPLE plan · not the Commission's draft" : "Commission draft as published";
}

boot().catch((e) => { console.error(e); $("verdict").innerHTML = `<p class="empty">Could not load the scorecard (${esc(e.message)}).</p>`; });

/* before vs after for today's MLA seats (D-050) */
function renderBA() {
  const rows = R.before_after || [], cal = R.before_after_calibration;
  $("bacal").innerHTML = cal ? `<p class="base">A rule-following map gets <b>${cal.typical_plan_p50}</b> before/after findings in a typical case and
    <b>${cal.typical_plan_p95}</b> or fewer 95% of the time (at most ${cal.typical_plan_max}). This plan has <b>${cal.draft_flags}</b>;
    ${cal.share_of_plans_with_as_many}% of rule-following maps have at least as many.</p>` : "";
  const pc = (x) => (100 * x).toFixed(1) + "%";
  const cell = (r) => {
    if (!r) return "<td>–</td><td>–</td><td>–</td>";
    if (r.small_group) return `<td>${pc(r.today)}</td><td colspan="2" class="muted">too few residents to measure</td>`;
    const range = r.p5 !== undefined ? `${pc(r.p5)}–${pc(r.p95)}` : '<span class="muted">not comparable</span>';
    return `<td>${pc(r.today)}</td><td class="${r.flag ? "lv-" + r.flag : ""}">${pc(r.draft)}${r.flag ? ` <span class="lv ${r.flag}">${r.flag}</span>` : ""}</td><td class="muted">${range}</td>`;
  };
  const draw = () => {
    const q = $("baq").value.trim().toLowerCase(), only = $("baonly").checked;
    const sel = rows.filter((r) => (!q || `${r.ac2008} ${r.name} ${r.district}`.toLowerCase().includes(q)) &&
      (!only || (r.sc && r.sc.flag) || (r.st && r.st.flag)));
    $("batab").innerHTML = `<thead><tr><th rowspan="2">Today's MLA seat</th><th rowspan="2">District</th><th colspan="3">SC</th><th colspan="3">ST</th></tr>
      <tr><th>today</th><th>this plan</th><th>rule-following maps (90%)</th><th>today</th><th>this plan</th><th>rule-following maps (90%)</th></tr></thead><tbody>` +
      sel.map((r) => `<tr><td>${r.ac2008} ${esc(r.name)}${r.reservation_today && r.reservation_today !== "GEN" ? ` (${r.reservation_today})` : ""}</td><td>${esc(r.district)}</td>${cell(r.sc)}${cell(r.st)}</tr>`).join("") +
      (sel.length ? "" : `<tr><td colspan="8" class="muted">No seats match.</td></tr>`) + "</tbody>";
  };
  $("baq").oninput = draw; $("baonly").onchange = draw;
  draw();
}
