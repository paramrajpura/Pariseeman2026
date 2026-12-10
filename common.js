// Public repository (issues are the contact channel). Set once the GitHub repo exists.
const REPO = "https://github.com/paramrajpura/Pariseeman2026";
const FEEDBACK = REPO ? `${REPO}/issues/new?template=feedback.yml` : "";   // GitHub issue form (site_repo/.github)
const SHOW_OBJECTIONS = false;   // objection guide hidden for now: no nav entry, no links, not published
/* Shared by every page: state choice (?s=<slug>), navigation, the U1 line, and the assumptions
   tracker (data/assumptions.json, written by scripts/assumptions.py; U2, U3, U5, U8, U12). */
"use strict";

const STATES = { gujarat: "Gujarat", assam: "Assam", bihar: "Bihar" };
const STATE = (() => {
  const s = new URLSearchParams(location.search).get("s");
  return s && STATES[s] ? s : "gujarat";
})();
const STATE_DATA = `data/${STATE}/`;
const BADGE = {
  "Set by law": "law", "Our assumption": "ours", "Watching": "watch", "Known limitation": "limit", "Method": "method",
};
const KIND_HEAD = {
  risk: ["Risks", "Things outside our control that could change the results."],
  assumption: ["Assumptions", "Choices we made where the law is silent."],
  method: ["Method", "How the maps are made."],
  limitation: ["Known limitations", "Where our data is weaker."],
};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function getJSONc(p) { const r = await fetch(p, { cache: "no-cache" }); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); }

/* link to a page for the current state */
const href = (page, hash = "") => `${page}?s=${STATE}${hash ? "#" + hash : ""}`;

/* badge class from a status string such as "Our assumption (2008 method)" */
function badgeOf(status) {
  for (const [k, v] of Object.entries(BADGE)) if (status.startsWith(k)) return v;
  return "ours";
}

function renderNav(current) {
  const pages = [["index.html", "Map"], ["changes.html", "What could change this"], ["input.html", "Your input"], ["courts.html", "What courts look at"]];
  if (STATE === "gujarat") pages.push(["scorecard.html", "Draft scorecard"]);
  if (STATE === "gujarat" && SHOW_OBJECTIONS) pages.push(["objections.html", "How to object"]);
  pages.push(["credits.html", "Data"]);
  const states = Object.entries(STATES).map(([s, n]) =>
    `<option value="${s}"${s === STATE ? " selected" : ""}>${n}</option>`).join("");
  const nav = document.querySelector("nav.nav");
  nav.innerHTML = `<a class="brand" href="${href("index.html")}">Pariseeman 2026</a>` + pages.map(([p, t]) => `<a href="${href(p)}"${p === current ? ' aria-current="page"' : ""}>${t}</a>`).join("") +
    `<label class="statepick">State <select id="statepick">${states}</select></label>`;
  document.getElementById("statepick").onchange = (e) => {
    const u = new URL(location.href); u.searchParams.set("s", e.target.value); u.hash = ""; location.href = u.toString();
  };
  const u1 = document.getElementById("u1");
  if (u1) u1.innerHTML = "<b>This is a model of what the law allows, not a prediction of the Commission's map.</b>";
}

/* assumptions for this state, sorted by rank */
async function loadAssumptions() {
  const a = await getJSONc("data/assumptions.json");
  return { asOf: a.as_of, items: a.states[STATE] || [] };
}

function badge(status) { return `<span class="badge b-${badgeOf(status)}">${esc(status)}</span>`; }

/* one compact line per item, linking to its entry on the U2 page */
function itemLinks(items, cls = "") {
  return `<ul class="alist ${cls}">` + items.map((i) =>
    `<li>${badge(i.status)} <a href="${href("changes.html", i.id)}"><b>${esc(i.title)}</b></a>` +
    `${i.expert ? ` <a class="askpill" href="${href("input.html", i.id)}">open question</a>` : ""}<br><span>${esc(i.text)}</span></li>`).join("") + "</ul>";
}

/* licence line under every page footer */
/* ---------- visit counts (GoatCounter: no cookies, no personal data) ----------
   Counts page views (with the state), where visitors came from (including ?ref= tags on links we send out),
   and a few clicks: view picked, video played, a search result picked (never the text typed), MLA/MP switch,
   feedback buttons and feedback links. Only on the published site, not on local previews. */
const GC_ON = location.hostname.endsWith("github.io");
if (GC_ON) {
  window.goatcounter = { path: (p) => `${p.split("?")[0]}?s=${STATE}` };  // ref tags still arrive as the referrer
  const sc = document.createElement("script");
  sc.async = true;
  sc.src = "https://gc.zgo.at/count.js";
  sc.dataset.goatcounter = "https://paramrajpura.goatcounter.com/count";
  document.head.appendChild(sc);
}
function track(name, title) {
  if (!GC_ON) return;
  const send = () => window.goatcounter?.count?.({ path: `${name}-${STATE}`, title: title || name, event: true });
  if (window.goatcounter?.count) send(); else setTimeout(send, 1500);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href*='issues/new']");
  if (a) track("feedback-link", `Feedback link (${document.title})`);
});

document.addEventListener("DOMContentLoaded", () => {
  const f = document.querySelector("footer.foot");
  if (f && !f.querySelector(".useful")) {
    const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
    const u = document.createElement("div");
    u.className = "useful";
    u.innerHTML = `<span>Was this page useful?</span>
      <button type="button" data-v="yes">👍 Yes</button><button type="button" data-v="no">👎 Not really</button>`;
    u.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      const view = document.body.dataset.view ? `-${document.body.dataset.view}` : "";
      track(`useful-${b.dataset.v}-${page}${view}`, `Useful: ${b.dataset.v} (${page}${view})`);
      u.innerHTML = b.dataset.v === "yes"
        ? `Thank you.${FEEDBACK ? ` Anything to add? <a href="${FEEDBACK}">Tell us on GitHub</a> (needs a free account).` : ""}`
        : `Thank you. What was missing or unclear?${FEEDBACK ? ` <a href="${FEEDBACK}">Tell us on GitHub</a> (needs a free account).` : ""}`;
    }));
    f.prepend(u);
  }
  if (!f || f.querySelector(".lic")) return;
  const p = document.createElement("p");
  p.className = "lic";
  p.innerHTML = `Maps, data and text: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a>
    (credit required, no commercial use, share alike). <a href="${href("credits.html")}#licence">Licence and how to cite</a>`;
  f.appendChild(p);
});
