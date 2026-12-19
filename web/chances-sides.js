/* Chances created sides — Attack Sides / Shot Directions / Shot Zones (WhoScored). */
(() => {
  const DATA_URL = "./data/ss_chances_sides.json?v=5";
  const VIEWS = [
    { id: "attack", label: "Attack Sides" },
    { id: "directions", label: "Shot Directions" },
    { id: "zones", label: "Shot Zones" },
  ];
  const SIDES = ["Left", "Center", "Right"];
  const ZONE_META = [
    { id: "six_yard", label: "6-yard" },
    { id: "penalty_area", label: "Penalty area" },
    { id: "outside_box", label: "Outside" },
  ];
  const COLOR_FOR = "#6eb6ff";
  const COLOR_AGAINST = "#ff6b6b";

  const state = {
    data: null,
    season: null,
    view: "attack",
    gwFrom: 1,
    gwTo: 38,
    teamA: null,
    teamB: null,
    home: true,
    away: true,
    sortKey: "team",
    sortDir: "asc",
    sortMode: "value",
  };
  const els = {};
  let started = false;
  let resizeTimer = null;

  function $(id) {
    return document.getElementById(id);
  }

  async function init() {
    bindEls();
    if (!els.root) return;
    if (started) {
      render();
      return;
    }
    started = true;
    bindEvents();
    try {
      const res = await fetch(DATA_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
      populateSeasons();
      populateTeams();
      syncGwBounds(true);
      render();
    } catch (err) {
      if (els.status) els.status.textContent = `Failed to load chances sides: ${err.message}`;
    }
  }

  function bindEls() {
    els.root = $("ccs-root");
    els.season = $("ccs-season");
    els.views = $("ccs-views");
    els.gwRange = $("ccs-gw-range");
    els.gwLabel = $("ccs-gw-label");
    els.home = $("ccs-home");
    els.away = $("ccs-away");
    els.teamA = $("ccs-team-a");
    els.teamB = $("ccs-team-b");
    els.sortMode = $("ccs-sort-mode");
    els.status = $("ccs-status");
    els.note = $("ccs-note");
    els.table = $("ccs-table");
    els.board = $("ccs-board");
    els.export = $("ccs-export");
    els.gwControl = null;
  }

  function bindEvents() {
    els.season?.addEventListener("change", () => {
      state.season = els.season.value;
      syncGwBounds(true);
      populateTeams(true);
      render();
    });
    els.home?.addEventListener("change", () => {
      state.home = Boolean(els.home.checked);
      if (!state.home && !state.away) {
        state.away = true;
        if (els.away) els.away.checked = true;
      }
      render();
    });
    els.away?.addEventListener("change", () => {
      state.away = Boolean(els.away.checked);
      if (!state.home && !state.away) {
        state.home = true;
        if (els.home) els.home.checked = true;
      }
      render();
    });
    els.teamA?.addEventListener("change", () => {
      state.teamA = els.teamA.value ? Number(els.teamA.value) : null;
      renderPitchesOnly();
    });
    els.teamB?.addEventListener("change", () => {
      state.teamB = els.teamB.value ? Number(els.teamB.value) : null;
      renderPitchesOnly();
    });
    els.sortMode?.addEventListener("change", () => {
      state.sortMode = els.sortMode.value === "pct" ? "pct" : "value";
      render();
    });
    if (els.views && !els.views.dataset.bound) {
      els.views.dataset.bound = "1";
      els.views.innerHTML = VIEWS.map(
        (v) =>
          `<button type="button" class="group-chip${v.id === state.view ? " on" : ""}" data-view="${v.id}">${v.label}</button>`
      ).join("");
      els.views.querySelectorAll("[data-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.view = btn.dataset.view;
          els.views.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === state.view));
          render();
        });
      });
    }
    if (els.gwRange && window.mountDualRange && !els.gwControl) {
      els.gwControl = window.mountDualRange(els.gwRange, {
        min: 1,
        max: 38,
        step: 1,
        from: state.gwFrom,
        to: state.gwTo,
        onInput: (from, to) => {
          state.gwFrom = from;
          state.gwTo = to;
          if (els.gwLabel) els.gwLabel.textContent = `GW ${from}–${to}`;
          render();
        },
      });
    }
    if (els.export && window.ChartExport && !els.export.dataset.bound) {
      els.export.dataset.bound = "1";
      els.export.addEventListener("click", async () => {
        const btn = els.export;
        const prev = btn.textContent;
        btn.disabled = true;
        btn.textContent = "Saving…";
        try {
          const host = document.createElement("div");
          host.style.cssText = "background:#0c141c;padding:12px;width:1100px;";
          if (els.table) host.appendChild(els.table.cloneNode(true));
          if (els.board) host.appendChild(els.board.cloneNode(true));
          document.body.appendChild(host);
          const view = VIEWS.find((v) => v.id === state.view)?.label || state.view;
          await window.ChartExport.downloadChart(host, "fpl-pulse-talk-chances-sides", {
            title: `Chances created sides — ${view}`,
            metrics: venueLabel(),
            meta: `${state.season} · GW ${state.gwFrom}–${state.gwTo}`,
          });
          host.remove();
          btn.textContent = "Saved";
        } catch (err) {
          console.error(err);
          btn.textContent = "Failed";
        } finally {
          setTimeout(() => {
            btn.textContent = prev;
            btn.disabled = false;
          }, 900);
        }
      });
    }
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!$("page-insights-chances-sides")?.hidden) renderPitchesOnly();
      }, 120);
    });
  }

  function populateSeasons() {
    const seasons = Object.keys(state.data?.gw_meta || {}).sort();
    const fromMatches = [...new Set((state.data?.matches || []).map((r) => r.s).filter(Boolean))].sort();
    const list = seasons.length ? seasons : fromMatches;
    state.season = list.at(-1) || null;
    if (!els.season) return;
    els.season.replaceChildren(
      ...list.map((season) => {
        const option = document.createElement("option");
        option.value = season;
        option.textContent = season;
        option.selected = season === state.season;
        return option;
      })
    );
  }

  function syncGwBounds(reset) {
    const meta = state.data?.gw_meta?.[state.season];
    const min = meta?.min ?? 1;
    const max = meta?.max ?? 38;
    if (reset) {
      state.gwFrom = min;
      state.gwTo = max;
    } else {
      state.gwFrom = Math.max(min, Math.min(max, state.gwFrom));
      state.gwTo = Math.max(min, Math.min(max, state.gwTo));
      if (state.gwFrom > state.gwTo) [state.gwFrom, state.gwTo] = [min, max];
    }
    els.gwControl?.setBounds(min, max);
    els.gwControl?.set(state.gwFrom, state.gwTo);
    if (els.gwLabel) els.gwLabel.textContent = `GW ${state.gwFrom}–${state.gwTo}`;
  }

  function populateTeams(resetPairs = false) {
    const codes = new Set();
    for (const m of state.data?.matches || []) {
      if (m.s !== state.season) continue;
      codes.add(Number(m.htc));
      codes.add(Number(m.atc));
    }
    const teams = (state.data?.teams || [])
      .filter((t) => codes.has(Number(t.tc)))
      .sort((a, b) => String(a.short || "").localeCompare(String(b.short || "")));
    if (!teams.length) return;
    if (resetPairs || state.teamA == null || !codes.has(state.teamA)) state.teamA = Number(teams[0].tc);
    if (resetPairs || state.teamB == null || !codes.has(state.teamB) || state.teamB === state.teamA) {
      state.teamB = Number((teams.find((t) => Number(t.tc) !== state.teamA) || teams[0]).tc);
    }
    const fill = (el, selected) => {
      if (!el) return;
      el.replaceChildren(
        ...teams.map((t) => {
          const option = document.createElement("option");
          option.value = String(t.tc);
          option.textContent = t.short || t.team || String(t.tc);
          option.selected = Number(t.tc) === selected;
          return option;
        })
      );
    };
    fill(els.teamA, state.teamA);
    fill(els.teamB, state.teamB);
  }

  function teamLabel(code) {
    const t = (state.data?.teams || []).find((x) => Number(x.tc) === Number(code));
    return t?.short || t?.team || "—";
  }

  function venueLabel() {
    if (state.home && state.away) return "Home + Away";
    if (state.home) return "Home only";
    return "Away only";
  }

  function inWindow(match) {
    if (match.s !== state.season) return false;
    if (match.gw != null && (match.gw < state.gwFrom || match.gw > state.gwTo)) return false;
    return true;
  }

  function emptyBuckets(keys) {
    return Object.fromEntries(keys.map((k) => [k, 0]));
  }

  function shares(counts, keys) {
    const total = keys.reduce((a, k) => a + (counts[k] || 0), 0);
    const pct = {};
    for (const k of keys) pct[k] = total ? Math.round((100 * (counts[k] || 0)) / total) : 0;
    return { counts, pct, total };
  }

  function viewBucket(side) {
    if (state.view === "attack") return side?.attack || null;
    if (state.view === "directions") return side?.dir || null;
    return side?.zone || null;
  }

  function addBuckets(target, source, keys) {
    if (!source) return;
    for (const k of keys) {
      if (target[k] == null) continue;
      target[k] += Number(source[k] || 0);
    }
  }

  /** Accumulate for/against from WhoScored match rows for one team code. */
  function accumulateTeam(code, keys) {
    const row = { for: emptyBuckets(keys), against: emptyBuckets(keys) };
    const tc = Number(code);
    for (const m of state.data?.matches || []) {
      if (!inWindow(m)) continue;
      const home = Number(m.htc) === tc;
      const away = Number(m.atc) === tc;
      if (!home && !away) continue;
      if (home && !state.home) continue;
      if (away && !state.away) continue;
      const mine = home ? m.home : m.away;
      const opp = home ? m.away : m.home;
      addBuckets(row.for, viewBucket(mine), keys);
      addBuckets(row.against, viewBucket(opp), keys);
    }
    return row;
  }

  /** League rows with for + against aggregates for the active view. */
  function teamRows() {
    const keys = state.view === "zones" ? ZONE_META.map((z) => z.id) : SIDES;
    const byCode = new Map();
    for (const t of state.data?.teams || []) {
      byCode.set(Number(t.tc), {
        tc: Number(t.tc),
        short: t.short || t.team || String(t.tc),
        team: t.team,
        for: emptyBuckets(keys),
        against: emptyBuckets(keys),
      });
    }

    for (const m of state.data?.matches || []) {
      if (!inWindow(m)) continue;
      const homeRow = byCode.get(Number(m.htc));
      const awayRow = byCode.get(Number(m.atc));
      if (homeRow && state.home) {
        addBuckets(homeRow.for, viewBucket(m.home), keys);
        addBuckets(homeRow.against, viewBucket(m.away), keys);
      }
      if (awayRow && state.away) {
        addBuckets(awayRow.for, viewBucket(m.away), keys);
        addBuckets(awayRow.against, viewBucket(m.home), keys);
      }
    }

    return [...byCode.values()]
      .map((t) => {
        const f = shares(t.for, keys);
        const a = shares(t.against, keys);
        return {
          ...t,
          forTotal: f.total,
          againstTotal: a.total,
          forPct: f.pct,
          againstPct: a.pct,
        };
      })
      .filter((t) => t.forTotal + t.againstTotal > 0);
  }

  function sortCellValue(row, key) {
    if (key === "team") return row.short;
    if (key === "fTot") return row.forTotal || 0;
    if (key === "aTot") return row.againstTotal || 0;
    const m = /^(f|a):(.+)$/.exec(key);
    if (!m) return 0;
    const side = m[2];
    const against = m[1] === "a";
    if (state.sortMode === "pct") {
      return against ? row.againstPct?.[side] || 0 : row.forPct?.[side] || 0;
    }
    return against ? row.against[side] || 0 : row.for[side] || 0;
  }

  function sortRows(rows) {
    const dir = state.sortDir === "desc" ? -1 : 1;
    const key = state.sortKey;
    return rows.slice().sort((a, b) => {
      const av = sortCellValue(a, key);
      const bv = sortCellValue(b, key);
      if (typeof av === "string" || typeof bv === "string") {
        return String(av).localeCompare(String(bv)) * dir;
      }
      if (av !== bv) return (av - bv) * dir;
      return String(a.short).localeCompare(String(b.short));
    });
  }

  function setSort(key) {
    if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    else {
      state.sortKey = key;
      state.sortDir = key === "team" ? "asc" : "desc";
    }
    render();
  }

  function cell(n, p) {
    return `<td><b>${n}</b> <span class="ccs-pct-inline">${p}%</span></td>`;
  }

  function renderTable(rows) {
    if (!els.table) return;
    const keys = state.view === "zones" ? ZONE_META.map((z) => z.id) : SIDES;
    const labels =
      state.view === "zones" ? ZONE_META.map((z) => z.label) : ["Left", "Center", "Right"];
    const mark = (k) => {
      if (state.sortKey !== k) return "";
      const arrow = state.sortDir === "desc" ? " ↓" : " ↑";
      const modeHint = k !== "team" && k !== "fTot" && k !== "aTot" ? (state.sortMode === "pct" ? " %" : " #") : "";
      return `${modeHint}${arrow}`;
    };
    const th = (k, lab) =>
      `<th class="ccs-sort" data-sort="${k}" scope="col">${lab}${mark(k)}</th>`;

    let head = `<tr>
      ${th("team", "Team")}
      ${th("fTot", "For Σ")}
      ${keys.map((k, i) => th(`f:${k}`, labels[i])).join("")}
      ${th("aTot", "Agn Σ")}
      ${keys.map((k, i) => th(`a:${k}`, `${labels[i]}-A`)).join("")}
    </tr>`;

    const body = sortRows(rows)
      .map((t) => {
        return `<tr>
          <th scope="row">${escapeHtml(t.short)}</th>
          <td>${t.forTotal}</td>
          ${keys.map((k) => cell(t.for[k] || 0, t.forPct[k] || 0)).join("")}
          <td>${t.againstTotal}</td>
          ${keys.map((k) => cell(t.against[k] || 0, t.againstPct[k] || 0)).join("")}
        </tr>`;
      })
      .join("");

    const metric =
      state.view === "attack"
        ? "Attack Sides = WhoScored touches in the attacking third (x≥66.7), L/C/R by pitch Y"
        : state.view === "directions"
          ? "Shot Directions = WhoScored attempt origin L/C/R"
          : "Shot Zones = WhoScored 6-yard / box / outside";
    const sortBy = state.sortMode === "pct" ? "%" : "value";
    els.table.innerHTML = `<div class="table-scroll"><table class="data-table ccs-league">
      <thead>${head}</thead><tbody>${body}</tbody>
    </table></div>
    <p class="footnote">Cells = count · %. Sort by ${sortBy}. ${metric}. Agn / -A = opponent for. Click headers to sort.</p>`;

    els.table.querySelectorAll("[data-sort]").forEach((el) => {
      el.addEventListener("click", () => setSort(el.dataset.sort));
    });
  }

  function teamAgg(code) {
    const keys = state.view === "zones" ? ZONE_META.map((z) => z.id) : SIDES;
    const row = accumulateTeam(code, keys);
    return {
      for: shares(row.for, keys),
      against: shares(row.against, keys),
    };
  }

  function renderPitchesOnly() {
    if (!els.board || !state.data) return;
    const a = teamAgg(state.teamA);
    const b = teamAgg(state.teamB);
    if (state.view === "attack" || state.view === "directions") {
      els.board.innerHTML = `<div class="ccs-duo">
        ${sidePitchHtml(state.teamA, a, state.view === "directions" ? "Shot directions" : "Attack sides")}
        ${sidePitchHtml(state.teamB, b, state.view === "directions" ? "Shot directions" : "Attack sides")}
      </div>`;
    } else {
      els.board.innerHTML = `<div class="ccs-duo">
        ${zonesPitchHtml(state.teamA, a)}
        ${zonesPitchHtml(state.teamB, b)}
      </div>`;
    }
  }

  function sidePitchHtml(teamCode, agg, subtitle) {
    const name = teamLabel(teamCode);
    const f = agg.for;
    const a = agg.against;
    // Vertical pitch: L | C | R columns; attack stats upper half, concede lower.
    const cols = SIDES.map((side, i) => {
      const x0 = 8 + i * 30;
      const fn = f.counts[side] || 0;
      const fp = f.pct[side] || 0;
      const an = a.counts[side] || 0;
      const ap = a.pct[side] || 0;
      const fH = 8 + fp * 0.55;
      const aH = 8 + ap * 0.55;
      return `<g>
        <rect class="ccs-band" x="${x0}" y="8" width="28" height="144" fill="${i === 1 ? "rgba(255,255,255,0.04)" : "transparent"}"/>
        <text class="ccs-band-lab" x="${x0 + 14}" y="78" text-anchor="middle">${side[0]}</text>
        <!-- Attack arrow pointing up (half-width shaft/head) -->
        <path class="ccs-arr" d="M ${x0 + 14} ${70 - fH} L ${x0 + 10} ${70 - fH + 10} L ${x0 + 12} ${70 - fH + 10} L ${x0 + 12} 70 L ${x0 + 16} 70 L ${x0 + 16} ${70 - fH + 10} L ${x0 + 18} ${70 - fH + 10} Z" fill="${COLOR_FOR}" opacity="0.9"/>
        <text class="ccs-val-for" x="${x0 + 14}" y="38" text-anchor="middle">${fn}</text>
        <text class="ccs-pct" x="${x0 + 14}" y="48" text-anchor="middle">${fp}%</text>
        <!-- Concede arrow pointing down -->
        <path class="ccs-arr" d="M ${x0 + 14} ${90 + aH} L ${x0 + 10} ${90 + aH - 10} L ${x0 + 12} ${90 + aH - 10} L ${x0 + 12} 90 L ${x0 + 16} 90 L ${x0 + 16} ${90 + aH - 10} L ${x0 + 18} ${90 + aH - 10} Z" fill="${COLOR_AGAINST}" opacity="0.9"/>
        <text class="ccs-val-agn" x="${x0 + 14}" y="120" text-anchor="middle">${an}</text>
        <text class="ccs-pct" x="${x0 + 14}" y="130" text-anchor="middle">${ap}%</text>
      </g>`;
    }).join("");

    return `<article class="ccs-card">
      <header>
        <strong>${escapeHtml(name)}</strong>
        <span>For ${f.total} · Agn ${a.total}</span>
      </header>
      <p class="ccs-sub">${escapeHtml(subtitle)} · blue = for ↑ · red = conceded ↓</p>
      <svg class="ccs-pitch ccs-pitch--vert" viewBox="0 0 100 160" role="img" aria-label="${escapeHtml(name)} for and against">
        <rect class="ccs-pitch-bg" x="4" y="4" width="92" height="152" rx="3"/>
        <line class="ccs-pitch-line" x1="4" y1="80" x2="96" y2="80"/>
        <line class="ccs-pitch-line" x1="34" y1="8" x2="34" y2="152" stroke-dasharray="2 2"/>
        <line class="ccs-pitch-line" x1="64" y1="8" x2="64" y2="152" stroke-dasharray="2 2"/>
        <rect class="ccs-pitch-line" x="32" y="4" width="36" height="14" fill="none"/>
        <rect class="ccs-pitch-line" x="32" y="142" width="36" height="14" fill="none"/>
        <text class="ccs-end-lab" x="50" y="14" text-anchor="middle">Attack</text>
        <text class="ccs-end-lab" x="50" y="152" text-anchor="middle">Concede</text>
        ${cols}
      </svg>
    </article>`;
  }

  function zonesPitchHtml(teamCode, agg) {
    const name = teamLabel(teamCode);
    const f = agg.for;
    const a = agg.against;
    // Dual vertical stack: for on top half zones, against on bottom (mirrored)
    const forBands = ZONE_META.map((z, i) => {
      const p = f.pct[z.id] || 0;
      const n = f.counts[z.id] || 0;
      const y0 = [8, 28, 50][i];
      const h = [20, 22, 28][i];
      return `<g>
        <rect x="8" y="${y0}" width="84" height="${h}" fill="${COLOR_FOR}" opacity="${0.1 + p / 220}"/>
        <text class="ccs-val-for" x="50" y="${y0 + h / 2 - 2}" text-anchor="middle">${n} · ${p}%</text>
        <text class="ccs-lane-lab" x="50" y="${y0 + h / 2 + 10}" text-anchor="middle">${z.label}</text>
      </g>`;
    }).join("");
    const agnBands = ZONE_META.map((z, i) => {
      const p = a.pct[z.id] || 0;
      const n = a.counts[z.id] || 0;
      // Mirror: outside near half-line, 6-yard at bottom goal
      const y0 = [82, 108, 130][i];
      const h = [26, 22, 22][i];
      return `<g>
        <rect x="8" y="${y0}" width="84" height="${h}" fill="${COLOR_AGAINST}" opacity="${0.1 + p / 220}"/>
        <text class="ccs-val-agn" x="50" y="${y0 + h / 2 - 2}" text-anchor="middle">${n} · ${p}%</text>
        <text class="ccs-lane-lab" x="50" y="${y0 + h / 2 + 10}" text-anchor="middle">${z.label}-A</text>
      </g>`;
    }).join("");

    return `<article class="ccs-card">
      <header>
        <strong>${escapeHtml(name)}</strong>
        <span>For ${f.total} · Agn ${a.total}</span>
      </header>
      <p class="ccs-sub">Shot zones · blue = for (top) · red = conceded (bottom)</p>
      <svg class="ccs-pitch ccs-pitch--zones" viewBox="0 0 100 160" role="img" aria-label="${escapeHtml(name)} shot zones for and against">
        <rect class="ccs-pitch-bg" x="4" y="4" width="92" height="152" rx="3"/>
        <line class="ccs-pitch-line" x1="4" y1="80" x2="96" y2="80"/>
        <rect class="ccs-pitch-line" x="28" y="8" width="44" height="20" fill="none"/>
        <rect class="ccs-pitch-line" x="18" y="8" width="64" height="42" fill="none"/>
        <rect class="ccs-pitch-line" x="28" y="132" width="44" height="20" fill="none"/>
        <rect class="ccs-pitch-line" x="18" y="110" width="64" height="42" fill="none"/>
        ${forBands}
        ${agnBands}
      </svg>
    </article>`;
  }

  function render() {
    if (!state.data) return;
    const rows = teamRows();
    if (els.status) {
      els.status.textContent = `${state.season || "—"} · GW ${state.gwFrom}–${state.gwTo} · ${venueLabel()} · ${
        VIEWS.find((v) => v.id === state.view)?.label || ""
      } · ${rows.length} teams`;
    }
    if (els.note) els.note.textContent = state.data.note || "";
    renderTable(rows);
    renderPitchesOnly();
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  window.initChancesSides = init;
})();
