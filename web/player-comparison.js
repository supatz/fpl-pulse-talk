/* Player comparison — 2–8 players, spider + side-by-side table. */
(() => {
  const DATA_URL = "./data/players_matches.json";
  const MAX_PLAYERS = 8;
  const MIN_PLAYERS = 2;
  /** Spider visual only — table may use any number of metrics. */
  const MAX_SPIDER_METRICS = 8;
  const DEFCON_PTS = { Goalkeeper: 10, Defender: 10, Midfielder: 12, Forward: 12 };
  const PLAYER_COLORS = [
    "#3ddc97",
    "#6ea8fe",
    "#f0c674",
    "#ff8a8a",
    "#c792ea",
    "#82aaff",
    "#ffcb6b",
    "#89ddff",
  ];

  const METRIC_DEFS = [
    { id: "G", field: "G", label: "G", name: "Goals", group: "threat", digits: 0, source: "FPL", per90: true },
    { id: "xG", field: "xG", label: "xG", name: "Expected goals", group: "threat", digits: 2, source: "FPL", per90: true },
    { id: "npxG", field: "npxG", label: "npxG", name: "Non-penalty xG", group: "threat", digits: 2, source: "FPL", per90: true },
    { id: "Sh", field: "Sh", label: "S", name: "Shots", group: "threat", digits: 0, source: "FPL", per90: true },
    { id: "SoT", field: "SoT", label: "SoT", name: "Shots on target", group: "threat", digits: 0, source: "FPL", per90: true },
    { id: "SiB_sf", field: "SiB_sf", label: "SiB_sf", name: "Shots in box", group: "threat", digits: 0, source: "SofaScore", per90: true },
    {
      id: "BCT_xg",
      field: "BCT_xg",
      label: "BCT_xg",
      name: "Big chances taken proxy (SofaScore xG > 0.3)",
      tip: "Proxy for big chances taken: count of SofaScore shots with xG > 0.3. Not a native SofaScore big-chance-taken field.",
      group: "threat",
      digits: 0,
      source: "SofaScore",
      per90: true,
    },
    { id: "BCM_sf", field: "BCM_sf", label: "BCM_sf", name: "Big chances missed", group: "threat", digits: 0, source: "SofaScore", per90: true },
    { id: "TiB", field: "TiB", label: "TiB", name: "Touches in box", group: "threat", digits: 0, source: "FPL", per90: true },
    { id: "SPxG", field: "SPxG", label: "SPxG", name: "Set-piece xG", group: "threat", digits: 2, source: "FPL", per90: true },
    { id: "xGI", field: "xGI", label: "xGI", name: "Expected goal involvements", group: "threat", digits: 2, source: "FPL", per90: true },
    { id: "GI", field: "GI", label: "GI", name: "Goal involvements", group: "threat", digits: 0, source: "FPL", per90: true },
    { id: "A", field: "A", label: "A", name: "Assists", group: "creativity", digits: 0, source: "FPL", per90: true },
    { id: "xA", field: "xA", label: "xA", name: "Expected assists", group: "creativity", digits: 2, source: "FPL", per90: true },
    { id: "CC", field: "CC", label: "CC", name: "Chances created", group: "creativity", digits: 0, source: "FPL", per90: true },
    { id: "BCC_sf", field: "BCC_sf", label: "BCC_sf", name: "Big chances created", group: "creativity", digits: 0, source: "SofaScore", per90: true },
    { id: "Cr", field: "Cr", label: "Cr", name: "Accurate crosses", group: "creativity", digits: 0, source: "FPL", per90: true },
    { id: "DefCon", field: "DefCon", label: "DefCon", name: "Defensive contributions", group: "defensive", digits: 0, source: "FPL", per90: true },
    { id: "CBI", field: "CBI", label: "CBI", name: "Clearances + blocks + interceptions", group: "defensive", digits: 0, source: "FPL", per90: true },
    { id: "Tkl", field: "Tkl", label: "Tkl", name: "Tackles", group: "defensive", digits: 0, source: "FPL", per90: true },
    { id: "CS", field: "cs", label: "CS", name: "Clean sheets", group: "defensive", digits: 0, source: "FPL", per90: false },
    { id: "xGC", field: "xGC", label: "xGC", name: "Expected goals conceded", group: "defensive", digits: 2, source: "FPL", per90: true },
    { id: "GC", field: "GC", label: "GC", name: "Goals conceded", group: "defensive", digits: 0, source: "FPL", per90: true },
    { id: "DC_awards", field: "DC_awards", label: "DC", name: "DefCon points awards", group: "defensive", digits: 0, source: "FPL", per90: false },
    { id: "Bon", field: "Bon", label: "Bonus", name: "FPL bonus points", group: "additional", digits: 0, source: "FPL", per90: false },
  ];
  const METRIC_BY_ID = Object.fromEntries(METRIC_DEFS.map((m) => [m.id, m]));
  const GROUP_ORDER = ["threat", "creativity", "defensive", "additional"];
  const GROUP_LABELS = {
    threat: "Threat",
    creativity: "Creativity",
    defensive: "Defensive",
    additional: "Additional",
  };
  const SUM_FIELDS = [
    "G", "A", "xG", "xA", "xGI", "npxG", "Sh", "SoT", "SiB_sf", "BCT_xg", "BCM_sf", "TiB", "SPxG",
    "CC", "BCC_sf", "Cr", "DefCon", "CBI", "Tkl", "GC", "xGC",
  ];

  const state = {
    rows: [],
    season: null,
    gwFrom: 1,
    gwTo: 38,
    venues: ["H", "A"],
    per90: false,
    players: [], // player keys
    metrics: ["xG", "G", "BCT_xg", "xA", "A", "BCC_sf", "DefCon", "Bon"],
    view: "table",
    playerQuery: "",
    dragMetricId: null,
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
    paintMetricMenu();
    paintVenue();
    try {
      const res = await fetch(DATA_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.rows = await res.json();
      populateSeasons();
      syncGwBounds(true);
      render();
    } catch (err) {
      if (els.status) els.status.textContent = `Failed to load player data: ${err.message}`;
    }
  }

  function bindEls() {
    els.root = $("pcomp-root");
    els.season = $("pcomp-season");
    els.gwRange = $("pcomp-gw-range");
    els.gwLabel = $("pcomp-gw-label");
    els.gwControl = null;
    els.venueH = $("pcomp-venue-h");
    els.venueA = $("pcomp-venue-a");
    els.per90 = $("pcomp-per90");
    els.playerSearch = $("pcomp-player-search");
    els.playerMenu = $("pcomp-player-menu");
    els.playerChips = $("pcomp-player-chips");
    els.playerDrop = $("pcomp-player-drop");
    els.metricBtn = $("pcomp-metric-btn");
    els.metricMenu = $("pcomp-metric-menu");
    els.metricDrop = $("pcomp-metric-drop");
    els.viewTable = $("pcomp-view-table");
    els.viewSpider = $("pcomp-view-spider");
    els.status = $("pcomp-status");
    els.tableWrap = $("pcomp-table-wrap");
    els.spider = $("pcomp-spider");
    els.tip = $("pcomp-tip");
    els.chartDl = $("pcomp-chart-dl");
  }

  function bindEvents() {
    els.season?.addEventListener("change", () => {
      state.season = els.season.value;
      syncGwBounds(true);
      render();
    });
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
          updateGwLabel();
          render();
        },
      });
    }
    els.venueH?.addEventListener("change", () => {
      syncVenues();
      render();
    });
    els.venueA?.addEventListener("change", () => {
      syncVenues();
      render();
    });
    els.per90?.addEventListener("change", () => {
      state.per90 = Boolean(els.per90.checked);
      render();
    });
    els.playerSearch?.addEventListener("focus", () => openPlayerMenu());
    els.playerSearch?.addEventListener("input", () => {
      state.playerQuery = els.playerSearch.value.trim();
      openPlayerMenu();
      paintPlayerMenu();
    });
    els.metricBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = els.metricMenu?.hidden;
      if (open) {
        paintMetricMenu();
        els.metricMenu.hidden = false;
      } else if (els.metricMenu) els.metricMenu.hidden = true;
    });
    document.addEventListener("click", (e) => {
      if (!els.playerDrop?.contains(e.target) && els.playerMenu) els.playerMenu.hidden = true;
      if (!els.metricDrop?.contains(e.target) && els.metricMenu) els.metricMenu.hidden = true;
    });
    els.viewTable?.addEventListener("click", () => {
      state.view = "table";
      render();
    });
    els.viewSpider?.addEventListener("click", () => {
      state.view = "spider";
      render();
    });
    if (els.chartDl && window.ChartExport && !els.chartDl.dataset.bound) {
      els.chartDl.dataset.bound = "1";
      window.ChartExport.bindChartDownload(
        els.chartDl,
        () => (state.view === "spider" ? els.spider : els.tableWrap),
        () => `fpl-pulse-talk-player-comparison-${state.view}`,
        () => ({
          title: "Player comparison",
          metrics: selectedMetricDefs()
            .map((m) => `${m.label} (${m.source})`)
            .join(" · "),
          meta: [state.season, `GW ${state.gwFrom}–${state.gwTo}`, state.per90 ? "Per 90" : "Totals"]
            .filter(Boolean)
            .join(" · "),
        })
      );
    }
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!$("page-insights-player-comparison")?.hidden) render();
      }, 120);
    });
  }

  function syncVenues() {
    const venues = [];
    if (els.venueH?.checked) venues.push("H");
    if (els.venueA?.checked) venues.push("A");
    state.venues = venues.length ? venues : ["H", "A"];
  }

  function paintVenue() {
    if (els.venueH) els.venueH.checked = state.venues.includes("H");
    if (els.venueA) els.venueA.checked = state.venues.includes("A");
  }

  function populateSeasons() {
    const seasons = [...new Set(state.rows.map((r) => r.s).filter(Boolean))].sort();
    state.season = seasons.at(-1) || null;
    els.season?.replaceChildren(
      ...seasons.map((season) => {
        const option = document.createElement("option");
        option.value = season;
        option.textContent = season;
        option.selected = season === state.season;
        return option;
      })
    );
  }

  function seasonRows() {
    return state.rows.filter((r) => r.s === state.season && r.c === "Premier League");
  }

  function syncGwBounds(reset) {
    const gws = seasonRows()
      .map((r) => Number(r.gw))
      .filter((v) => Number.isFinite(v) && v > 0);
    const min = gws.length ? Math.min(...gws) : 1;
    const max = gws.length ? Math.max(...gws) : 38;
    if (reset) {
      state.gwFrom = min;
      state.gwTo = max;
    } else {
      state.gwFrom = Math.min(max, Math.max(min, state.gwFrom));
      state.gwTo = Math.min(max, Math.max(min, state.gwTo));
      if (state.gwFrom > state.gwTo) [state.gwFrom, state.gwTo] = [min, max];
    }
    if (els.gwControl) {
      els.gwControl.setBounds(min, max);
      els.gwControl.set(state.gwFrom, state.gwTo);
    }
    updateGwLabel();
  }

  function updateGwLabel() {
    if (els.gwLabel) els.gwLabel.textContent = `GW ${state.gwFrom}–${state.gwTo}`;
  }

  function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function playerKey(r) {
    return String(r.pc || r.pid);
  }

  function defconThreshold(pos) {
    return DEFCON_PTS[pos] || 12;
  }

  function aggregatePool() {
    const rows = seasonRows().filter((r) => {
      if (Number(r.gw) < state.gwFrom || Number(r.gw) > state.gwTo) return false;
      if (num(r.m) <= 0) return false;
      const venue = r.h === true ? "H" : r.h === false ? "A" : null;
      if (venue && state.venues.length && !state.venues.includes(venue)) return false;
      return true;
    });
    const map = new Map();
    for (const r of rows) {
      const key = playerKey(r);
      if (!map.has(key)) {
        const base = {
          key,
          player_name: r.n,
          team_short: r.tm || "—",
          position: r.pos,
          apps: 0,
          minutes: 0,
          DC_awards: 0,
          Bon: 0,
          cs: 0,
          bonByGw: new Map(),
          csByGw: new Map(),
        };
        for (const f of SUM_FIELDS) base[f] = 0;
        map.set(key, base);
      }
      const p = map.get(key);
      p.apps += 1;
      p.minutes += num(r.m);
      p.player_name = r.n || p.player_name;
      p.team_short = r.tm || p.team_short;
      p.position = r.pos || p.position;
      for (const f of SUM_FIELDS) p[f] += num(r[f]);
      if (num(r.DefCon) >= defconThreshold(r.pos)) p.DC_awards += 1;
      if (r.Bon != null && !p.bonByGw.has(r.gw)) p.bonByGw.set(r.gw, num(r.Bon));
      if (r.cs != null && !p.csByGw.has(r.gw)) p.csByGw.set(r.gw, num(r.cs));
    }
    return [...map.values()].map((p) => {
      p.Bon = [...p.bonByGw.values()].reduce((a, b) => a + b, 0);
      p.cs = [...p.csByGw.values()].reduce((a, b) => a + b, 0);
      p.GI = p.G + p.A;
      delete p.bonByGw;
      delete p.csByGw;
      return p;
    });
  }

  /** Selection order. */
  function selectedMetricDefs() {
    return state.metrics.map((id) => METRIC_BY_ID[id]).filter(Boolean);
  }

  /**
   * Table display order: one band per group (Threat → … → Additional).
   * Newly selected metrics join their existing section; within-group order follows state.metrics.
   */
  function tableMetricDefs() {
    const selected = selectedMetricDefs();
    const ordered = [];
    for (const g of GROUP_ORDER) {
      for (const m of selected) {
        if (m.group === g) ordered.push(m);
      }
    }
    return ordered;
  }

  /** Group-adjacent order for spider axes (threat → creativity → defensive → additional). */
  function spiderMetricDefs() {
    return tableMetricDefs();
  }

  function metricsInGroup(group) {
    return state.metrics.filter((id) => METRIC_BY_ID[id]?.group === group);
  }

  function metricValue(player, m) {
    let v = num(player[m.field]);
    if (state.per90 && m.per90 && player.minutes > 0) v = (v * 90) / player.minutes;
    return v;
  }

  function metricTipText(m) {
    const body = m.tip || m.name;
    return `${body}\nSource: ${m.source}`;
  }

  function openPlayerMenu() {
    if (els.playerMenu) els.playerMenu.hidden = false;
  }

  function paintPlayerChips() {
    if (!els.playerChips) return;
    const pool = new Map(aggregatePool().map((p) => [p.key, p]));
    els.playerChips.innerHTML = state.players
      .map((key, i) => {
        const p = pool.get(key);
        const label = p ? `${shortName(p.player_name)} (${p.team_short})` : key;
        const color = PLAYER_COLORS[i % PLAYER_COLORS.length];
        return `<button type="button" class="perf-chip" data-key="${escapeAttr(key)}" style="border-color:${color};color:${color}" title="Remove">${escapeHtml(label)} ×</button>`;
      })
      .join("");
    els.playerChips.querySelectorAll(".perf-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.players = state.players.filter((k) => k !== btn.dataset.key);
        render();
      });
    });
  }

  function paintPlayerMenu() {
    if (!els.playerMenu) return;
    const q = state.playerQuery.toLowerCase();
    const pool = aggregatePool()
      .filter((p) => {
        if (!q) return true;
        return `${p.player_name} ${p.team_short}`.toLowerCase().includes(q);
      })
      .sort((a, b) => a.player_name.localeCompare(b.player_name))
      .slice(0, 40);
    if (!pool.length) {
      els.playerMenu.innerHTML = `<div class="perf-ms-empty">No players match</div>`;
      return;
    }
    els.playerMenu.innerHTML = pool
      .map((p) => {
        const on = state.players.includes(p.key);
        const disabled = !on && state.players.length >= MAX_PLAYERS;
        return `<label class="perf-ms-opt"><input type="checkbox" data-key="${escapeAttr(p.key)}" ${on ? "checked" : ""} ${disabled ? "disabled" : ""}/> ${escapeHtml(p.player_name)} <span>${escapeHtml(p.team_short)}</span></label>`;
      })
      .join("");
    els.playerMenu.querySelectorAll("input").forEach((input) => {
      input.addEventListener("change", () => {
        const key = input.dataset.key;
        if (input.checked) {
          if (state.players.length >= MAX_PLAYERS) {
            input.checked = false;
            return;
          }
          if (!state.players.includes(key)) state.players.push(key);
        } else {
          state.players = state.players.filter((k) => k !== key);
        }
        render();
      });
    });
  }

  function paintMetricMenu() {
    if (!els.metricMenu || !els.metricBtn) return;
    const n = state.metrics.length;
    els.metricBtn.textContent =
      n === 0 ? "None" : `${n} selected${n > MAX_SPIDER_METRICS ? ` (spider max ${MAX_SPIDER_METRICS})` : ""}`;
    const parts = [];
    for (const group of GROUP_ORDER) {
      const items = METRIC_DEFS.filter((m) => m.group === group);
      if (!items.length) continue;
      parts.push(`<div class="pcomp-metric-group">${GROUP_LABELS[group]}</div>`);
      for (const m of items) {
        const on = state.metrics.includes(m.id);
        parts.push(
          `<label class="perf-ms-opt"><input type="checkbox" data-id="${m.id}" ${on ? "checked" : ""}/> ${m.label} <span>${m.name} · ${m.source}</span></label>`
        );
      }
    }
    els.metricMenu.innerHTML = parts.join("");
    els.metricMenu.querySelectorAll("input").forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.dataset.id;
        if (input.checked) {
          if (!state.metrics.includes(id)) state.metrics.push(id);
        } else {
          state.metrics = state.metrics.filter((x) => x !== id);
        }
        paintMetricMenu();
        render();
      });
    });
  }

  function selectedPlayers() {
    const pool = new Map(aggregatePool().map((p) => [p.key, p]));
    return state.players.map((k) => pool.get(k)).filter(Boolean);
  }

  function render() {
    if (!els.root) return;
    paintPlayerChips();
    if (els.playerMenu && !els.playerMenu.hidden) paintPlayerMenu();
    paintMetricMenu();
    els.viewTable?.classList.toggle("on", state.view === "table");
    els.viewSpider?.classList.toggle("on", state.view === "spider");
    if (els.tableWrap) els.tableWrap.hidden = state.view !== "table";
    if (els.spider) els.spider.hidden = state.view !== "spider";
    hideTip();

    const players = selectedPlayers();
    const metrics = selectedMetricDefs();
    const venueNote =
      state.venues.length === 2 ? "H+A" : state.venues.includes("H") ? "Home" : "Away";
    if (els.status) {
      const metricNote =
        state.view === "spider"
          ? `${Math.min(metrics.length, MAX_SPIDER_METRICS)}/${MAX_SPIDER_METRICS} spider metrics`
          : `${metrics.length} metrics`;
      els.status.textContent = `${state.season || "—"} · GW ${state.gwFrom}–${state.gwTo} · ${venueNote}${state.per90 ? " · per 90" : ""} · ${players.length}/${MAX_PLAYERS} players · ${metricNote}`;
    }

    if (players.length < MIN_PLAYERS) {
      const msg = `Select ${MIN_PLAYERS}–${MAX_PLAYERS} players to compare.`;
      if (els.tableWrap) els.tableWrap.innerHTML = `<p class="pcomp-empty">${msg}</p>`;
      if (els.spider) els.spider.innerHTML = `<p class="pcomp-empty">${msg}</p>`;
      return;
    }
    if (!metrics.length) {
      const msg = "Select at least one metric.";
      if (els.tableWrap) els.tableWrap.innerHTML = `<p class="pcomp-empty">${msg}</p>`;
      if (els.spider) els.spider.innerHTML = `<p class="pcomp-empty">${msg}</p>`;
      return;
    }
    if (state.view === "table") renderTable(players, tableMetricDefs());
    else if (metrics.length > MAX_SPIDER_METRICS) {
      if (els.spider) {
        els.spider.innerHTML = `<p class="pcomp-empty">Spider supports up to ${MAX_SPIDER_METRICS} metrics (${metrics.length} selected). Deselect some, or use Table view.</p>`;
      }
    } else {
      renderSpider(players, spiderMetricDefs());
    }
  }

  /** Reorder within the same metric group only (keeps section bands stable). */
  function moveMetric(id, dir) {
    const m = METRIC_BY_ID[id];
    if (!m) return;
    const groupIds = metricsInGroup(m.group);
    const gi = groupIds.indexOf(id);
    const gj = gi + dir;
    if (gi < 0 || gj < 0 || gj >= groupIds.length) return;
    const a = state.metrics.indexOf(groupIds[gi]);
    const b = state.metrics.indexOf(groupIds[gj]);
    if (a < 0 || b < 0) return;
    const next = state.metrics.slice();
    [next[a], next[b]] = [next[b], next[a]];
    state.metrics = next;
    render();
  }

  function reorderMetric(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    const fromM = METRIC_BY_ID[fromId];
    const toM = METRIC_BY_ID[toId];
    if (!fromM || !toM || fromM.group !== toM.group) return;
    const from = state.metrics.indexOf(fromId);
    const to = state.metrics.indexOf(toId);
    if (from < 0 || to < 0) return;
    const next = state.metrics.slice();
    next.splice(from, 1);
    next.splice(to, 0, fromId);
    state.metrics = next;
    render();
  }

  function renderTable(players, metrics) {
    if (!els.tableWrap) return;
    let html = `<p class="pcomp-reorder-hint">Drag ≡ or use ↑↓ to reorder within a section.</p>`;
    html += `<div class="table-scroll"><table class="data-table pcomp-table"><thead>`;
    html += `<tr><th class="sticky pcomp-metric-col">Metric</th>${players
      .map((p, i) => `<th style="color:${PLAYER_COLORS[i % PLAYER_COLORS.length]}">${escapeHtml(shortName(p.player_name))}<small>${escapeHtml(p.team_short)}</small></th>`)
      .join("")}</tr></thead><tbody>`;

    const byGroup = GROUP_ORDER.map((g) => ({
      id: g,
      label: GROUP_LABELS[g],
      metrics: metrics.filter((m) => m.group === g),
    })).filter((g) => g.metrics.length);

    for (const group of byGroup) {
      html += `<tr class="pcomp-section"><td class="sticky" colspan="${players.length + 1}">${group.label}</td></tr>`;
      group.metrics.forEach((m, idx) => {
        const tip = metricTipText(m);
        html += `<tr class="pcomp-metric-row" draggable="true" data-metric-id="${m.id}" data-group="${group.id}">`;
        html += `<th class="sticky pcomp-metric-th" data-tip="${escapeAttr(tip)}"><span class="pcomp-metric-inner">
          <span class="pcomp-drag" title="Drag to reorder within section" aria-hidden="true">≡</span>
          <span class="pcomp-metric-label">${escapeHtml(m.label)}</span>
          <span class="pcomp-order-btns">
            <button type="button" class="pcomp-order" data-dir="-1" data-id="${m.id}" title="Move up" ${idx === 0 ? "disabled" : ""}>↑</button>
            <button type="button" class="pcomp-order" data-dir="1" data-id="${m.id}" title="Move down" ${idx === group.metrics.length - 1 ? "disabled" : ""}>↓</button>
          </span>
        </span></th>`;
        const vals = players.map((p) => metricValue(p, m));
        const maxVal = Math.max(...vals);
        const hasLeader = Number.isFinite(maxVal) && vals.some((v) => v === maxVal);
        for (let pi = 0; pi < players.length; pi++) {
          const digits = state.per90 && m.per90 ? Math.max(m.digits, 2) : m.digits;
          const isMax = hasLeader && vals[pi] === maxVal;
          html += `<td class="${isMax ? "pcomp-max" : ""}"${isMax ? ' title="Highest in row"' : ""}>${format(vals[pi], digits)}</td>`;
        }
        html += `</tr>`;
      });
    }
    html += `</tbody></table></div>`;
    els.tableWrap.innerHTML = html;

    els.tableWrap.querySelectorAll(".pcomp-order").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        moveMetric(btn.dataset.id, Number(btn.dataset.dir));
      });
    });

    els.tableWrap.querySelectorAll(".pcomp-metric-row").forEach((row) => {
      row.addEventListener("dragstart", (e) => {
        state.dragMetricId = row.dataset.metricId;
        row.classList.add("is-dragging");
        e.dataTransfer?.setData("text/plain", row.dataset.metricId || "");
        if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
      });
      row.addEventListener("dragend", () => {
        state.dragMetricId = null;
        row.classList.remove("is-dragging");
        els.tableWrap.querySelectorAll(".pcomp-metric-row.is-drop").forEach((r) => r.classList.remove("is-drop"));
      });
      row.addEventListener("dragover", (e) => {
        const fromId = state.dragMetricId;
        const fromGroup = fromId ? METRIC_BY_ID[fromId]?.group : null;
        if (fromGroup && fromGroup !== row.dataset.group) {
          if (e.dataTransfer) e.dataTransfer.dropEffect = "none";
          return;
        }
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
        row.classList.add("is-drop");
      });
      row.addEventListener("dragleave", () => row.classList.remove("is-drop"));
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        row.classList.remove("is-drop");
        const fromId = state.dragMetricId || e.dataTransfer?.getData("text/plain");
        reorderMetric(fromId, row.dataset.metricId);
      });
    });
  }

  function showSpiderTip(event, metric, players) {
    if (!els.tip || !metric) return;
    const rows = players
      .map((p, i) => {
        const digits = state.per90 && metric.per90 ? Math.max(metric.digits, 2) : metric.digits;
        const color = PLAYER_COLORS[i % PLAYER_COLORS.length];
        return `<span style="color:${color}">${escapeHtml(shortName(p.player_name))}</span><b>${format(metricValue(p, metric), digits)}</b>`;
      })
      .join("");
    els.tip.hidden = false;
    els.tip.innerHTML = `<strong>${escapeHtml(metric.label)}</strong> · ${escapeHtml(metric.name)}
      <div class="fpl-tip-grid">${rows}</div>
      <div class="pcomp-tip-src">Source: ${escapeHtml(metric.source)}${metric.id === "BCT_xg" ? " · proxy xG > 0.3" : ""}</div>`;
    els.tip.style.left = `${Math.min(window.innerWidth - 280, event.clientX + 14)}px`;
    els.tip.style.top = `${Math.min(window.innerHeight - 160, event.clientY + 14)}px`;
  }

  function hideTip() {
    if (els.tip) els.tip.hidden = true;
  }

  function renderSpider(players, metrics) {
    if (!els.spider || typeof d3 === "undefined") return;
    els.spider.replaceChildren();
    const width = els.spider.clientWidth || 720;
    const height = Math.max(420, Math.round(width * 0.62));
    const svg = d3.select(els.spider).append("svg").attr("viewBox", `0 0 ${width} ${height}`);
    const cx = width * 0.42;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.32;
    const n = metrics.length;
    const angle = (i) => (i / n) * Math.PI * 2 - Math.PI / 2;

    function polar(r, i) {
      return [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];
    }

    [0.33, 0.66, 1].forEach((t) => {
      const pts = metrics.map((_, i) => polar(radius * t, i));
      svg
        .append("polygon")
        .attr("points", pts.map((p) => p.join(",")).join(" "))
        .attr("fill", "none")
        .attr("stroke", "rgba(255,255,255,0.12)")
        .attr("pointer-events", "none");
    });

    metrics.forEach((m, i) => {
      const [x, y] = polar(radius, i);
      svg
        .append("line")
        .attr("x1", cx)
        .attr("y1", cy)
        .attr("x2", x)
        .attr("y2", y)
        .attr("stroke", "rgba(255,255,255,0.14)")
        .attr("pointer-events", "none");
      const [lx, ly] = polar(radius + 22, i);
      svg
        .append("text")
        .attr("x", lx)
        .attr("y", ly)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", "#c5d0d6")
        .attr("font-size", 11)
        .attr("font-weight", 700)
        .attr("pointer-events", "none")
        .text(m.label);
    });

    const maxByMetric = Object.fromEntries(
      metrics.map((m) => [m.id, Math.max(...players.map((p) => metricValue(p, m)), m.digits > 0 ? 0.01 : 1)])
    );

    players.forEach((p, pi) => {
      const color = PLAYER_COLORS[pi % PLAYER_COLORS.length];
      const pts = metrics.map((m, i) => {
        const t = maxByMetric[m.id] ? metricValue(p, m) / maxByMetric[m.id] : 0;
        return polar(radius * Math.min(1, Math.max(0, t)), i);
      });
      svg
        .append("polygon")
        .attr("points", pts.map((pt) => pt.join(",")).join(" "))
        .attr("fill", color)
        .attr("fill-opacity", 0.16)
        .attr("stroke", color)
        .attr("stroke-width", 1.8)
        .attr("pointer-events", "none");
      pts.forEach(([x, y], i) => {
        svg
          .append("circle")
          .attr("cx", x)
          .attr("cy", y)
          .attr("r", 4)
          .attr("fill", color)
          .style("cursor", "pointer")
          .on("mousemove", (event) => showSpiderTip(event, metrics[i], players))
          .on("mouseleave", hideTip);
      });
    });

    // Wider hit targets on each axis tip
    metrics.forEach((m, i) => {
      const [hx, hy] = polar(radius + 4, i);
      svg
        .append("circle")
        .attr("cx", hx)
        .attr("cy", hy)
        .attr("r", 18)
        .attr("fill", "transparent")
        .style("cursor", "pointer")
        .on("mousemove", (event) => showSpiderTip(event, m, players))
        .on("mouseleave", hideTip);
    });

    const legend = svg.append("g").attr("transform", `translate(${width * 0.72}, 36)`);
    players.forEach((p, i) => {
      const y = i * 22;
      legend
        .append("circle")
        .attr("cx", 0)
        .attr("cy", y)
        .attr("r", 5)
        .attr("fill", PLAYER_COLORS[i % PLAYER_COLORS.length]);
      legend
        .append("text")
        .attr("x", 12)
        .attr("y", y + 4)
        .attr("fill", "#e8eef2")
        .attr("font-size", 12)
        .text(`${shortName(p.player_name)} (${p.team_short})`);
    });
  }

  function format(value, digits) {
    return Number(value || 0).toFixed(digits).replace(/\.00$/, "");
  }

  function shortName(name) {
    const full = String(name || "—").trim();
    const last = full.split(/\s+/).at(-1) || "—";
    return last.length <= 2 || last.endsWith(".") ? full : last;
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replaceAll("'", "&#39;");
  }

  window.initPlayerComparison = init;
})();
