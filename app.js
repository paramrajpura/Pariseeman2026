/* Seats 2026: static front end, any state (?s=<slug>, common.js). Data from src/07_web_export.py (D-029). */
"use strict";

const DATA = STATE_DATA;
const S = { units: {}, ens: {}, distUnits: {}, sel: null };
const fmt = (n) => Math.round(n).toLocaleString("en-IN");
const pct = (x) => `${Math.round(x)}%`;
const $ = (id) => document.getElementById(id);
const RES_FILL = { GEN: "#e9edf2", SC: "#fdba74", ST: "#86efac" };
/* per-state wording that the data files do not carry */
const COPY = {
  gujarat: {
    aliases: [[/ahmedabad/g, "ahmadabad"], [/baroda/g, "vadodara"], [/dahod/g, "dohad"], [/dang\b/g, "dangs"]],
    search: "Search a village, town, or Ahmedabad / Rajkot ward. Or click anywhere on the map.",
    placeholder: "e.g. Sanand, Navrangpura, Dharampur",
    city: "City interiors are built from Census wards (Ahmedabad, part of Rajkot) and estimated elsewhere, so city results are less certain.",
    oldmap: "The 2008 seat for each place is read off a digitised 2008 map (Susewind 2014) and may be off near boundaries.",
    grow: "Seats are shared out by 2011 population. Districts that grew faster than the state between 2001 and 2011, like Surat and Ahmedabad, gain more than half again; slower-growing ones gain less.",
    sources: "Data: Census of India 2011 (PCA); SHRUG v2.2 village polygons (CC BY-NC-SA 4.0); Delimitation Order 2008, Schedule IX; 2008 constituency map digitised by R. Susewind (2014, CC BY-NC-SA); Ahmedabad wards via DataMeet (CC BY-SA 2.5 IN). Maps on this site are non-commercial, share-alike. These maps show constituencies inside one state and are not maps of India's borders. Outer edges are approximate (Census 2011 village maps and the 2008 constituency map); for official boundaries, see the Survey of India.",
    rules: [],
    districts: "Seats are counted on Gujarat's 34 districts as they are today: the 26 of 2008, the seven formed on 15 August 2013 (Aravalli, Botad, Chhota Udaipur, Devbhumi Dwarka, Gir Somnath, Mahisagar, Morbi) and Vav-Tharad, carved out of Banaskantha (approved January 2025). The 2008 seats were drawn on the older districts, so the 2008 numbers per district are estimates (≈).",
  },
  assam: {
    districts: "Seats are counted on Assam's 35 districts as they are today (Local Government Directory). Assam had 27 districts in 2011. Four districts were merged on 31 December 2022, just before the Election Commission froze boundaries for the 2023 delimitation, and re-created in August 2023; Karimganj is now called Sribhumi. The 2023 seats were drawn on the district lines of that time, so the 2023 numbers per district are estimates (≈).",
    aliases: [[/karimganj/g, "sribhumi"], [/gauhati/g, "guwahati"], [/sibsagar/g, "sivasagar"], [/morigaon/g, "marigaon"]],
    search: "Search a village or town. Or click anywhere on the map.",
    placeholder: "e.g. Barpeta, Silchar, Diphu",
    city: "Town interiors are estimated from building footprints, so town results are less certain.",
    oldmap: "Today's seat for each place is read off the Election Commission's 2023 map shapes and may be off near boundaries.",
    grow: "Seats are shared out by 2011 population with every seat about the same size. The 2023 map was drawn on 2001 counts and gave thinly populated districts smaller seats, so some districts gain much more than half again and some gain little.",
    sources: "Data: Census of India 2011 (PCA); SHRUG v2.2 village polygons (CC BY-NC-SA 4.0); LGD villages and districts; Election Commission of India, Assam delimitation order 2023 and its results-portal constituency shapes. Maps on this site are non-commercial, share-alike. These maps show constituencies inside one state and are not maps of India's borders. Outer edges are approximate (Census 2011 village maps and the 2008 constituency map); for official boundaries, see the Survey of India.",
    rules: [
      "<b>Tribal hill areas:</b> Karbi Anglong, West Karbi Anglong and Dima Hasao get at least their population share of MLA seats, all reserved for Scheduled Tribes, and together form one MP seat (Lok Sabha) of their own (Constitution, Art. 330 and 332).",
      "<b>Bodoland:</b> its MLA seats stay inside it and it keeps 6 MLA seats reserved for Scheduled Tribes, the number set before 2003, as the Election Commission did in 2023.",
      "<b>Barak valley:</b> separated from the rest of the state by the hill MP seat, it gets 2 MP seats (Lok Sabha) on whole districts (Cachar; Hailakandi with Sribhumi).",
    ],
  },
  bihar: {
    districts: "Seats are counted on Bihar's 38 districts, the same districts as at the 2011 census and in 2008. The 2008 seats were counted on the same districts, so the 2008 numbers per district are close (≈ only where a 2008 seat crosses a district line).",
    aliases: [[/purnea/g, "purnia"], [/motihari/g, "purbi champaran"], [/bettiah/g, "pashchim champaran"], [/bhabua/g, "kaimur"], [/arrah/g, "bhojpur"]],
    search: "Search a village or town. Or click anywhere on the map.",
    placeholder: "e.g. Hajipur, Bodh Gaya, Raghopur",
    city: "Town interiors, including Patna, are estimated from building footprints, so town results are less certain.",
    oldmap: "Today's seat for each place is read off the government's constituency map layer (LGD/Bharatmaps) and may be off near boundaries.",
    grow: "Seats are shared out by 2011 population. The 2008 map was drawn on 2001 counts, so districts that grew faster than the state since then gain more than half again; slower-growing ones gain less.",
    sources: "Data: Census of India 2011 (PCA); SHRUG v2.2 village polygons (CC BY-NC-SA 4.0); LGD villages, blocks and districts; Delimitation Order 2008 constituency map from the LGD/Bharatmaps layer (via ramSeraph's open mirror, CC0). Maps on this site are non-commercial, share-alike. These maps show constituencies inside one state and are not maps of India's borders. Outer edges are approximate (Census 2011 village maps and the 2008 constituency map); for official boundaries, see the Survey of India.",
    rules: [],
  },
};
const C = COPY[STATE] || COPY.gujarat;
const ALIASES = C.aliases;

async function getJSON(p) { const r = await fetch(p, { cache: "no-cache" }); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); }
const norm = (s) => {
  let t = s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  for (const [a, b] of ALIASES) t = t.replace(a, b);
  return t;
};

/* ---------- boot ---------- */
async function boot() {
  const [site, places, ac08, ac26, pc08, pc26, dist, cfg, pegs, asm, empty] = await Promise.all([
    getJSON(DATA + "site.json"), getJSON(DATA + "places.json"),
    getJSON(DATA + "layers/ac2008.geojson"), getJSON(DATA + "layers/ac2026.geojson"),
    getJSON(DATA + "layers/pc2008.geojson"), getJSON(DATA + "layers/pc2026.geojson"),
    getJSON(DATA + "layers/districts.geojson"),
    getJSON("config.json").catch(() => ({})), getJSON("pegs.json").catch(() => []),
    loadAssumptions().catch(() => ({ items: [] })),
    getJSON(DATA + "layers/empty.geojson").catch(() => null),
  ]);
  Object.assign(S, { site, P: places, ac08, ac26, pc08, pc26, dist, cfg, asm, empty });
  S.Y = site.state ? site.state.baseline_year : 2008;
  S.name = site.state ? site.state.name : "Gujarat";
  S.bounds = site.state ? site.state.bounds : GUJ;
  S.ac08By = Object.fromEntries(ac08.features.map((f) => [f.properties.ac, f.properties]));
  S.ac26By = Object.fromEntries(ac26.features.map((f) => [f.properties.ac, f.properties]));
  S.nPlans = site.ensemble.statewide_plans;
  // global unit indices per district, in export order (= columns of ens/d<d>.bin)
  places.district.forEach((d, g) => (S.distUnits[d] ??= []).push(g));
  // display unit per town (for "shares a seat with")
  S.townPop = {};
  places.town.forEach((t, g) => { if (t >= 0) S.townPop[t] = (S.townPop[t] || 0) + places.pop[g]; });

  renderNav("index.html");
  showPeg(pegs);
  renderHeader();
  introCard();
  renderTable();
  renderMeta();
  buildSearch();
  buildRep();
  initChooser();
  setView("voter", true);
  // a shared place link (#p=...) opens that place
  const m = location.hash.match(/p=([\w-]+)/);
  if (m) { const g = places.id.indexOf(m[1]); if (g >= 0) selectUnit(g, true); }
}

/* ---------- views by role (U7): asked on every visit, nothing stored ---------- */
function initStatePicker() {
  const sel = $("statebig");
  if (!sel) return;
  sel.innerHTML = Object.entries(STATES).map(([k, n]) => `<option value="${k}"${k === STATE ? " selected" : ""}>${n}</option>`).join("");
  sel.onchange = () => { const u = new URL(location.href); u.searchParams.set("s", sel.value); u.hash = ""; location.href = u.toString(); };
}
function initChooser() {
  initStatePicker();
  document.querySelectorAll("#chooser button").forEach((b) => (b.onclick = () => setView(S.view === b.dataset.view ? "voter" : b.dataset.view)));
  initVideos();
}
/* overview videos per view (Gujarat example), opened from the link under each view tab */
function initVideos() {
  const box = $("vidbox"), vp = $("vidplayer");
  const close = () => { vp.pause(); box.hidden = true; };
  document.querySelectorAll("a.vid").forEach((a) => {
    a.hidden = STATE !== "gujarat";
    a.onclick = (e) => {
      e.preventDefault();
      vp.poster = a.getAttribute("href").replace(".mp4", ".jpg");
      vp.src = a.getAttribute("href");
      box.hidden = false;
      track(`video-${a.dataset.vid}`, `Video: ${a.dataset.vid}`);
      vp.play().catch(() => {});
    };
  });
  $("vidclose").onclick = close;
  box.onclick = (e) => { if (e.target === box) close(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });
}

function setView(v, initial) {
  S.view = v;
  if (!initial && document.body.dataset.view !== v) track(`view-${v}`, `View: ${v}`);
  document.body.dataset.view = v;
  document.querySelectorAll("[data-for]").forEach((el) => (el.hidden = !el.dataset.for.split(" ").includes(v)));
  document.querySelectorAll("#chooser button").forEach((b) => {
    b.classList.toggle("on", b.dataset.view === v);
    b.setAttribute("aria-selected", b.dataset.view === v ? "true" : "false");
  });
  // maps are built only when a view first needs them (hidden containers have no size)
  if (!S.map) initSeatMap();
  if (v !== "voter" && !S.mapL) initSwipe();
  window.dispatchEvent(new Event("resize"));
  for (const m of [S.map, S.mapL, S.mapR]) m?.resize();
  const first = { rep: "rep", press: "state" }[v];
  if (!initial && first) $(first).scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- representative view: today's MLA or MP seat -> 2026 ---------- */
function buildRep() {
  const sel = $("repsel");
  const fill = (k) => {
    S.repK = k;
    const opts = k === "ac"
      ? S.ac08.features.map((f) => f.properties).sort((a, b) => a.ac - b.ac)
          .map((a) => `<option value="${a.ac}">${a.ac} ${a.name}${a.res !== "GEN" ? ` (${a.res})` : ""} · ${a.district}</option>`)
      : S.pc08.features.map((f) => f.properties).sort((a, b) => a.pc - b.pc)
          .map((a) => `<option value="${a.pc}">${a.pc} ${a.pc_name}</option>`);
    sel.innerHTML = `<option value="">${k === "ac" ? `Pick your MLA seat (${S.Y} map)` : `Pick your MP seat (${S.Y} map)`}</option>` + opts.join("");
    $("repout").innerHTML = `<p class="muted">Pick a seat.</p>`;
  };
  document.querySelectorAll(".reptg button").forEach((b) => (b.onclick = () => {
    document.querySelectorAll(".reptg button").forEach((x) => x.classList.toggle("on", x === b));
    fill(b.dataset.k);
  }));
  sel.onchange = () => sel.value && (S.repK === "ac" ? repMLA(+sel.value) : repMP(+sel.value));
  $("repprint").onclick = () => window.print();
  fill("ac");
}

/* population of the given units, grouped by a key */
function groupPop(units, key) {
  const m = new Map();
  for (const g of units) { const k = key(g); m.set(k, (m.get(k) || 0) + S.P.pop[g]); }
  return [...m].sort((a, b) => b[1] - a[1]);
}

async function repMLA(ac) {
  const P = S.P, a = S.ac08By[ac];
  const units = [];
  P.ac2008.forEach((x, g) => { if (x === ac) units.push(g); });
  if (!units.length) { $("repout").innerHTML = `<p class="muted">No census places matched this seat on the digitised map.</p>`; return; }
  const tot = units.reduce((t, g) => t + P.pop[g], 0);
  $("repout").innerHTML = `<p class="muted">Reading ${fmt(S.nPlans)} maps…</p>`;
  // across all maps: share of today's seat kept in its largest 2026 MLA seat, and number of parts (>= 5% of people)
  const byDist = new Map();
  for (const g of units) (byDist.get(P.district[g]) || byDist.set(P.district[g], []).get(P.district[g])).push(g);
  const keep = [], parts = [];
  const per = [];
  for (const [di, us] of byDist) {
    await loadDistrict(di);
    const ens = S.ens[di], cols = S.distUnits[di], n = cols.length;
    const idx = new Map(cols.map((g, j) => [g, j]));
    per.push({ ens, n, js: us.map((g) => [idx.get(g), P.pop[g]]) });
  }
  const nPlans = Math.min(...per.map((d) => d.ens.length / d.n));
  for (let r = 0; r < nPlans; r++) {
    const pieces = [];
    for (const d of per) {
      const m = new Map();
      for (const [j, pop] of d.js) { const k = d.ens[r * d.n + j]; m.set(k, (m.get(k) || 0) + pop); }
      pieces.push(...m.values());
    }
    keep.push(Math.max(...pieces) / tot);
    parts.push(pieces.filter((x) => x >= 0.05 * tot).length);
  }
  keep.sort((x, y) => x - y);
  const q = (f) => keep[Math.min(keep.length - 1, Math.floor(f * keep.length))];
  const share = (k) => parts.filter((x) => (k === 3 ? x >= 3 : x === k)).length / parts.length * 100;
  const typ = groupPop(units, (g) => P.ac2026[g]).filter(([, p]) => p >= 0.02 * tot);
  const w = (arr) => units.reduce((t, g) => t + arr[g] * P.pop[g], 0) / tot;
  const dists = groupPop(units, (g) => P.district[g]).map(([di]) => districtLine(di).text);
  $("repout").innerHTML = `
    <h3>MLA seat ${a.ac} ${a.name}${a.res !== "GEN" ? ` (${a.res})` : ""}</h3>
    <p class="where">Today (${S.Y} map) · part of MP seat ${a.pc_name} · ${fmt(tot)} people in 2011</p>
    <dl>
      <dt>Across ${fmt(nPlans)} sampled maps${nPlans < S.nPlans ? ` (of ${fmt(S.nPlans)})` : ""}</dt>
      <dd>The largest part of this seat that stays together in one 2026 MLA seat holds <b>${pct(100 * q(0.5))}</b> of its people in a typical map
        (${pct(100 * q(0.1))} to ${pct(100 * q(0.9))} in 8 of 10 maps).<br>
        Its people end up in 1 MLA seat in ${pct(share(1))} of maps, 2 seats in ${pct(share(2))}, 3 or more in ${pct(share(3))}
        <span class="muted">(counting parts with at least 5% of its people)</span>.</dd>
      <dt>In the typical map shown on this site</dt>
      <dd><table class="reptab"><tr><th>2026 MLA seat</th><th>District</th><th>Reserved</th><th>MP seat</th><th>Share of today's people</th></tr>
        ${typ.map(([n, p]) => { const b = S.ac26By[n]; return `<tr><td>${n}</td><td>${b.district}</td><td>${b.res}</td><td>${b.pc}</td><td>${pct(100 * p / tot)}</td></tr>`; }).join("")}
      </table></dd>
      <dt>Chance its people live in a reserved 2026 MLA seat</dt>
      <dd>SC ${pct(w(P.p_sc))} · ST ${pct(w(P.p_st))} <span class="muted">(population-weighted, across all maps)</span></dd>
      <dt>District seat count</dt><dd>${dists.join("<br>")}</dd>
    </dl>
    <p class="note">Not a prediction. Built on Census 2011 with rule-following maps; the Delimitation Commission will draw the real map.
      Today's seat is read off a digitised map and may be off near its boundaries.</p>
    ${seatItems()}`;
}

function repMP(pc) {
  const P = S.P, name = S.pc08.features.find((f) => f.properties.pc === pc).properties.pc_name;
  const acs = S.ac08.features.map((f) => f.properties).filter((a) => a.pc === pc).sort((x, y) => x.ac - y.ac);
  const set = new Set(acs.map((a) => a.ac));
  const units = [];
  P.ac2008.forEach((x, g) => { if (set.has(x)) units.push(g); });
  const tot = units.reduce((t, g) => t + P.pop[g], 0);
  const typ = groupPop(units, (g) => S.ac26By[P.ac2026[g]].pc).filter(([, p]) => p >= 0.02 * tot);
  const pc26 = Object.fromEntries(S.pc26.features.map((f) => [f.properties.pc, f.properties]));
  const dists = groupPop(units, (g) => P.district[g]).map(([di, p]) => `${P.districts[di]} (${pct(100 * p / tot)})`);
  $("repout").innerHTML = `
    <h3>MP seat ${pc} ${name}</h3>
    <p class="where">Today (${S.Y} map) · ${acs.length} MLA seats · ${fmt(tot)} people in 2011</p>
    <dl>
      <dt>Made of these MLA seats today</dt><dd>${acs.map((a) => `${a.ac} ${a.name}${a.res !== "GEN" ? ` (${a.res})` : ""}`).join(", ")}</dd>
      <dt>Districts (share of its people)</dt><dd>${dists.join(", ")}</dd>
      <dt>In the typical map shown on this site</dt>
      <dd><table class="reptab"><tr><th>2026 MP seat</th><th>People</th><th>vs state average</th><th>Share of today's people</th></tr>
        ${typ.map(([n, p]) => { const b = pc26[n] || {}; return `<tr><td>${n}</td><td>${fmt(b.tot_pop || 0)}</td><td>${(b.dev_state_pct >= 0 ? "+" : "") + (b.dev_state_pct ?? 0).toFixed(1)}%</td><td>${pct(100 * p / tot)}</td></tr>`; }).join("")}
      </table></dd>
    </dl>
    <p class="note">MP seats change from map to map. This shows one typical map; odds across all maps for MP seats are not on the site yet.
      Not a prediction: the Delimitation Commission will draw the real map.</p>
    ${seatItems()}`;
}

/* ---------- news peg banner (web/pegs.json, edit without rebuilding) ---------- */
function showPeg(pegs) {
  const today = new Date().toISOString().slice(0, 10);
  const p = (pegs || []).find((x) => (!x.start || x.start <= today) && (!x.end || today <= x.end) && (!x.states || x.states.includes(STATE)));
  if (!p) return;
  const el = $("peg");
  el.textContent = p.text.replaceAll("{state}", S.name) + " ";
  if (p.link) { const a = document.createElement("a"); a.href = p.link; a.textContent = p.link_text || "Read more"; el.append(a); }
  el.hidden = false;
}

/* side panel before a place is picked: the state in four numbers, and how to start */
function introCard() {
  const s = S.site.seats;
  $("card").innerHTML = `<h3>${S.name} in four numbers</h3>
    <div class="stats">` + [
    [`${s.assembly_2008} → ${s.assembly_2026}`, "MLA seats (state Assembly)"],
    [`${s.lok_sabha_2008} → ${s.lok_sabha_2026}`, "MP seats (Lok Sabha)"],
    [`${s.sc_2008} → ${s.sc_2026}`, "MLA seats reserved for Scheduled Castes"],
    [`${s.st_2008} → ${s.st_2026}`, "MLA seats reserved for Scheduled Tribes"],
  ].map(([b, t]) => `<div class="stat"><b>${b}</b><small>${t}</small></div>`).join("") + `</div>
    <p class="nest">Each MLA seat elects one member of the state Assembly. Each MP seat elects one member of the Lok Sabha and is made of several whole MLA seats.</p>
    <p class="cta"><b>Search your village, town or ward above, or click the map,</b> to see your seat today, the places you would most likely share a 2026 MLA seat with, and the chance it is reserved.</p>`;
}

/* header, top 3 (U3, U11), rules and state-specific wording */
function renderHeader() {
  const s = S.site.seats, Y = S.Y;
  document.title = `${S.name}: ${s.assembly_2008} → ${s.assembly_2026} MLA seats · Pariseeman 2026`;
  $("kicker").textContent = `Delimitation 2026 · ${S.name}`;
  $("h1").innerHTML = `${S.name}: ${s.assembly_2008} → ${s.assembly_2026} MLA seats. <span>Where could the new boundaries fall?</span>`;
  $("lede").innerHTML = `The delimitation amendment adds 50% more MLA seats and MP seats in every state. The new boundaries are not drawn yet,
    so we drew ${fmt(S.nPlans)} maps that follow only the written rules. Find your place to see what they have in common.`;
  const ex = C.placeholder.replace(/^e\.g\.\s*/, "").split(/,\s*/);
  $("tryline").innerHTML = `Try: ` + ex.map((x) => `<button type="button" class="chip">${esc(x)}</button>`).join(" ");
  $("tryline").querySelectorAll(".chip").forEach((b) => (b.onclick = () => { const q = $("q"); q.value = b.textContent; q.dispatchEvent(new Event("input")); q.focus(); }));
  $("disclaim").innerHTML = `<b>Not a prediction.</b> These maps illustrate what the rules allow, on Census 2011 data. The Delimitation Commission will draw the real map.
    <a href="${href("changes.html")}">What could change this</a>`;
  $("show08lbl").textContent = `Show today's seats (${Y} map)`;
  const top = S.asm.items.filter((i) => i.show.includes("top3")).slice(0, 3);
  $("top3").innerHTML = top.length ? `<h3>What could change this</h3>${itemLinks(top, "top")}
    <p class="more"><a href="${href("changes.html")}">All ${S.asm.items.length} risks, assumptions and limitations →</a>
    · <a href="${href("input.html")}">Where we want your input →</a></p>` : "";
  $("q").placeholder = C.placeholder;
  $("stateh").textContent = `The state, ${Y} vs 2026`;
  if (C.districts) $("dtablesub").innerHTML = `Seats follow population, so +50% statewide is not +50% everywhere.<br><span class="muted">${C.districts}</span>`;
  $("swipesub").textContent = `Drag the handle. Left: the ${Y} map (in force today).`;
  $("handlelbl").textContent = `${Y} ⟷ 2026`;
  $("tg-ac").textContent = `MLA seats (${s.assembly_2008} → ${s.assembly_2026})`;
  $("tg-pc").textContent = `MP seats, Lok Sabha (${s.lok_sabha_2008} → ${s.lok_sabha_2026})`;
  $("citynote").textContent = C.city;
  $("oldmapnote").textContent = C.oldmap;
  $("faqgrow").textContent = C.grow;
  $("sources").textContent = C.sources;
  const nd = S.site.state ? S.site.state.districts_today : S.site.districts.length;
  const pce = S.site.pc_ensemble;
  const sizes = pce && pce.acs_per_pc ? Object.keys(pce.acs_per_pc).map(Number) : null;
  const ls = sizes ? `each MP seat is made of whole MLA seats (${Math.min(...sizes)} to ${Math.max(...sizes)} in our maps), within ±10% of the state average population`
                   : "each MP seat is made of 7 whole MLA seats";
  $("rules").innerHTML = [
    `<b>Seats:</b> ${s.assembly_2008} × 1.5 = ${s.assembly_2026} MLA seats, ${s.lok_sabha_2008} × 1.5 = ${s.lok_sabha_2026} MP seats, as in the bill text.`,
    `<b>Population:</b> Census 2011, the latest published census.`,
    `<b>Districts first:</b> MLA seats go to each of today's ${nd} districts by population, then seats are drawn inside each district, as the 2008 Commission did.`,
    `<b>Equal size:</b> every MLA seat within ±10% of its district's average.`,
    `<b>Contiguous:</b> every MLA seat and MP seat is one connected piece.`,
    `<b>MP seats (Lok Sabha):</b> ${ls}.`,
    `<b>Reserved MLA seats:</b> ${s.sc_2026} SC and ${s.st_2026} ST, by population share. SC seats are first shared among districts by SC population, then go to the seats with the highest SC share in each district; ST seats go to the seats with the highest ST share.`,
    ...C.rules,
  ].map((x) => `<li>${x}</li>`).join("");
  const di = S.asm.items.filter((i) => i.show.includes("district"));
  $("distitems").innerHTML = di.length ? `<h3>Behind these numbers</h3>${itemLinks(di)}` : "";
}

function renderMeta() {
  $("nplans").textContent = fmt(S.nPlans);
  $("gen").textContent = `Data built ${S.site.generated} · ${fmt(S.nPlans)} statewide maps · Census 2011 population ${fmt(S.site.population_2011)}`;
  const c = S.cfg || {};
  const links = [];
  if (c.repo) links.push(`<a href="${c.repo}">Code and data (GitHub)</a>`);
  if (c.methods) links.push(`<a href="${c.methods}">Methods note (PDF)</a>`);
  if (c.contact) links.push(`<a href="mailto:${c.contact}">Contact: analysis for your state or the official draft</a>`);
  links.push(`<a href="${href("credits.html")}">Data and credits</a>`);
  if (typeof REPO !== "undefined" && REPO) links.push(`<a href="${FEEDBACK}">Report a mistake or ask a question (GitHub)</a>`);
  $("links").innerHTML = links.join(" · ");
  if (c.who) $("who").textContent = c.who;
}

/* ---------- district table ---------- */
function districtRows() {
  // census2011 vintage: exact 2008 counts by Order heading; current vintage: one row per current
  // district with approximate 2008-seat equivalents (D-035)
  if (S.site.district_vintage !== "current") {
    const res = {};
    for (const d of S.site.districts) {
      const r = (res[d.heading_2008] ??= { sc08: d.sc_2008, st08: d.st_2008, sc: 0, st: 0 });
      r.sc += d.sc_2026 ? d.sc_2026.p50 : 0;
      r.st += d.st_2026 ? d.st_2026.p50 : 0;
    }
    return Object.entries(S.site.by_2008_district).map(([name, b]) => ({ name, a: b.acs_2008, b: b.seats_2026, c: b.change_pct, ...res[name],
      note: b.districts_2011.length > 1 ? " (incl. Tapi)" : "", approx: false }));
  }
  return S.site.districts.map((d) => ({ name: d.name, a: d.acs_2008, b: d.seats_2026, c: d.acs_2008 ? 100 * (d.seats_2026 / d.acs_2008 - 1) : 0,
    sc08: d.sc_2008, st08: d.st_2008, sc: d.sc_2026 ? d.sc_2026.p50 : 0, st: d.st_2026 ? d.st_2026.p50 : 0, note: "", approx: true }));
}
const n1 = (x, approx) => (approx ? "≈" + (Math.round(x * 10) / 10).toLocaleString("en-IN") : x);

function renderTable() {
  const rows = districtRows();
  const approx = rows.length && rows[0].approx;
  const max = Math.max(...rows.map((r) => r.c));
  let key = "c", dir = -1;
  const draw = () => {
    rows.sort((x, y) => (x[key] < y[key] ? -1 : x[key] > y[key] ? 1 : 0) * dir);
    $("dtable").innerHTML = `<thead><tr><th data-k="name">District</th><th data-k="a">MLA seats ${S.Y}</th><th data-k="b">MLA seats 2026</th><th data-k="c">Change</th><th data-k="sc">SC MLA seats*</th><th data-k="st">ST MLA seats*</th></tr></thead><tbody>` +
      rows.map((r) => `<tr><td>${r.name}${r.note}</td><td>${n1(r.a, r.approx)}</td><td><b>${r.b}</b></td><td>${r.c >= 0 ? "+" : ""}${r.c.toFixed(0)}%<span class="bar" style="width:${Math.max(2, 60 * Math.max(0, r.c) / max)}px"></span></td><td>${n1(r.sc08, r.approx)} → ${r.sc}</td><td>${n1(r.st08, r.approx)} → ${r.st}</td></tr>`).join("") +
      `</tbody><caption style="caption-side:bottom;text-align:left;color:var(--muted);font-size:13px;padding-top:8px">* 2026: typical (median) number across ${fmt(S.nPlans)} maps.${approx ? ` ${S.Y} figures for today's districts are approximate (≈): each ${S.Y} seat is counted in proportion to the share of its people now living in the district.` : ""}</caption>`;
    $("dtable").querySelectorAll("th").forEach((th) => th.onclick = () => { const k = th.dataset.k; dir = k === key ? -dir : (k === "name" ? 1 : -1); key = k; draw(); });
  };
  draw();
}

/* MP seats (Lok Sabha) are not drawn district by district, so with the MP toggle on, the table is by today's MP seat */
function renderPCTable() {
  const P = S.P, n26 = S.pc26.features.length, n08 = S.pc08.features.length;
  const rows = new Map(S.pc08.features.map((f) => [f.properties.pc, { pc: f.properties.pc, name: f.properties.pc_name, pop: 0, to: new Map() }]));
  let total = 0;
  P.pop.forEach((pop, g) => {
    total += pop;
    const a08 = S.ac08By[P.ac2008[g]], a26 = S.ac26By[P.ac2026[g]];
    const r = a08 && rows.get(a08.pc);
    if (!r) return;
    r.pop += pop;
    if (a26) r.to.set(a26.pc, (r.to.get(a26.pc) || 0) + pop);
  });
  const avg08 = total / n08;
  const list = [...rows.values()].map((r) => {
    const parts = [...r.to.entries()].sort((x, y) => y[1] - x[1]);
    const main = parts[0] || [null, 0];
    return { ...r, dev: 100 * (r.pop / avg08 - 1), main: main[0], mainPct: r.pop ? 100 * main[1] / r.pop : 0,
      split: parts.filter(([, p]) => p >= 0.05 * r.pop).length };
  });
  let key = "pc", dir = 1;
  const draw = () => {
    list.sort((x, y) => (x[key] < y[key] ? -1 : x[key] > y[key] ? 1 : 0) * dir);
    $("dtable").innerHTML = `<thead><tr><th data-k="pc">MP seat today (${S.Y} map)</th><th data-k="pop">People (2011)</th><th data-k="dev">vs state average today</th><th data-k="mainPct">Most of its people go to (typical 2026 map)</th><th data-k="split">Split across</th></tr></thead><tbody>` +
      list.map((r) => `<tr><td>${r.pc} ${esc(r.name)}</td><td>${fmt(r.pop)}</td><td>${r.dev >= 0 ? "+" : ""}${r.dev.toFixed(0)}%</td><td>${r.main ? `MP seat ${r.main} (${r.mainPct.toFixed(0)}%)` : "–"}</td><td>${r.split} MP seat${r.split === 1 ? "" : "s"}</td></tr>`).join("") +
      `</tbody><caption style="caption-side:bottom;text-align:left;color:var(--muted);font-size:13px;padding-top:8px">The state goes from ${n08} to ${n26} MP seats.
      "Split across" counts 2026 MP seats holding at least 5% of its people. The 2026 columns use one typical map; MP seats change from map to map,
      and odds across all maps for MP seats are not on the site yet. People are counted from Census 2011 villages and towns on the digitised ${S.Y} map.</caption>`;
    $("dtable").querySelectorAll("th").forEach((th) => th.onclick = () => { const k = th.dataset.k; dir = k === key ? -dir : 1; key = k; draw(); });
  };
  draw();
}

/* the table follows the MLA / MP toggle above the swipe map */
function setTableLevel(level) {
  track(`level-${level}`, `Table level: ${level}`);
  S.tableText ??= { h: $("dtableh").innerHTML, sub: $("dtablesub").innerHTML };
  if (level === "pc") {
    $("dtableh").textContent = "MP seats (Lok Sabha), today vs 2026";
    $("dtablesub").textContent = "MP seats are not drawn district by district (many cross district lines), so this table is by today's MP seat: how big it is, and where its people go in one typical 2026 map.";
    $("distitems").hidden = true;
    renderPCTable();
  } else {
    $("dtableh").innerHTML = S.tableText.h;
    $("dtablesub").innerHTML = S.tableText.sub;
    $("distitems").hidden = false;
    renderTable();
  }
}

/* ---------- search ---------- */
function buildSearch() {
  const P = S.P, items = [];
  const wards = {};
  P.id.forEach((_, g) => {
    if (P.kind[g] < 2) items.push({ label: P.name[g], sub: `${P.subdistricts[P.subdistrict[g]]}, ${P.districts[P.district[g]]}`, g, pop: P.pop[g] });
    else {
      const m = P.name[g].match(/^(.*?), ward (\d+)( [^,]+)?, area/);
      if (m) {
        const k = `${m[1]}|${m[2]}`;
        const w = (wards[k] ??= { label: `${(m[3] || "").trim() || "Ward " + m[2]} (ward ${m[2]})`, sub: m[1], cells: [], pop: 0 });
        w.cells.push(g); w.pop += P.pop[g];
      }
    }
  });
  P.towns.forEach((t, ti) => {
    const cells = []; P.town.forEach((x, g) => { if (x === ti) cells.push(g); });
    items.push({ label: t, sub: `${P.districts[P.district[cells[0]]]} · city, pick your area on the map`, cells, pop: S.townPop[ti] });
  });
  Object.values(wards).forEach((w) => items.push(w));
  items.forEach((it) => { it.n = norm(it.label); });
  const q = $("q"), ul = $("results");
  let cur = [], hi = 0;
  const show = () => {
    ul.innerHTML = cur.map((it, i) => `<li role="option" aria-selected="${i === hi}" data-i="${i}">${it.label} <small>${it.sub}</small></li>`).join("");
    ul.hidden = !cur.length;
  };
  q.addEventListener("input", () => {
    const t = norm(q.value);
    if (t.length < 2) { cur = []; show(); return; }
    const scored = [];
    for (const it of items) {
      let s = it.n.startsWith(t) ? 3 : it.n.includes(" " + t) ? 2 : it.n.includes(t) ? 1 : 0;
      if (s) scored.push([s, it.pop, it]);
    }
    scored.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    cur = scored.slice(0, 12).map((x) => x[2]); hi = 0; show();
  });
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { hi = Math.min(hi + 1, cur.length - 1); show(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { hi = Math.max(hi - 1, 0); show(); e.preventDefault(); }
    else if (e.key === "Enter" && cur[hi]) pick(cur[hi]);
    else if (e.key === "Escape") { cur = []; show(); }
  });
  ul.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) pick(cur[+li.dataset.i]); });
  const pick = (it) => {
    cur = []; show(); q.value = it.label;
    track("search-pick", "Search: result picked");
    if (it.g !== undefined) return selectUnit(it.g, true);
    // town or ward: zoom to it and select its most populous part
    const P = S.P;
    const xs = it.cells.map((g) => P.lon[g]), ys = it.cells.map((g) => P.lat[g]);
    S.map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 40, maxZoom: 13 });
    const g = it.cells.reduce((a, b) => (P.pop[b] > P.pop[a] ? b : a));
    selectUnit(g, false, `Showing the most populous part of ${it.label}. Click the map to pick your own area.`);
  };
}

/* ---------- seat map ---------- */
function baseStyle() {
  return { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#f1f5f9" } }] };
}
const GUJ = [[68.1, 20.1], [74.5, 24.7]];  // fallback for data built before site.state existed

/* colour index per seat so that neighbours differ (greedy, on shared vertices) */
const PALETTE = ["#c7d2fe", "#bbf7d0", "#fde68a", "#fbcfe8", "#bae6fd", "#fed7aa", "#ddd6fe", "#d9f99d"];
function colourSeats(fc) {
  const at = new Map(), nb = fc.features.map(() => new Set());
  fc.features.forEach((f, i) => {
    const polysOf = (g) => !g ? [] : g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates
      : g.type === "GeometryCollection" ? g.geometries.flatMap(polysOf) : [];
    const polys = polysOf(f.geometry);
    for (const poly of polys) for (const ring of poly) for (const [x, y] of ring) {
      const k = `${x.toFixed(4)},${y.toFixed(4)}`;
      const set = at.get(k);
      if (!set) at.set(k, [i]); else if (!set.includes(i)) { for (const j of set) { nb[i].add(j); nb[j].add(i); } set.push(i); }
    }
  });
  const order = fc.features.map((_, i) => i).sort((x, y) => nb[y].size - nb[x].size);
  const col = new Array(fc.features.length).fill(-1);
  for (const i of order) {
    const used = new Set([...nb[i]].map((j) => col[j]));
    let c = 0; while (used.has(c)) c++;
    col[i] = c;
  }
  fc.features.forEach((f, i) => (f.properties.c = col[i] % PALETTE.length));
  return fc;
}
const colourExpr = ["match", ["get", "c"], ...PALETTE.flatMap((c, i) => [i, c]), "#e2e8f0"];

function initSeatMap() {
  const map = (S.map = new maplibregl.Map({ container: "map1", style: baseStyle(), bounds: S.bounds, attributionControl: false, dragRotate: false }));
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
  S.level = "ac";
  $("howto").open = matchMedia("(min-width: 861px)").matches;  // room for it beside the card on desktop
  colourSeats(S.ac26); colourSeats(S.pc26);
  map.on("load", () => {
    map.addSource("dist", { type: "geojson", data: S.dist });
    map.addSource("seats", { type: "geojson", data: S.ac26 });
    map.addSource("old", { type: "geojson", data: S.ac08 });
    map.addSource("units", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addSource("pt", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "dist-fill", type: "fill", source: "dist", paint: { "fill-color": "#ffffff", "fill-opacity": 0.9 } });
    map.addLayer({ id: "seat-fill", type: "fill", source: "seats", paint: { "fill-color": colourExpr, "fill-opacity": 0.85 } });
    addEmpty(map);
    map.addLayer({ id: "u-fill", type: "fill", source: "units", paint: {
      "fill-color": ["step", ["get", "f"], "rgba(0,0,0,0)", 0.2, "#bfdbfe", 0.5, "#60a5fa", 0.9, "#1d4ed8"], "fill-opacity": 0.85 } });
    map.addLayer({ id: "seat-line", type: "line", source: "seats", paint: { "line-color": "#475569", "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.4, 10, 1.2] } });
    map.addLayer({ id: "old-line", type: "line", source: "old", layout: { visibility: "none" },
      paint: { "line-color": "#b91c1c", "line-width": 1.4, "line-dasharray": [2, 2] } });
    map.addLayer({ id: "dist-line", type: "line", source: "dist", paint: { "line-color": "#0f172a", "line-width": 1.2 } });
    map.addLayer({ id: "pt", type: "circle", source: "pt", paint: { "circle-radius": 7, "circle-color": "#dc2626", "circle-stroke-color": "#fff", "circle-stroke-width": 2 } });
    map.on("click", async (e) => {
      const d = map.queryRenderedFeatures(e.point, { layers: ["dist-fill"] })[0];
      if (!d) return;
      const di = S.P.district_ids.indexOf(d.properties.district_id);
      await showDistrictUnits(di);
      await new Promise((r) => map.once("idle", r));
      const u = map.queryRenderedFeatures(e.point, { layers: ["u-fill"] })[0];
      if (u) selectUnit(u.properties.g, false);
    });
    map.on("mousemove", (e) => { map.getCanvas().style.cursor = map.queryRenderedFeatures(e.point, { layers: ["dist-fill"] }).length ? "pointer" : ""; });
    S.mapReady = true;
    if (S.pending !== undefined) { const p = S.pending; S.pending = undefined; selectUnit(...p); }
  });
  document.querySelectorAll("#lvl button").forEach((b) => (b.onclick = () => {
    document.querySelectorAll("#lvl button").forEach((x) => x.classList.toggle("on", x === b));
    S.level = b.dataset.level;
    track(`map-level-${S.level}`, `Map level: ${S.level}`);
    if (!S.mapReady) return;
    map.getSource("seats").setData(S.level === "ac" ? S.ac26 : S.pc26);
    map.getSource("old").setData(S.level === "ac" ? S.ac08 : S.pc08);
    map.setPaintProperty("seat-line", "line-width", S.level === "ac" ? ["interpolate", ["linear"], ["zoom"], 6, 0.4, 10, 1.2] : 1.8);
    if (S.sel != null) resetMap(true);
  }));
  $("show08").onchange = (e) => S.mapReady && map.setLayoutProperty("old-line", "visibility", e.target.checked ? "visible" : "none");
  $("reset").onclick = () => resetMap(true);
}

/* back to the coloured state map */
function resetMap(fit) {
  const map = S.map;
  S.sel = null;
  map.getSource("units").setData({ type: "FeatureCollection", features: [] });
  map.getSource("pt").setData({ type: "FeatureCollection", features: [] });
  map.setPaintProperty("seat-fill", "fill-opacity", 0.85);
  $("legend1").hidden = true; $("reset").hidden = true;
  $("q").value = "";
  introCard();
  history.replaceState(null, "", location.pathname + location.search);
  if (fit) map.fitBounds(S.bounds, { padding: 10, duration: 600 });
}

async function loadDistrict(di) {
  const id = S.P.district_ids[di];
  if (!S.units[di]) {
    const [gj, buf] = await Promise.all([getJSON(`${DATA}units/d${id}.geojson`), fetch(`${DATA}ens/d${id}.bin`, { cache: "no-cache" }).then((r) => r.arrayBuffer())]);
    S.units[di] = gj; S.ens[di] = new Uint8Array(buf);
  }
  return { gj: S.units[di], ens: S.ens[di], cols: S.distUnits[di] };
}

async function showDistrictUnits(di, freq) {
  const { gj } = await loadDistrict(di);
  for (const f of gj.features) f.properties.f = freq ? freq.get(f.properties.g) ?? 0 : 0;
  S.map.getSource("units").setData(gj);
}

/* how often each unit in the district shares a seat with unit g, over the sampled maps */
function coFrequency(di, g) {
  const { ens, cols } = { ens: S.ens[di], cols: S.distUnits[di] };
  const n = cols.length, s = ens.length / n, j = cols.indexOf(g);
  const cnt = new Uint16Array(n);
  for (let r = 0; r < s; r++) {
    const base = r * n, me = ens[base + j];
    for (let u = 0; u < n; u++) if (ens[base + u] === me) cnt[u]++;
  }
  const m = new Map();
  cols.forEach((gu, u) => m.set(gu, cnt[u] / s));
  return m;
}

async function selectUnit(g, fly, hint) {
  if (!S.mapReady) { S.pending = [g, fly, hint]; return; }
  const P = S.P, di = P.district[g];
  S.sel = g;
  history.replaceState(null, "", `#p=${P.id[g]}`);
  await loadDistrict(di);
  const freq = coFrequency(di, g);
  await showDistrictUnits(di, freq);
  $("legend1").hidden = false; $("reset").hidden = false;
  S.map.setPaintProperty("seat-fill", "fill-opacity", 0.12);
  S.map.getSource("pt").setData({ type: "Feature", geometry: { type: "Point", coordinates: [P.lon[g], P.lat[g]] }, properties: {} });
  if (fly) {
    const core = [...freq].filter(([, f]) => f >= 0.5).map(([u]) => u);
    const xs = core.map((u) => P.lon[u]), ys = core.map((u) => P.lat[u]);
    S.map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 50, maxZoom: 12, duration: 800 });
  }
  renderCard(g, freq, hint);
}

/* group seat-mates into named places (towns are summed over their parts) */
function seatMates(g, freq) {
  const P = S.P, agg = new Map();
  for (const [u, f] of freq) {
    if (u === g) continue;
    const t = P.town[u];
    const key = t >= 0 ? `t${t}` : `u${u}`;
    const a = agg.get(key) || { name: t >= 0 ? P.towns[t] : P.name[u], pop: 0, w: 0 };
    a.pop += P.pop[u]; a.w += f * P.pop[u];
    agg.set(key, a);
  }
  if (P.town[g] >= 0) agg.delete(`t${P.town[g]}`);
  const list = [...agg.values()].map((a) => ({ name: a.name, pop: a.pop, f: a.pop ? a.w / a.pop : 0 }));
  const band = (lo, hi) => list.filter((a) => a.f >= lo && a.f < hi).sort((a, b) => b.pop - a.pop).slice(0, 5);
  return { always: band(0.9, 1.01), often: band(0.5, 0.9), some: band(0.2, 0.5) };
}

function districtLine(di) {
  const d = S.site.districts.find((x) => x.id === S.P.district_ids[di]);
  if (S.site.district_vintage === "current") {
    const pc = d.acs_2008 ? 100 * (d.seats_2026 / d.acs_2008 - 1) : 0;
    return { text: `${d.name}: ≈${Math.round(d.acs_2008 * 10) / 10} → ${d.seats_2026} MLA seats (${pc >= 0 ? "+" : ""}${pc.toFixed(0)}%)`, d };
  }
  const b = S.site.by_2008_district[d.heading_2008];
  const tapi = b.districts_2011.length > 1 ? ` (${b.districts_2011.join(" + ")})` : "";
  return { text: `${d.heading_2008}${tapi}: ${b.acs_2008} → ${b.seats_2026} MLA seats (+${b.change_pct.toFixed(0)}%)`, b, d };
}

function renderCard(g, freq, hint) {
  const P = S.P, di = P.district[g];
  const a08 = S.ac08By[P.ac2008[g]];
  const a26 = S.ac26By[P.ac2026[g]];
  const mates = seatMates(g, freq);
  const dl = districtLine(di);
  const li = (arr) => arr.map((a) => `${a.name} <span class="muted">${pct(100 * a.f)}</span>`).join(", ");
  const gen = Math.max(0, 100 - P.p_sc[g] - P.p_st[g]);
  S.cardData = { g, a08, mates, dl };
  $("card").innerHTML = `
    ${hint ? `<p class="note">${hint}</p>` : ""}
    <h3>${P.name[g]}</h3>
    <p class="where">${P.subdistricts[P.subdistrict[g]]}, ${P.districts[di]} · ${fmt(P.pop[g])} people (2011) · SC ${P.sc_pct[g]}% · ST ${P.st_pct[g]}%</p>
    <dl>
      <dt>MLA seat today (${S.Y} map)</dt><dd>${a08 ? `<b>${a08.ac} ${a08.name}</b>${a08.res !== "GEN" ? ` (${a08.res})` : ""}</dd><dt>MP seat today (Lok Sabha)</dt><dd>${a08.pc_name}` : `<span class="muted">not on the digitised ${S.Y} map</span>`}</dd>
      <dt>District</dt><dd>${dl.text}</dd>
    </dl>
    <div class="row mates">
      <p style="margin:0 0 4px"><b>In 2026 you would share an MLA seat with</b> <span class="note">(% = share of ${fmt(S.nPlans)} maps in which that place is in your MLA seat; almost always = 90%+, often = 50–90%, sometimes = 20–50%)</span></p>
      ${mates.always.length ? `<p style="margin:2px 0">Almost always: ${li(mates.always)}</p>` : ""}
      ${mates.often.length ? `<p style="margin:2px 0">Often: ${li(mates.often)}</p>` : ""}
      ${mates.some.length ? `<p style="margin:2px 0">Sometimes: ${li(mates.some)}</p>` : ""}
    </div>
    <div class="row">
      <p style="margin:0 0 6px"><b>Chance your 2026 MLA seat is reserved</b></p>
      <div class="odds"><span class="sc"><b>${pct(P.p_sc[g])}</b>SC</span><span class="st"><b>${pct(P.p_st[g])}</b>ST</span><span><b>${pct(gen)}</b>General</span></div>
    </div>
    <div class="row note">In the typical map coloured on the map, this place is in MLA seat ${a26.ac} (${fmt(a26.tot_pop)} people, ${a26.res}), part of MP seat ${a26.pc}.
      The ${S.Y} seat is read off a digitised map and may be wrong near boundaries${P.kind[g] === 2 ? "; city areas are estimated" : ""}.</div>
    ${seatItems()}
    <button class="share" id="sharebtn">Share my seat</button>`;
  $("sharebtn").onclick = openShare;
}

/* the items that could change this card's answer (show: seat); the headline item first (U11) */
function seatItems() {
  const it = S.asm.items.filter((i) => i.show.includes("seat"));
  if (!it.length) return "";
  const head = it[0].rank === 0 ? `<p class="headline">${esc(it[0].text)} <a href="${href("changes.html", it[0].id)}">More</a></p>` : "";
  const rest = (it[0].rank === 0 ? it.slice(1) : it).map((i) =>
    `<a href="${href("changes.html", i.id)}">${esc(i.title)}</a>${i.expert ? ' <a class="askpill" href="' + href("input.html", i.id) + '">open question</a>' : ""}`).join(" · ");
  return `<div class="row seatitems"><p style="margin:0 0 4px"><b>What could change this answer</b></p>${head}<p class="note">${rest}</p></div>`;
}

/* ---------- share card ---------- */
function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(" "); let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = t;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lh;
}

function openShare() {
  const { g, a08, mates, dl } = S.cardData, P = S.P;
  const c = $("cardcanvas"), ctx = c.getContext("2d");
  ctx.fillStyle = "#fbfaf7"; ctx.fillRect(0, 0 , 1200, 630);
  ctx.fillStyle = "#1d4ed8"; ctx.fillRect(0, 0, 14, 630);
  ctx.fillStyle = "#64748b"; ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText(`MY MLA SEAT IN 2026 · ${S.name.toUpperCase()} ${S.site.seats.assembly_2008} → ${S.site.seats.assembly_2026} MLA SEATS`, 60, 70);
  ctx.fillStyle = "#0f172a"; ctx.font = "700 58px system-ui, sans-serif";
  let y = wrapText(ctx, P.name[g], 60, 145, 1080, 64);
  ctx.font = "30px system-ui, sans-serif"; ctx.fillStyle = "#334155";
  y += 6;
  y = wrapText(ctx, `MLA seat today (${S.Y} map): ${a08 ? `${a08.ac} ${a08.name}${a08.res !== "GEN" ? " (" + a08.res + ")" : ""}` : "n/a"}`, 60, y, 1080, 40);
  y = wrapText(ctx, `District ${dl.text}`, 60, y, 1080, 40);
  const top = [...mates.always, ...mates.often].slice(0, 3).map((a) => `${a.name} (${pct(100 * a.f)})`).join(", ");
  if (top) y = wrapText(ctx, `Would share an MLA seat with: ${top}`, 60, y, 1080, 40);
  y = wrapText(ctx, `Chance of a reserved MLA seat: SC ${pct(P.p_sc[g])} · ST ${pct(P.p_st[g])}`, 60, y, 1080, 40);
  ctx.fillStyle = "#c2410c"; ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillText(`Illustration from ${fmt(S.nPlans)} rule-following maps. NOT A PREDICTION.`, 60, 560);
  ctx.fillStyle = "#64748b"; ctx.font = "22px system-ui, sans-serif";
  ctx.fillText(location.origin + location.pathname, 60, 596);
  const url = location.href;
  const text = `My seat in 2026: ${P.name[g]}. ${dl.text}. See yours (illustration, not a prediction): `;
  $("sh-wa").href = `https://wa.me/?text=${encodeURIComponent(text + url)}`;
  c.toBlob((blob) => {
    $("sh-dl").href = URL.createObjectURL(blob);
    const file = new File([blob], "my-seat-2026.png", { type: "image/png" });
    const nat = $("sh-native");
    nat.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    nat.onclick = () => navigator.share({ files: [file], text, url }).catch(() => {});
  });
  showShare(true);
}

function showShare(on) {
  const box = $("sharebox");
  box.hidden = !on;
  box.style.display = on ? "grid" : "none";  // don't depend on CSS for [hidden]
  if (on) $("sh-close").focus();
}

/* land with no census village (forest, river): hatched on every map, zero population (07: layers/empty) */
function addEmpty(map, opacity = 0.9) {
  if (!S.empty) return;
  const c = document.createElement("canvas"); c.width = c.height = 8;
  const x = c.getContext("2d");
  x.fillStyle = "#eef2f6"; x.fillRect(0, 0, 8, 8);
  x.strokeStyle = "#64748b"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, 8); x.lineTo(8, 0); x.stroke();
  if (!map.hasImage("hatch")) map.addImage("hatch", x.getImageData(0, 0, 8, 8));
  map.addSource("empty", { type: "geojson", data: S.empty });
  map.addLayer({ id: "empty-fill", type: "fill", source: "empty", paint: { "fill-pattern": "hatch", "fill-opacity": opacity } });
}

/* ---------- swipe comparison ---------- */
function compareLayers(map, side, level) {
  const ac = side === "L" ? S.ac08 : S.ac26, pc = side === "L" ? S.pc08 : S.pc26;
  map.addSource("ac", { type: "geojson", data: ac });
  map.addSource("pc", { type: "geojson", data: pc });
  map.addSource("dist", { type: "geojson", data: S.dist });
  map.addLayer({ id: "ac-fill", type: "fill", source: "ac", paint: { "fill-color": ["match", ["get", "res"], "SC", RES_FILL.SC, "ST", RES_FILL.ST, RES_FILL.GEN] } });
  addEmpty(map, side === "R" ? 0.9 : 0.55);  // left: over the 2023 shapes, which do cover this land
  map.addLayer({ id: "ac-line", type: "line", source: "ac", paint: { "line-color": "#64748b", "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.3, 10, 1] } });
  map.addLayer({ id: "pc-line", type: "line", source: "pc", layout: { visibility: level === "pc" ? "visible" : "none" }, paint: { "line-color": "#0f172a", "line-width": 2.2 } });
  map.addLayer({ id: "dist-line", type: "line", source: "dist", layout: { visibility: level === "ac" ? "visible" : "none" }, paint: { "line-color": "#0f172a", "line-width": 1.1 } });
  map.on("click", "ac-fill", (e) => {
    const p = e.features[0].properties;
    const html = side === "L"
      ? `<b>${S.Y} MLA seat ${p.ac}: ${p.name}</b>${p.res !== "GEN" ? ` (${p.res})` : ""}<br>${p.district} · MP seat (Lok Sabha) ${p.pc} ${p.pc_name}`
      : `<b>2026 sample MLA seat ${p.ac}</b>${p.res !== "GEN" ? ` (${p.res})` : ""}<br>${p.district} · ${fmt(p.tot_pop)} people (${p.dev_state_pct > 0 ? "+" : ""}${p.dev_state_pct}% vs state average)<br>SC ${(100 * p.sc_share).toFixed(1)}% · ST ${(100 * p.st_share).toFixed(1)}% · MP seat (Lok Sabha) ${p.pc}`;
    new maplibregl.Popup().setLngLat(e.lngLat).setHTML(html).addTo(map);
  });
}

function initSwipe() {
  const mk = (id) => new maplibregl.Map({ container: id, style: baseStyle(), bounds: S.bounds, attributionControl: false, dragRotate: false });
  const L = mk("mapL"), R = mk("mapR");
  Object.assign(S, { mapL: L, mapR: R });
  let level = "ac", syncing = false;
  const sync = (a, b) => a.on("move", () => { if (syncing) return; syncing = true; b.jumpTo({ center: a.getCenter(), zoom: a.getZoom() }); syncing = false; });
  sync(L, R); sync(R, L);
  L.on("load", () => compareLayers(L, "L", level));
  R.on("load", () => compareLayers(R, "R", level));
  R.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  const box = $("swipe"), h = $("handle"), rEl = $("mapR");
  const setX = (x) => {
    const w = box.clientWidth; x = Math.max(0, Math.min(w, x));
    h.style.left = x + "px"; rEl.style.clipPath = `inset(0 0 0 ${x}px)`;
  };
  setX(box.clientWidth / 2);
  let drag = false;
  h.addEventListener("pointerdown", (e) => { drag = true; h.setPointerCapture(e.pointerId); });
  h.addEventListener("pointermove", (e) => { if (drag) setX(e.clientX - box.getBoundingClientRect().left); });
  h.addEventListener("pointerup", () => (drag = false));
  h.addEventListener("keydown", (e) => { const x = parseFloat(h.style.left); if (e.key === "ArrowLeft") setX(x - 30); if (e.key === "ArrowRight") setX(x + 30); });
  window.addEventListener("resize", () => setX(box.clientWidth / 2));
  document.querySelectorAll("#state .toggle button").forEach((b) => b.onclick = () => {
    document.querySelectorAll("#state .toggle button").forEach((x) => x.classList.toggle("on", x === b));
    level = b.dataset.level;
    setTableLevel(level);
    for (const m of [L, R]) {
      if (!m.getLayer("pc-line")) continue;
      m.setLayoutProperty("pc-line", "visibility", level === "pc" ? "visible" : "none");
      m.setLayoutProperty("dist-line", "visibility", level === "ac" ? "visible" : "none");
    }
  });
}

$("sh-close").onclick = () => showShare(false);
$("sharebox").addEventListener("click", (e) => { if (e.target.id === "sharebox") showShare(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("sharebox").hidden) showShare(false); });

boot().catch((e) => { console.error(e); $("card").innerHTML = `<p class="muted">Could not load the data (${e.message}).</p>`; });
