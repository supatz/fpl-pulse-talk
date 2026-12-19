import { METRICS, METRIC_GROUP_LABELS, STORAGE_KEY, MIN_MINS_OPTIONS, formatMetricTip } from "./registry.js";

const tipEl = () => document.getElementById("tooltip");

function ensureTipChrome(tip) {
  if (!tip || tip.querySelector(".tip-dismiss")) return;
  tip.classList.add("has-tip-dismiss");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tip-dismiss";
  btn.setAttribute("aria-label", "Close tip");
  btn.textContent = "×";
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    tip.hidden = true;
  });
  tip.appendChild(btn);
}

export function hideGlobalTip() {
  const tip = tipEl();
  if (tip) tip.hidden = true;
}

export function initTooltip() {
  const tip = tipEl();
  if (!tip) return;
  ensureTipChrome(tip);
  document.addEventListener("pointerover", (e) => {
    if (e.target.closest(".tip-dismiss")) return;
    const node = e.target.closest("[data-tip], [title]");
    if (!node) return;
    if (node.hasAttribute("title") && !node.dataset.tip) {
      node.dataset.tip = node.getAttribute("title");
      node.removeAttribute("title");
    }
    const text = node.dataset.tip;
    if (!text) return;
    // Keep dismiss control; put tip copy in a body node.
    let body = tip.querySelector(".tip-body");
    if (!body) {
      body = document.createElement("div");
      body.className = "tip-body";
      tip.insertBefore(body, tip.querySelector(".tip-dismiss"));
    }
    body.textContent = text;
    tip.hidden = false;
    moveTip(e);
  });
  document.addEventListener("pointermove", (e) => {
    if (!tip.hidden) moveTip(e);
  });
  document.addEventListener("pointerout", (e) => {
    if (e.target.closest(".tip-dismiss")) return;
    // Don't auto-hide on touch devices — user uses × or outside tap.
    if (window.matchMedia("(hover: none)").matches) return;
    if (e.target.closest("[data-tip]")) tip.hidden = true;
  });
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (tip.hidden) return;
      if (e.target.closest("#tooltip, .tip-dismiss, [data-tip], .gwfdr-tip, .gwfdr-bogie")) return;
      tip.hidden = true;
      document.querySelectorAll(".gwfdr-tip:not([hidden])").forEach((n) => {
        n.hidden = true;
      });
    },
    true
  );
}

function moveTip(e) {
  const tip = tipEl();
  const pad = 14;
  let x = e.clientX + 16;
  let y = e.clientY + 18;
  const r = tip.getBoundingClientRect();
  if (x + r.width + pad > window.innerWidth) x = e.clientX - r.width - 12;
  if (y + r.height + pad > window.innerHeight) y = e.clientY - r.height - 12;
  tip.style.transform = `translate(${x}px, ${y}px)`;
}

export function nameDot(name) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "name-dot";
  b.dataset.tip = name;
  b.setAttribute("aria-label", `Copy element name ${name}`);
  b.textContent = "i";
  b.addEventListener("click", async (e) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(name);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = name;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    b.textContent = "✓";
    b.classList.add("copied");
    setTimeout(() => {
      b.textContent = "i";
      b.classList.remove("copied");
    }, 900);
  });
  return b;
}

const SKIP_DOT = new Set(["insight-row", "insight-chip", "match-stat", "fx-card"]);

export function decorateNames(root = document) {
  root.querySelectorAll("[data-name]").forEach((el) => {
    if (el.querySelector(":scope > .name-dot")) return;
    if (el.classList.contains("name-dot") || el.classList.contains("skip-dot")) return;
    if ([...el.classList].some((c) => SKIP_DOT.has(c))) return;
    if (el.closest("tbody")) return;
    el.insertBefore(nameDot(el.dataset.name), el.firstChild);
  });
}

const POS_SHORT = {
  Forward: "FWD",
  Midfielder: "MID",
  Defender: "DEF",
  Goalkeeper: "GK",
};

export function shortPos(value) {
  const s = String(value ?? "");
  return POS_SHORT[s] || s;
}

export function fmt(value, kind, { dash = "—" } = {}) {
  if (value === null || value === undefined || Number.isNaN(value)) return dash;
  if (kind === "text") return String(value);
  const n = Number(value);
  if (!Number.isFinite(n)) return dash;
  if (kind === "int") return String(Math.round(n));
  if (kind === "1dp") return n.toFixed(1);
  if (kind === "2dp") return n.toFixed(2);
  return String(n);
}

/** Primary sticky column: player tables pin player; team table pins team. */
function stickyColumnKey(cols) {
  if (cols.includes("player")) return "player";
  if (cols.includes("team")) return "team";
  return null;
}

export function loadState(view) {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")[view] || {};
  } catch {
    return {};
  }
}

export function saveState(view, state) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    all[view] = { ...all[view], ...state };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

function labeledCtrl(name, tip, innerHTML) {
  const box = document.createElement("label");
  box.className = "ctrl";
  box.dataset.name = name;
  box.dataset.tip = tip;
  box.innerHTML = innerHTML;
  box.insertBefore(nameDot(name), box.firstChild);
  return box;
}

export function activeGw(upcoming, competition = "Premier League") {
  const rows = (upcoming || []).filter((f) => competition === "all" || f.competition === competition);
  if (!rows.length) return null;
  return Math.min(...rows.map((f) => f.gw).filter((g) => g != null));
}

export function renderFixtureCards(el, fixtures, { competition = "Premier League" } = {}) {
  const host = typeof el === "string" ? document.getElementById(el) : el;
  host.innerHTML = "";
  const rows = (fixtures || []).filter((f) => competition === "all" || f.competition === competition);
  const gw = activeGw(rows, "all");
  const shown = rows.filter((f) => f.gw === gw);
  const banner = document.getElementById("fixtures-gw-label");
  if (banner) banner.textContent = gw != null ? `Gameweek ${gw} only — the next GW unlocks when these matches are finished.` : "";
  if (!shown.length) {
    host.innerHTML = `<p class="empty">No upcoming fixtures in this filter.</p>`;
    return;
  }
  shown.forEach((f) => {
    const card = document.createElement("article");
    const ph = Number(f.pred_home);
    const pa = Number(f.pred_away);
    const tot = (Number.isFinite(ph) ? ph : 0) + (Number.isFinite(pa) ? pa : 0);
    const tone = cardTone(ph, pa, tot);
    card.className = `fx-card ${tone.cardClass}`;
    card.id = f.id;
    card.classList.add("skip-dot");
    const when = f.kickoff_utc
      ? new Date(f.kickoff_utc).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
      : "TBD";
    const tip = f.model_xg
      ? "Predicted xG from the Opta FDR model (attack × defensive vulnerability + venue)."
      : "Predicted xG: 0.5 × (team xGf + opponent xGa), home × 1.08";
    card.innerHTML = `
      <header>
        <span class="fx-comp">${f.competition} · GW${f.gw ?? "—"}</span>
        <time data-tip="Kickoff (UTC stored, shown in your timezone)">${when}</time>
      </header>
      <div class="fx-badges">${tone.badges
        .map((b) => `<span class="fx-badge ${b.cls}" title="${b.title}">${b.label}</span>`)
        .join("")}</div>
      <div class="fx-sides">
        ${side(f, "home", tone)}
        <div class="fx-score ${tone.scoreClass}" data-tip="${tip}">
          <b class="fx-xg fx-xg-home">${fmt(f.pred_home, "2dp")}</b>
          <span class="fx-score-label">pred xG</span>
          <b class="fx-xg fx-xg-away">${fmt(f.pred_away, "2dp")}</b>
          <span class="fx-total">Σ ${tot ? tot.toFixed(1) : "—"}</span>
        </div>
        ${side(f, "away", tone)}
      </div>`;
    host.appendChild(card);
  });
  decorateNames(host);
}

/** Colour / badge insights for high-xG games and CS leans. */
function cardTone(ph, pa, tot) {
  const badges = [];
  let cardClass = "fx-card--mid";
  let scoreClass = "fx-score--mid";
  if (Number.isFinite(tot) && tot >= 3.0) {
    cardClass = "fx-card--open";
    scoreClass = "fx-score--open";
    badges.push({ label: "High xG", cls: "fx-badge--open", title: "Combined predicted xG ≥ 3.0" });
  } else if (Number.isFinite(tot) && tot > 0 && tot <= 2.0) {
    cardClass = "fx-card--tight";
    scoreClass = "fx-score--tight";
    badges.push({ label: "Tight", cls: "fx-badge--tight", title: "Combined predicted xG ≤ 2.0" });
  }
  const homeCs = Number.isFinite(pa) && pa <= 0.85;
  const awayCs = Number.isFinite(ph) && ph <= 0.85;
  if (homeCs) {
    badges.push({ label: "CS lean H", cls: "fx-badge--cs", title: "Away predicted xG ≤ 0.85 — home clean-sheet lean" });
  }
  if (awayCs) {
    badges.push({ label: "CS lean A", cls: "fx-badge--cs", title: "Home predicted xG ≤ 0.85 — away clean-sheet lean" });
  }
  if (Number.isFinite(ph) && ph >= 1.7) {
    badges.push({ label: "Home attack", cls: "fx-badge--atk", title: "Home predicted xG ≥ 1.7" });
  }
  if (Number.isFinite(pa) && pa >= 1.7) {
    badges.push({ label: "Away attack", cls: "fx-badge--atk", title: "Away predicted xG ≥ 1.7" });
  }
  return {
    cardClass,
    scoreClass,
    badges,
    homeThreat: Number.isFinite(ph) && ph >= 1.5,
    awayThreat: Number.isFinite(pa) && pa >= 1.5,
    homeCs,
    awayCs,
  };
}

function side(f, which, tone = {}) {
  const name = f[which];
  const star = f[`${which}_star`];
  const gf = f[`${which}_gf`];
  const ga = f[`${which}_ga`];
  const est = f[`estimate_${which}`];
  const isHome = which === "home";
  const threat = isHome ? tone.homeThreat : tone.awayThreat;
  const cs = isHome ? tone.homeCs : tone.awayCs;
  const sideCls = [
    "fx-team",
    isHome ? "fx-team--home" : "fx-team--away",
    threat ? "is-threat" : "",
    cs ? "is-cs" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<div class="${sideCls}">
    <strong>${name || "—"}</strong>
    ${est ? `<em class="est" data-tip="Limited sample (promoted or missing xG) — treat as an estimate">est.</em>` : ""}
    <span class="fx-star" data-tip="Standout attacker by last-5 xGI">${star || "—"}</span>
    <span class="fx-form" data-tip="Last-season goals for / against per game">${fmt(gf, "2dp")} GF · ${fmt(ga, "2dp")} GA</span>
  </div>`;
}

export function renderTicker(el, ticker) {
  const host = typeof el === "string" ? document.getElementById(el) : el;
  host.innerHTML = "";
  if (!ticker?.length) {
    host.innerHTML = `<p class="empty">Ticker appears once upcoming Premier League fixtures are scheduled.</p>`;
    return;
  }
  const table = document.createElement("table");
  table.className = "ticker";
  const max = Math.max(...ticker.map((t) => t.fixtures.length), 0);
  table.innerHTML = `<thead><tr><th>Team</th>${Array.from({ length: max }, () => `<th>GW</th>`).join("")}</tr></thead>`;
  const tb = document.createElement("tbody");
  ticker.forEach((t) => {
    const tr = document.createElement("tr");
    tr.innerHTML =
      `<th>${t.short || t.team}</th>` +
      t.fixtures
        .map(
          (c) => `<td class="d${c.diff}" data-tip="GW${c.gw} · ${c.opp} (${c.venue}) · difficulty ${c.diff}/5">
        <span>${c.opp}</span><small>${c.venue}${c.gw ? " · " + c.gw : ""}</small></td>`
        )
        .join("");
    tb.appendChild(tr);
  });
  table.appendChild(tb);
  host.appendChild(table);
}

export function renderInsightList(el, rows, opts = {}) {
  const host = typeof el === "string" ? document.getElementById(el) : el;
  host.innerHTML = "";
  host.className = "insight-list";
  if (!rows?.length) {
    host.innerHTML = `<p class="empty">${opts.empty || "Not enough minutes in this window."}</p>`;
    return;
  }
  rows.forEach((r, i) => {
    const row = document.createElement("div");
    const tone = r.tone || (typeof r.value === "number" ? (r.value > 0.05 ? "good" : r.value < -0.05 ? "bad" : "flat") : "flat");
    row.className = `insight-row tone-${tone}`;
    row.innerHTML = `<span class="rank">${i + 1}</span>
      <span class="who">${r.player || r.team || "—"} <em>${r.player && r.team ? r.team : ""}</em></span>
      <span class="val">${r.valueText ?? fmt(r.value, opts.fmt || "2dp")}</span>
      <span class="more">${r.meta || ""}</span>`;
    host.appendChild(row);
  });
}

const SUM_FIELDS = [
  "G", "A", "PenG", "xG", "xA", "xGI", "Sh", "SoT", "CC", "TiB", "BCM", "xGOT",
  "Sv", "GC", "xGOTf", "xGP", "Tkl", "CBI", "DefCon", "npxG", "F3", "Dr", "YC",
  "Aer", "Clr", "Int", "Blk", "Rec", "SiB", "SvIB", "HC", "SW", "Cr", "SPxG", "PS",
  "USMin", "USxG", "USxA", "USnpxG", "USxGC", "USxGB", "USSh", "USKP", "BCC", "BCT", "BCS", "BCM",
  "BCC_sf", "BCM_sf", "SiB_sf", "BCT_xg",
];

const UNDERSTAT_RATE_FIELDS = new Set(["USxG", "USxA", "USnpxG", "USxGC", "USxGB", "USSh", "USKP", "BCC", "BCT", "BCS", "BCM", "SiB"]);
const PL = "Premier League";

function inList(list, value) {
  if (list == null) return true;
  if (!list.length) return false;
  return list.includes(value);
}

/** Site is PL-only; treat missing competition as PL (legacy rows). */
function isPremierLeague(row) {
  const c = row?.c ?? row?.competition;
  return c == null || c === PL;
}

export function filterMatches(matches, state) {
  return (matches || []).filter((r) => {
    if (!isPremierLeague(r)) return false;
    if (!inList(state.seasons, r.s)) return false;
    if (!inList(state.competitions, r.c)) return false;
    const venue = r.h === true ? "H" : r.h === false ? "A" : null;
    if (venue && !inList(state.venues, venue)) return false;
    if (state.positions?.length && !state.positions.includes(r.pos)) return false;
    if (!inList(state.posFilter, r.pos)) return false;
    if (state.currentOnly && state.roster && r.pc != null && !state.roster.has(Number(r.pc))) return false;
    if (state.players?.length && !state.players.includes(String(r.pc ?? r.pid))) return false;
    return true;
  });
}

export function gwRangeSlice(rows, from, to) {
  const gws = rows.map((r) => r.gw).filter((g) => g != null && g > 0);
  if (!gws.length) return { rows, from: null, to: null };
  const lo = from != null ? from : Math.min(...gws);
  const hi = to != null ? to : Math.max(...gws);
  const a = Math.min(lo, hi);
  const b = Math.max(lo, hi);
  return { rows: rows.filter((r) => r.gw >= a && r.gw <= b), from: a, to: b };
}

export function lastGwSlice(rows, n) {
  const gws = rows.map((r) => r.gw).filter((g) => g != null && g > 0);
  if (!gws.length) return { rows, from: null, to: null };
  const to = Math.max(...gws);
  const from = Math.max(1, to - n + 1);
  return { rows: rows.filter((r) => r.gw >= from && r.gw <= to), from, to };
}

export function aggregatePlayers(matches, state, { prices = {} } = {}) {
  const filtered = filterMatches(matches, { ...state, players: null });
  const sliced =
    state.gwFrom != null && state.gwTo != null
      ? gwRangeSlice(filtered, state.gwFrom, state.gwTo)
      : lastGwSlice(filtered, 5);
  const { rows: windowed, from, to } = sliced;
  const groups = new Map();
  for (const r of windowed) {
    const key = r.pc || r.pid;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const career = new Map();
  for (const r of filtered) {
    if (r.m == null || r.m <= 0) continue;
    const key = r.pc || r.pid;
    if (!career.has(key)) career.set(key, []);
    career.get(key).push(r);
  }
  const out = [];
  for (const [key, list] of groups) {
    const last = list[list.length - 1];
    const apps = list.filter((r) => r.m > 0);
    const mins = apps.reduce((a, r) => a + (r.m || 0), 0);
    const row = {
      player: last.n,
      team: last.tm,
      pos: last.pos,
      pc: last.pc,
      pid: last.pid,
      season: last.s,
      competition: (state.competitions || []).join(", "),
      apps: apps.length,
      mins,
      gw_from: from,
      gw_to: to,
      Cost: prices[String(last.pc)] ?? null,
    };
    const life = career.get(key) || apps;
    row.mins_per_app = life.length ? life.reduce((a, r) => a + (r.m || 0), 0) / life.length : null;
    for (const f of SUM_FIELDS) {
      const vals = list.map((r) => r[f]).filter((v) => v != null);
      row[f] = vals.length ? vals.reduce((a, b) => a + Number(b), 0) : null;
    }
    row.Saves = row.Sv;
    const ptsByGw = new Map();
    const csByGw = new Map();
    const bonByGw = new Map();
    const bpsByGw = new Map();
    for (const r of list) {
      if (r.pts != null && !ptsByGw.has(r.gw)) ptsByGw.set(r.gw, r.pts);
      if (r.cs != null && !csByGw.has(r.gw)) csByGw.set(r.gw, r.cs);
      if (r.Bon != null && !bonByGw.has(r.gw)) bonByGw.set(r.gw, r.Bon);
      if (r.BPS != null && !bpsByGw.has(r.gw)) bpsByGw.set(r.gw, r.BPS);
    }
    row.Pts = [...ptsByGw.values()].reduce((a, b) => a + Number(b), 0);
    row.CS = [...csByGw.values()].reduce((a, b) => a + Number(b), 0);
    row.Bon = [...bonByGw.values()].reduce((a, b) => a + Number(b), 0);
    row.BPS = [...bpsByGw.values()].reduce((a, b) => a + Number(b), 0);
    out.push(row);
  }
  return out;
}

export function aggregateTeamRows(rows, state) {
  const filtered = (rows || []).filter((r) => {
    if (!r.finished) return false;
    if (!isPremierLeague(r)) return false;
    if (!inList(state.seasons, r.season)) return false;
    if (!inList(state.competitions, r.competition)) return false;
    const venue = r.is_home === true ? "H" : r.is_home === false ? "A" : null;
    if (venue && !inList(state.venues, venue)) return false;
    return true;
  });
  const sliced =
    state.gwFrom != null && state.gwTo != null
      ? gwRangeSlice(filtered, state.gwFrom, state.gwTo)
      : lastGwSlice(filtered, 5);
  const { rows: win, from, to } = sliced;
  const byTeam = new Map();
  for (const r of win) {
    const key = `${r.season}|${r.team_code}`;
    if (!byTeam.has(key)) byTeam.set(key, []);
    byTeam.get(key).push(r);
  }
  const out = [];
  for (const list of byTeam.values()) {
    const last = list[list.length - 1];
    const sum = (k) => list.reduce((a, r) => a + (Number(r[k]) || 0), 0);
    const mean = (k) => {
      const vals = list.map((r) => r[k]).filter((v) => v != null);
      return vals.length ? vals.reduce((a, b) => a + Number(b), 0) / vals.length : null;
    };
    out.push({
      season: last.season,
      competition: (state.competitions || []).join(", "),
      team: last.short || last.team,
      team_code: last.team_code,
      apps: list.length,
      mins_per_app: 90,
      Pts: sum("points"),
      G: sum("goals_for"),
      "G-A": sum("goals_against"),
      xG: sum("xg"),
      "xG-A": sum("xga"),
      Sh: sum("shots"),
      "Sh-A": sum("shots_conceded"),
      SoT: sum("shots_on_target"),
      "SoT-A": sum("sot_conceded"),
      SiB: sum("shots_inside_box"),
      "SiB-A": sum("shots_inside_box_against"),
      CC: sum("CC"),
      "CC-A": sum("CC_A"),
      BCC: sum("big_chances"),
      "BCC-A": sum("big_chances_conceded"),
      Poss: mean("possession"),
      CS: list.filter((r) => r.clean_sheet).length,
      // legacy aliases for home insight lists
      PtsT: sum("points"),
      GF: sum("goals_for"),
      GA: sum("goals_against"),
      xGf: sum("xg"),
      xGa: sum("xga"),
      ShT: sum("shots"),
      SoTT: sum("shots_on_target"),
      CST: list.filter((r) => r.clean_sheet).length,
      gw_from: from,
      gw_to: to,
    });
  }
  return out;
}

export function computeInsights(matches, state, { prices = {} } = {}) {
  const base = {
    ...state,
    positions: state.positions || ["Forward", "Midfielder"],
    currentOnly: state.currentOnly ?? true,
  };
  const scoped = filterMatches(matches, base);
  const n = Math.min(state.window || 5, 10);
  const nowWin = lastGwSlice(scoped, n);
  const priorWin = lastGwSlice(scoped, n * 2);
  const now = aggregatePlayers(matches, { ...base, gwFrom: nowWin.from, gwTo: nowWin.to }, { prices });
  const prior = aggregatePlayers(matches, { ...base, gwFrom: priorWin.from, gwTo: priorWin.to }, { prices });
  const priorMap = new Map(prior.map((r) => [r.pc || r.pid, r]));

  const top = [...now].filter((r) => r.xGI != null && (r.mins || 0) >= 60).sort((a, b) => b.xGI - a.xGI).slice(0, 8)
    .map((r) => ({ player: r.player, team: r.team, value: r.xGI, tone: "flat", meta: `${fmt(r.mins_per_app, "1dp")} min/app` }));

  const rising = [];
  for (const r of now) {
    const p = priorMap.get(r.pc || r.pid);
    if (!p || !r.mins || r.mins < 90 || !p.mins || p.mins <= r.mins) continue;
    const priorMins = p.mins - r.mins;
    const priorXgi = (p.xGI || 0) - (r.xGI || 0);
    if (priorMins < 90) continue;
    const cur90 = (r.xGI || 0) * 90 / r.mins;
    const prior90 = priorXgi * 90 / priorMins;
    const delta = cur90 - prior90;
    rising.push({
      player: r.player,
      team: r.team,
      value: delta,
      tone: delta >= 0 ? "good" : "bad",
      meta: `${cur90.toFixed(2)} vs ${prior90.toFixed(2)} /90`,
    });
  }
  rising.sort((a, b) => b.value - a.value);

  const finishing = now
    .filter((r) => r.G != null && r.xG != null && (r.mins || 0) >= 180)
    .map((r) => {
      const v = r.G - r.xG;
      return {
        player: r.player,
        team: r.team,
        value: v,
        tone: v > 0.15 ? "good" : v < -0.15 ? "bad" : "flat",
        meta: `${fmt(r.G, "int")} G / ${fmt(r.xG, "2dp")} xG`,
      };
    })
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

  const quiet = now
    .filter((r) => r.xGI != null && (r.mins || 0) >= 180 && r.xGI >= 1.2)
    .map((r) => {
      const ret = (r.G || 0) + (r.A || 0);
      return {
        player: r.player,
        team: r.team,
        value: r.xGI - ret,
        tone: "watch",
        meta: `${fmt(r.xGI, "2dp")} xGI · ${ret} G+A`,
      };
    })
    .filter((r) => r.value > 0.4)
    .sort((a, b) => b.value - a.value);

  return {
    top_xgi: top.slice(0, 8),
    rising: rising.slice(0, 8),
    finishing: finishing.slice(0, 8),
    quiet: quiet.slice(0, 8),
  };
}

function matchKey(row) {
  if (row.mid || row.match_id) return String(row.mid || row.match_id);
  const a = row.team_code || row.tc;
  const b = row.opponent_code;
  return `${row.season || row.s}|${row.gw}|${[a, b].filter(Boolean).sort().join("-")}`;
}

export function computeMatchInsights(playerMatches, teamRows, state) {
  const teams = (teamRows || []).filter((r) => {
    if (!r.finished) return false;
    if (!isPremierLeague(r)) return false;
    if (!inList(state.seasons, r.season)) return false;
    if (!inList(state.competitions, r.competition)) return false;
    if (state.gws?.length && !state.gws.includes(r.gw)) return false;
    return true;
  });
  const byId = new Map();
  for (const r of teams) {
    const id = matchKey(r);
    if (!byId.has(id)) byId.set(id, { id, gw: r.gw, season: r.season, sides: [] });
    byId.get(id).sides.push(r);
  }
  const players = (playerMatches || []).filter((r) => {
    if (!isPremierLeague(r)) return false;
    if (!inList(state.seasons, r.s)) return false;
    if (!inList(state.competitions, r.c)) return false;
    if (state.gws?.length && !state.gws.includes(r.gw)) return false;
    return true;
  });
  const playersByMatch = new Map();
  for (const r of players) {
    const id = matchKey(r);
    if (!playersByMatch.has(id)) playersByMatch.set(id, []);
    playersByMatch.get(id).push(r);
  }

  const bundles = [];
  for (const pack of byId.values()) {
    if (state.matches?.length && !state.matches.includes(pack.id)) continue;
    const home = pack.sides.find((s) => s.is_home) || pack.sides[0];
    const away = pack.sides.find((s) => !s.is_home) || pack.sides[1];
    if (!home || !away) continue;
    const plist = playersByMatch.get(pack.id) || [];
    const homeName = home.short || home.team;
    const awayName = away.short || away.team;
    const xgH = Number(home.xg) || 0;
    const xgA = Number(away.xg) || 0;
    const gfH = Number(home.goals_for) || 0;
    const gfA = Number(away.goals_for) || 0;
    const overH = gfH - xgH;
    const overA = gfA - xgA;
    const standout = [...plist].filter((p) => p.m > 0).sort((a, b) => (b.xGI || 0) - (a.xGI || 0))[0];
    const finisher = [...plist]
      .filter((p) => p.xG != null)
      .map((p) => ({ ...p, over: (p.G || 0) - p.xG }))
      .sort((a, b) => Math.abs(b.over) - Math.abs(a.over))[0];
    const misser = [...plist].filter((p) => p.BCM).sort((a, b) => (b.BCM || 0) - (a.BCM || 0))[0];
    const creator = [...plist].filter((p) => p.xA != null).sort((a, b) => (b.xA || 0) - (a.xA || 0))[0];
    const keeper = [...plist].filter((p) => p.pos === "Goalkeeper" && p.xGP != null).sort((a, b) => (b.xGP || 0) - (a.xGP || 0))[0];
    const chips = [
      {
        label: "Result vs xG",
        text: `${homeName} ${overH >= 0 ? "+" : ""}${overH.toFixed(2)} · ${awayName} ${overA >= 0 ? "+" : ""}${overA.toFixed(2)}`,
        tone: Math.abs(overH) > Math.abs(overA) ? (overH > 0.15 ? "good" : overH < -0.15 ? "bad" : "flat") : (overA > 0.15 ? "good" : overA < -0.15 ? "bad" : "flat"),
      },
    ];
    if (standout) chips.push({ label: "Highest xGI", text: `${standout.n} ${fmt(standout.xGI, "2dp")}`, tone: "flat" });
    if (finisher) chips.push({ label: "Finishing", text: `${finisher.n} ${finisher.over >= 0 ? "+" : ""}${finisher.over.toFixed(2)} G−xG`, tone: finisher.over > 0.2 ? "good" : finisher.over < -0.2 ? "bad" : "flat" });
    if (misser && misser.BCM > 0) chips.push({ label: "Big chances missed", text: `${misser.n} ${fmt(misser.BCM, "int")}`, tone: "watch" });
    if (creator && creator.xA > 0) chips.push({ label: "xA", text: `${creator.n} ${fmt(creator.xA, "2dp")}`, tone: "flat" });
    if (keeper) chips.push({ label: "xG prevented", text: `${keeper.n} ${fmt(keeper.xGP, "2dp")}`, tone: keeper.xGP > 0.2 ? "good" : keeper.xGP < -0.2 ? "bad" : "flat" });
    bundles.push({
      id: pack.id,
      gw: pack.gw,
      title: `${homeName} ${gfH}–${gfA} ${awayName}`,
      subtitle: `GW ${pack.gw} · xG ${xgH.toFixed(2)}–${xgA.toFixed(2)}`,
      chips,
    });
  }
  bundles.sort((a, b) => (b.gw - a.gw) || a.title.localeCompare(b.title));
  return bundles;
}

export function matchFilterOptions(teamRows, state) {
  const teams = (teamRows || []).filter(
    (r) => r.finished && isPremierLeague(r) && inList(state.seasons, r.season) && inList(state.competitions, r.competition)
  );
  const gws = [...new Set(teams.map((r) => r.gw).filter((g) => g > 0))].sort((a, b) => a - b);
  const scoped = state.gws?.length ? teams.filter((r) => state.gws.includes(r.gw)) : teams;
  const seen = new Map();
  for (const r of scoped) {
    const id = matchKey(r);
    if (seen.has(id)) continue;
    const home = scoped.find((s) => matchKey(s) === id && s.is_home) || r;
    const away = scoped.find((s) => matchKey(s) === id && !s.is_home);
    seen.set(id, {
      value: id,
      label: `GW${r.gw} ${home.short || home.team}${away ? ` vs ${away.short || away.team}` : ""}`,
    });
  }
  return { gws, matches: [...seen.values()] };
}

export function computeTeamInsights(teamRows, state) {
  const rows = aggregateTeamRows(teamRows, {
    ...state,
    gwFrom: state.gwFrom,
    gwTo: state.gwTo,
  });
  const attack = [...rows].filter((r) => r.xGf != null).sort((a, b) => b.xGf - a.xGf).slice(0, 8)
    .map((r) => ({ team: r.team, value: r.xGf, tone: "flat", meta: `${fmt(r.GF, "1dp")} GF` }));
  const defend = [...rows].filter((r) => r.xGa != null).sort((a, b) => a.xGa - b.xGa).slice(0, 8)
    .map((r) => ({ team: r.team, value: r.xGa, tone: "good", meta: `${fmt(r.GA, "1dp")} GA · ${r.CST} CS` }));
  const over = [...rows].filter((r) => r.GF != null && r.xGf != null)
    .map((r) => {
      const v = r.GF - r.xGf;
      return { team: r.team, value: v, tone: v > 0.2 ? "good" : v < -0.2 ? "bad" : "flat", meta: `${fmt(r.GF, "1dp")} / ${fmt(r.xGf, "2dp")} xG` };
    })
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 8);
  const leak = [...rows].filter((r) => r.GA != null && r.xGa != null)
    .map((r) => {
      const v = r.GA - r.xGa;
      return { team: r.team, value: v, tone: v > 0.2 ? "bad" : v < -0.2 ? "good" : "flat", meta: `${fmt(r.GA, "1dp")} GA / ${fmt(r.xGa, "2dp")} xGA` };
    })
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 8);
  return { attack, defend, over, leak };
}

export function renderMatchBoard(el, bundles, { headline } = {}) {
  const host = typeof el === "string" ? document.getElementById(el) : el;
  if (!host) return;
  host.innerHTML = "";
  if (headline) {
    const h = document.createElement("p");
    h.className = "lede tight";
    h.textContent = headline;
    host.appendChild(h);
  }
  if (!bundles?.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = "No finished Premier League matches in this filter.";
    host.appendChild(p);
    return;
  }
  const grid = document.createElement("div");
  grid.className = "match-grid";
  grid.dataset.name = "insights.matches.grid";
  bundles.forEach((b) => {
    const card = document.createElement("article");
    card.className = "match-card";
    card.innerHTML = `<header><strong>${b.title}</strong><span>${b.subtitle}</span></header>
      <div class="match-chips">${b.chips
        .map((c) => `<div class="insight-chip tone-${c.tone}"><span>${c.label}</span><b>${c.text}</b></div>`)
        .join("")}</div>`;
    grid.appendChild(card);
  });
  host.appendChild(grid);
  decorateNames(host);
}

function asArray(value, fallback) {
  if (Array.isArray(value) && value.length) return value;
  if (value && value !== "all") return [value];
  return fallback;
}

export function makeMultiSelect({ name, label, tip, options, selected, onChange, searchable = false }) {
  const box = document.createElement("div");
  box.className = "ctrl ms-ctrl";
  box.dataset.name = name;
  box.dataset.tip = tip;
  box.appendChild(nameDot(name));
  const copy = document.createElement("div");
  copy.className = "ctrl-copy";
  const title = document.createElement("span");
  title.textContent = label;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ms-btn";
  const panel = document.createElement("div");
  panel.className = "ms-panel";
  panel.hidden = true;
  copy.append(title, btn, panel);
  box.appendChild(copy);

  let opts = options || [];
  let sel = new Set((selected || []).map(String));
  let query = "";

  function summary() {
    if (!sel.size || sel.size === opts.length) return "All";
    if (sel.size === 1) {
      const one = opts.find((o) => String(o.value) === [...sel][0]);
      return one?.label || "1 selected";
    }
    return `${sel.size} selected`;
  }

  function emit() {
    onChange([...sel]);
  }

  function paint() {
    btn.textContent = summary();
    panel.replaceChildren();
    if (searchable) {
      const q = document.createElement("input");
      q.type = "search";
      q.placeholder = "Find…";
      q.value = query;
      q.addEventListener("input", () => {
        query = q.value;
        paint();
        panel.querySelector("input[type=search]")?.focus();
      });
      panel.appendChild(q);
    }
    const actions = document.createElement("div");
    actions.className = "ms-actions";
    const all = document.createElement("button");
    all.type = "button";
    all.textContent = "All";
    all.addEventListener("click", () => {
      sel = new Set(opts.map((o) => String(o.value)));
      paint();
      emit();
    });
    const none = document.createElement("button");
    none.type = "button";
    none.textContent = "None";
    none.addEventListener("click", () => {
      sel = new Set();
      paint();
      emit();
    });
    actions.append(all, none);
    panel.appendChild(actions);
    const qlow = query.toLowerCase();
    opts
      .filter((o) => !qlow || String(o.label).toLowerCase().includes(qlow))
      .forEach((o) => {
        const row = document.createElement("label");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = sel.has(String(o.value));
        cb.addEventListener("change", () => {
          if (cb.checked) sel.add(String(o.value));
          else sel.delete(String(o.value));
          btn.textContent = summary();
          emit();
        });
        row.append(cb, document.createTextNode(` ${o.label}`));
        panel.appendChild(row);
      });
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    panel.hidden = !panel.hidden;
  });
  document.addEventListener("click", (e) => {
    if (!box.contains(e.target)) panel.hidden = true;
  });

  paint();
  return {
    el: box,
    setOptions(next, nextSel) {
      opts = next || [];
      if (nextSel) sel = new Set(nextSel.map(String));
      sel = new Set([...sel].filter((v) => opts.some((o) => String(o.value) === v)));
      paint();
    },
  };
}

export function makeTable(cfg) {
  const host = document.getElementById(cfg.el);
  if (!host) return;
  const view = cfg.view;
  const persisted = loadState(view);
  const seasons = cfg.seasons || [];
  const state = {
    sort: persisted.sort || cfg.defaultSort,
    dir: persisted.dir || cfg.defaultDir || "desc",
    minMins: persisted.minMins ?? cfg.minMinsDefault ?? 60,
    search: persisted.search || "",
    per90: persisted.per90 ?? false,
    seasons: asArray(persisted.seasons || persisted.season, [cfg.season].filter(Boolean)),
    competitions: [PL],
    venues: asArray(persisted.venues || (persisted.venue && persisted.venue !== "all" ? persisted.venue : null), ["H", "A"]),
    posFilter: asArray(persisted.posFilter || persisted.position, cfg.positions || []),
    players: persisted.players || [],
    gwFrom: persisted.gwFrom ?? null,
    gwTo: persisted.gwTo ?? null,
    costMin: persisted.costMin,
    costMax: persisted.costMax,
    currentOnly: true,
    groups: (persisted.groups || []).filter((g) => !(cfg.hiddenMetricGroups || []).includes(g)),
    positions: cfg.positions,
    roster: cfg.roster,
  };

  host.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  wrap.dataset.name = `${view}.table`;
  const controls = document.createElement("div");
  controls.className = "controls";
  controls.dataset.name = `${view}.controls`;

  const gwCtrl = gwRangeControl(state, `${view}.filter.range`, render);
  const seasonMs = makeMultiSelect({
    name: `${view}.filter.season`,
    label: "Season",
    tip: "Season year. Multi-select.",
    options: seasons.map((s) => ({ value: s, label: s })),
    selected: state.seasons,
    onChange: (v) => {
      state.seasons = v;
      render();
    },
  });
  const venueMs = makeMultiSelect({
    name: `${view}.filter.venue`,
    label: "Venue",
    tip: "Home / away. Multi-select.",
    options: [
      { value: "H", label: "Home" },
      { value: "A", label: "Away" },
    ],
    selected: state.venues,
    onChange: (v) => {
      state.venues = v;
      render();
    },
  });
  let posMs = null;
  if (cfg.positionFilter) {
    posMs = makeMultiSelect({
      name: `${view}.filter.position`,
      label: "Position",
      tip: "FPL position on attackers.",
      options: (cfg.positions || []).map((p) => ({ value: p, label: p })),
      selected: state.posFilter,
      onChange: (v) => {
        state.posFilter = v;
        render();
      },
    });
  }
  let playerMs = null;
  if (!cfg.hidePlayers) {
    playerMs = makeMultiSelect({
      name: `${view}.filter.players`,
      label: "Players",
      tip: "Select one or more players.",
      options: [],
      selected: state.players,
      searchable: true,
      onChange: (v) => {
        state.players = v;
        render();
      },
    });
  }

  const filterRow = document.createElement("div");
  filterRow.className = "controls-row";
  const sliderRow = document.createElement("div");
  sliderRow.className = "controls-row";
  filterRow.append(seasonMs.el, venueMs.el);
  if (posMs) filterRow.appendChild(posMs.el);
  if (playerMs) filterRow.appendChild(playerMs.el);
  if (!cfg.hideSearch) filterRow.appendChild(searchControl(state, `${view}.filter.search`, render));
  if (!cfg.hidePer90 && ((cfg.per90Keys && cfg.per90Keys.length) || (cfg.always90Keys && cfg.always90Keys.length))) {
    filterRow.appendChild(per90Control(state, `${view}.filter.per90`, render));
  }
  if (!cfg.hideDetail && cfg.metricGroups) filterRow.appendChild(metricGroupControl(state, cfg, `${view}.filter.detail`, render));
  sliderRow.appendChild(gwCtrl);
  if (!cfg.hideMins) sliderRow.appendChild(minsControl(state, `${view}.filter.mins`, render));
  if (!cfg.hideCost && !cfg.hidePlayers) {
    sliderRow.appendChild(costControl(state, `${view}.filter.cost`, render, cfg.prices || {}));
  }
  controls.append(filterRow, sliderRow);

  const count = document.createElement("p");
  count.className = "showing";
  count.dataset.name = `${view}.showing`;
  const scroller = document.createElement("div");
  scroller.className = "table-scroll";
  scroller.dataset.name = `${view}.grid`;
  const table = document.createElement("table");
  table.className = "data-table";
  if (cfg.columnSections?.length) table.classList.add("data-table--sections");
  scroller.appendChild(table);
  wrap.append(controls, count, scroller);
  host.appendChild(wrap);
  decorateNames(host);

  function columns() {
    const cols = [...(cfg.columns || [])];
    if (!cfg.metricGroups) return cols.filter((c) => view === "teams" || !METRICS[c]?.hidden);
    for (const key of state.groups || []) {
      if ((cfg.hiddenMetricGroups || []).includes(key)) continue;
      const extra = cfg.metricGroups[key];
      if (extra) {
        cols.push(
          ...extra.filter((c) => !cols.includes(c) && (view === "teams" || !METRICS[c]?.hidden))
        );
      }
    }
    return cols;
  }

  function sectionClassFor(key) {
    const sections = cfg.columnSections || [];
    for (const sec of sections) {
      if ((sec.keys || []).includes(key)) return sec.className || "";
    }
    return "";
  }

  function render() {
    saveState(view, state);
    const source = typeof cfg.rows === "function" ? cfg.rows(state) : cfg.rows || [];
    if (playerMs) {
      const opts = [...source]
        .map((r) => ({ value: String(r.pc ?? r.pid), label: `${r.player} (${r.team || ""})` }))
        .sort((a, b) => a.label.localeCompare(b.label));
      const seen = new Set();
      const unique = opts.filter((o) => (seen.has(o.value) ? false : (seen.add(o.value), true)));
      playerMs.setOptions(unique, state.players);
    }
    let rows = source.filter((r) => (r.mins_per_app || 0) >= Number(state.minMins || 0));
    if (!cfg.hideCost && !cfg.hidePlayers) {
      rows = rows.filter((r) => r.Cost == null || (r.Cost >= state.costMin && r.Cost <= state.costMax));
    }
    if (state.players?.length) {
      rows = rows.filter((r) => state.players.includes(String(r.pc ?? r.pid)));
    }
    if (state.search) {
      const q = state.search.toLowerCase();
      rows = rows.filter((r) => `${r.player || ""} ${r.team || ""}`.toLowerCase().includes(q));
    }
    const cols = columns();
    if (!cols.includes(state.sort)) state.sort = cfg.defaultSort;
    const stickyKey = stickyColumnKey(cols);
    const sorted = [...rows].sort((a, b) => cmp(cellValue(a, state.sort, state, cfg), cellValue(b, state.sort, state, cfg), state.dir));
    const thead = document.createElement("thead");
    if (cfg.columnSections?.length) {
      const band = document.createElement("tr");
      band.className = "section-band";
      for (const sec of cfg.columnSections) {
        const keys = (sec.keys || []).filter((k) => cols.includes(k));
        if (!keys.length) continue;
        const th = document.createElement("th");
        th.colSpan = keys.length;
        th.className = `section-band-cell ${sec.className || ""}`.trim();
        th.textContent = sec.label || "";
        band.appendChild(th);
      }
      thead.appendChild(band);
    }
    const hr = document.createElement("tr");
    cols.forEach((key) => {
      const m = METRICS[key] || { label: key, tip: key, fmt: "text" };
      const th = document.createElement("th");
      th.dataset.key = key;
      th.dataset.name = `${view}.col.${key}`;
      th.dataset.tip = formatMetricTip(key, view);
      const secClass = sectionClassFor(key);
      const sticky = key === stickyKey ? "sticky" : "";
      th.className = [state.sort === key ? `sorted ${state.dir}` : "", secClass, sticky].filter(Boolean).join(" ");
      th.append(nameDot(`${view}.col.${key}`), document.createTextNode(headerLabel(m, key, cfg, state)));
      th.addEventListener("click", (e) => {
        if (e.target.closest(".name-dot")) return;
        if (state.sort === key) state.dir = state.dir === "desc" ? "asc" : "desc";
        else {
          state.sort = key;
          state.dir = "desc";
        }
        render();
      });
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.replaceChildren(thead);
    const tb = document.createElement("tbody");
    tb.innerHTML =
      sorted
        .map((r) => {
          const id = String(r.pc ?? r.pid ?? "");
          return `<tr data-pc="${id}">${cols
            .map((key) => {
              const m = METRICS[key] || { fmt: "text" };
              const secClass = sectionClassFor(key);
              const sticky = key === stickyKey ? "sticky" : "";
              if (key === "player" && cfg.onPlayerClick) {
                const name = fmt(cellValue(r, key, state, cfg), m.fmt);
                return `<td class="${[sticky, secClass].filter(Boolean).join(" ")}"><button type="button" class="player-link" data-player-open="${id}">${escapeCell(name)}</button></td>`;
              }
              if (key === "team" && cfg.onTeamClick) {
                const name = fmt(cellValue(r, key, state, cfg), m.fmt);
                const tc = String(r.team_code ?? "");
                return `<td class="${[sticky, secClass].filter(Boolean).join(" ")}"><button type="button" class="player-link" data-team-open="${tc}">${escapeCell(name)}</button></td>`;
              }
              const raw = cellValue(r, key, state, cfg);
              const shown = key === "pos" ? shortPos(raw) : fmt(raw, m.fmt);
              return `<td class="${[sticky, secClass].filter(Boolean).join(" ")}">${escapeCell(shown)}</td>`;
            })
            .join("")}</tr>`;
        })
        .join("") || `<tr><td colspan="${cols.length}">No rows match these filters.</td></tr>`;
    table.appendChild(tb);
    if (cfg.onPlayerClick) {
      tb.querySelectorAll("[data-player-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const row = sorted.find((r) => String(r.pc ?? r.pid) === btn.dataset.playerOpen);
          if (row) cfg.onPlayerClick(row, { state, columns: cols, cfg, matches: cfg.matches });
        });
      });
    }
    if (cfg.onTeamClick) {
      tb.querySelectorAll("[data-team-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const row = sorted.find((r) => String(r.team_code ?? "") === btn.dataset.teamOpen);
          if (row) cfg.onTeamClick(row, { state, columns: cols, cfg, matches: cfg.matches || cfg.teamMatches });
        });
      });
    }
    const from = sorted[0]?.gw_from ?? state.gwFrom;
    const to = sorted[0]?.gw_to ?? state.gwTo;
    if (from && to) {
      state.gwFrom = from;
      state.gwTo = to;
    }
    const range = from && to ? `GW ${from}–${to}` : "";
    count.textContent = `Showing ${sorted.length}${range ? ` · ${range}` : ""}`;
    const rangeLabel = host.querySelector("[data-range-label]");
    if (rangeLabel && from && to) rangeLabel.textContent = `GW ${from}–${to}`;
    const fromEl = host.querySelector("[data-from]");
    const toEl = host.querySelector("[data-to]");
    if (fromEl && toEl && from && to) {
      fromEl.value = from;
      toEl.value = to;
    }
  }

  render();
}

function headerLabel(m, key, cfg, state) {
  const always = (cfg.always90Keys || []).includes(key);
  const per90 = state.per90 && (cfg.per90Keys || []).includes(key);
  if (always || per90) return `${m.label.replace(/\/90$/, "")}/90`;
  return m.label;
}

function cellValue(row, key, state, cfg) {
  if (key === "team") return row.team;
  if (key === "Saves") return rate(row.Saves ?? row.Sv, row.mins, (cfg.per90Keys || []).includes("Saves") && state.per90);
  const always = (cfg.always90Keys || []).includes(key);
  const per90 = state.per90 && (cfg.per90Keys || []).includes(key);
  const denominator = UNDERSTAT_RATE_FIELDS.has(key) ? row.USMin : row.mins;
  return rate(row[key], denominator, always || per90);
}

function escapeCell(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function rate(raw, mins, as90) {
  if (raw == null) return null;
  if (as90 && mins) return (Number(raw) * 90) / mins;
  return raw;
}

function cmp(a, b, dir) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "string" || typeof b === "string") {
    return String(a).localeCompare(String(b), undefined, { numeric: true }) * (dir === "asc" ? 1 : -1);
  }
  return (a - b) * (dir === "asc" ? 1 : -1);
}

function gwRangeControl(state, name, render) {
  const fromVal = state.gwFrom ?? 1;
  const toVal = state.gwTo ?? 38;
  const box = labeledCtrl(
    name,
    "Exact gameweek range inside the selected season. Drag either end.",
    `<span class="ctrl-copy"><span data-range-label>GW ${fromVal}–${toVal}</span>
    <div class="range-2" data-gw-range></div></span>`
  );
  const label = box.querySelector("[data-range-label]");
  const mount = window.mountDualRange;
  if (mount) {
    mount(box.querySelector("[data-gw-range]"), {
      min: 1,
      max: 38,
      step: 1,
      from: fromVal,
      to: toVal,
      onInput: (a, b) => {
        state.gwFrom = a;
        state.gwTo = b;
        label.textContent = `GW ${a}–${b}`;
        render();
      },
    });
  }
  return box;
}

function minsControl(state, name, render) {
  const box = labeledCtrl(
    name,
    "Minimum average minutes per appearance (season / competition / venue).",
    `<span class="ctrl-copy"><span>Min/app ≥ ${state.minMins}</span>
    <input type="range" min="0" max="${MIN_MINS_OPTIONS.length - 1}" value="${Math.max(0, MIN_MINS_OPTIONS.indexOf(Number(state.minMins)))}" /></span>`
  );
  const input = box.querySelector("input");
  const label = box.querySelector(".ctrl-copy span");
  input.addEventListener("input", () => {
    state.minMins = MIN_MINS_OPTIONS[Number(input.value)] ?? 0;
    label.textContent = `Min/app ≥ ${state.minMins}`;
    render();
  });
  return box;
}

function costControl(state, name, render, prices = {}) {
  const bounds = (window.priceBounds || (() => ({ min: 4, max: 16 })))(prices);
  let lo = bounds.min;
  let hi = bounds.max;
  // Migrate legacy hard-cap of £15.0m so premium players stay visible.
  let costMin = state.costMin != null ? Number(state.costMin) : lo;
  let costMax = state.costMax != null ? Number(state.costMax) : hi;
  if (state.costMax != null && Number(state.costMax) === 15 && hi > 15) costMax = hi;
  costMin = Math.min(hi, Math.max(lo, costMin));
  costMax = Math.min(hi, Math.max(lo, costMax));
  if (costMin > costMax) [costMin, costMax] = [lo, hi];
  state.costMin = costMin;
  state.costMax = costMax;

  const box = labeledCtrl(
    name,
    "Current-season FPL price in £m. Ends follow the live price ladder; drag either thumb.",
    `<span class="ctrl-copy"><span data-cost-label>£${costMin.toFixed(1)}–${costMax.toFixed(1)}m</span>
    <div class="range-2" data-cost-range></div></span>`
  );
  const label = box.querySelector("[data-cost-label]");
  const mount = window.mountDualRange;
  if (mount) {
    mount(box.querySelector("[data-cost-range]"), {
      min: lo,
      max: hi,
      step: 0.5,
      from: costMin,
      to: costMax,
      onInput: (a, b) => {
        state.costMin = a;
        state.costMax = b;
        label.textContent = `£${a.toFixed(1)}–${b.toFixed(1)}m`;
        render();
      },
    });
  }
  return box;
}

function searchControl(state, name, render) {
  const box = labeledCtrl(
    name,
    "Search player or team.",
    `<span class="ctrl-copy"><span>Search</span><input type="search" placeholder="Name or team" value="${escapeAttr(state.search)}" /></span>`
  );
  box.querySelector("input").addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });
  return box;
}

function per90Control(state, name, render) {
  const box = labeledCtrl(
    name,
    "Rate counting stats per 90 minutes in the window. Defender Tkl/CBI/DefCon stay per 90.",
    `<span class="ctrl-copy check"><input type="checkbox" ${state.per90 ? "checked" : ""} /><span>Per 90</span></span>`
  );
  box.querySelector("input").addEventListener("change", (e) => {
    state.per90 = e.target.checked;
    render();
  });
  return box;
}

function metricGroupControl(state, cfg, name, render) {
  const hidden = new Set(cfg.hiddenMetricGroups || []);
  const groups = Object.keys(cfg.metricGroups || {}).filter((key) => !hidden.has(key));
  const box = document.createElement("div");
  box.className = "ctrl metric-groups";
  box.dataset.name = name;
  box.dataset.tip = "Add or remove metric groups from the table.";
  box.appendChild(nameDot(name));
  const copy = document.createElement("div");
  copy.className = "ctrl-copy";
  const chips = document.createElement("div");
  chips.className = "group-chips";
  groups.forEach((key) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `group-chip${(state.groups || []).includes(key) ? " on" : ""}`;
    chip.textContent = METRIC_GROUP_LABELS[key] || key;
    chip.addEventListener("click", () => {
      const set = new Set(state.groups || []);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      state.groups = [...set];
      chip.classList.toggle("on", set.has(key));
      render();
    });
    chips.appendChild(chip);
  });
  copy.appendChild(chips);
  box.appendChild(copy);
  return box;
}

function escapeAttr(s) {
  return String(s || "").replace(/"/g, "&quot;");
}

export function renderCards(el, items) {
  const host = typeof el === "string" ? document.getElementById(el) : el;
  if (!host) return;
  host.innerHTML = "";
  host.classList.add("card-grid");
  items.forEach((it) => {
    const a = document.createElement(it.href ? "a" : "article");
    a.className = "stat-card";
    a.dataset.name = it.name;
    if (it.href) a.href = it.href;
    a.innerHTML = `<span class="stat-kicker">${it.kicker || ""}</span>
      <strong class="stat-title">${it.title || ""}</strong>
      <span class="stat-value">${it.value ?? ""}</span>
      <span class="stat-meta">${it.meta || ""}</span>`;
    host.appendChild(a);
  });
  decorateNames(host);
}

