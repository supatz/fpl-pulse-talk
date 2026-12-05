/* Shots / xG conceded by opponent position + SofaScore shot zones. */
(() => {
  const DATA_URL = "./data/ss_concede_by_pos.json?v=1";
  const POSITIONS = [
    { id: "Forward", short: "FWD" },
    { id: "Midfielder", short: "MID" },
    { id: "Defender", short: "DEF" },
  ];
  const ZONES = [
    { id: "six_yard", label: "6-yard" },
    { id: "penalty_area", label: "In box" },
    { id: "outside_box", label: "Outside" },
  ];

  const state = {
    data: null,
    season: null,
    gwFrom: 1,
    gwTo: 38,
    home: true,
    away: true,
    sotOnly: false,
    zones: new Set(ZONES.map((z) => z.id)),
    sortKey: "shTot",
    sortDir: "desc",
  };
  const els = {};
  let started = false;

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
      syncGwBounds(true);
      render();
    } catch (err) {
      if (els.status) els.status.textContent = `Failed to load concede-by-position: ${err.message}`;
    }
  }

  function bindEls() {
    els.root = $("cbp-root");
    els.season = $("cbp-season");
    els.gwRange = $("cbp-gw-range");
    els.gwLabel = $("cbp-gw-label");
    els.home = $("cbp-home");
    els.away = $("cbp-away");
    els.sot = $("cbp-sot");
    els.zones = $("cbp-zones");
    els.status = $("cbp-status");
    els.note = $("cbp-note");
    els.table = $("cbp-table");
    els.export = $("cbp-export");
    els.gwControl = null;
  }

  function bindEvents() {
    els.season?.addEventListener("change", () => {
      state.season = els.season.value;
      syncGwBounds(true);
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
    els.sot?.addEventListener("change", () => {
      state.sotOnly = Boolean(els.sot.checked);
      render();
    });
    if (els.zones && !els.zones.dataset.bound) {
      els.zones.dataset.bound = "1";
      els.zones.innerHTML = ZONES.map(
        (z) =>
          `<label class="ctrl"><input type="checkbox" data-zone="${z.id}" checked /> ${z.label}</label>`
      ).join("");
      els.zones.querySelectorAll("[data-zone]").forEach((input) => {
        input.addEventListener("change", () => {
          const id = input.dataset.zone;
          if (input.checked) state.zones.add(id);
          else state.zones.delete(id);
          if (!state.zones.size) {
            // Keep at least one zone selected.
            state.zones.add(id);
            input.checked = true;
          }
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
          host.style.cssText = "background:#0c141c;padding:12px;width:1200px;";
          if (els.table) host.appendChild(els.table.cloneNode(true));
          document.body.appendChild(host);
          await window.ChartExport.downloadChart(host, "fpl-pulse-talk-concede-by-pos", {
            title: "Shots / xG conceded by position",
            metrics: [venueLabel(), state.sotOnly ? "SoT only" : "All shots", zoneLabel()].join(" · "),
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
  }

  function populateSeasons() {
    const seasons = Object.keys(state.data?.gw_meta || {}).sort();
    const fromShots = [...new Set((state.data?.shots || []).map((r) => r.s).filter(Boolean))].sort();
    const list = seasons.length ? seasons : fromShots;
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

  function venueLabel() {
    if (state.home && state.away) return "Home + Away";
    if (state.home) return "Home only";
    return "Away only";
  }

  function zoneLabel() {
    const selected = ZONES.filter((z) => state.zones.has(z.id)).map((z) => z.label);
    return selected.length === ZONES.length ? "All zones" : selected.join(" + ") || "No zones";
  }

  function metricLabels() {
    if (state.sotOnly) return { sh: "SoT", xg: "xG" };
    return { sh: "Sh", xg: "xG" };
  }

  function venueOk(shot) {
    const defenderHome = Number(shot.h) === 1;
    if (defenderHome && !state.home) return false;
    if (!defenderHome && !state.away) return false;
    return true;
  }

  function emptyPos() {
    return Object.fromEntries(POSITIONS.map((p) => [p.id, { sh: 0, xg: 0 }]));
  }

  function pct(part, total) {
    return total ? Math.round((100 * part) / total) : 0;
  }

  function teamRows() {
    const byTeam = new Map();
    for (const shot of state.data?.shots || []) {
      if (shot.s !== state.season) continue;
      if (shot.gw != null && (shot.gw < state.gwFrom || shot.gw > state.gwTo)) continue;
      if (!venueOk(shot)) continue;
      if (!state.zones.has(shot.z)) continue;
      if (state.sotOnly && !shot.sot) continue;
      const pos = shot.pos;
      if (!POSITIONS.some((p) => p.id === pos)) continue;
      const team = shot.dt;
      if (!team) continue;
      if (!byTeam.has(team)) byTeam.set(team, emptyPos());
      const bucket = byTeam.get(team)[pos];
      bucket.sh += 1;
      bucket.xg += Number(shot.xg) || 0;
    }

    return [...byTeam.entries()]
      .map(([team, buckets]) => {
        const shTot = POSITIONS.reduce((a, p) => a + buckets[p.id].sh, 0);
        const xgTot = POSITIONS.reduce((a, p) => a + buckets[p.id].xg, 0);
        const out = { team, shTot, xgTot };
        for (const p of POSITIONS) {
          const b = buckets[p.id];
          out[`sh:${p.id}`] = b.sh;
          out[`xg:${p.id}`] = b.xg;
          out[`shPct:${p.id}`] = pct(b.sh, shTot);
          out[`xgPct:${p.id}`] = pct(b.xg, xgTot);
        }
        return out;
      })
      .filter((t) => t.shTot + t.xgTot > 0);
  }

  function sortRows(rows) {
    const dir = state.sortDir === "desc" ? -1 : 1;
    const key = state.sortKey;
    return rows.slice().sort((a, b) => {
      if (key === "team") return String(a.team).localeCompare(String(b.team)) * dir;
      const av = Number(a[key]) || 0;
      const bv = Number(b[key]) || 0;
      if (av !== bv) return (av - bv) * dir;
      return String(a.team).localeCompare(String(b.team));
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

  function fmtXg(n) {
    return (Number(n) || 0).toFixed(2);
  }

  function renderTable(rows) {
    if (!els.table) return;
    const labs = metricLabels();
    const mark = (k) => (state.sortKey === k ? (state.sortDir === "desc" ? " ↓" : " ↑") : "");
    const th = (k, lab) =>
      `<th class="ccs-sort" data-sort="${k}" scope="col">${lab}${mark(k)}</th>`;

    const posSh = POSITIONS.map(
      (p) => `${th(`sh:${p.id}`, `${p.short} ${labs.sh}`)}${th(`shPct:${p.id}`, `${p.short} ${labs.sh}%`)}`
    ).join("");
    const posXg = POSITIONS.map(
      (p) => `${th(`xg:${p.id}`, `${p.short} ${labs.xg}`)}${th(`xgPct:${p.id}`, `${p.short} ${labs.xg}%`)}`
    ).join("");

    const head = `<tr>
      ${th("team", "Team")}
      ${th("shTot", `${labs.sh} Σ`)}
      ${posSh}
      ${th("xgTot", `${labs.xg} Σ`)}
      ${posXg}
    </tr>`;

    const bodyHtml = sortRows(rows)
      .map((t) => {
        const shAbsPct = POSITIONS.map(
          (p) =>
            `<td>${Math.round(t[`sh:${p.id}`] || 0)}</td><td class="cbp-pct">${t[`shPct:${p.id}`] || 0}%</td>`
        ).join("");
        const xgAbsPct = POSITIONS.map(
          (p) =>
            `<td>${fmtXg(t[`xg:${p.id}`])}</td><td class="cbp-pct">${t[`xgPct:${p.id}`] || 0}%</td>`
        ).join("");
        return `<tr>
          <th scope="row" class="sticky">${escapeHtml(t.team)}</th>
          <td>${Math.round(t.shTot)}</td>
          ${shAbsPct}
          <td>${fmtXg(t.xgTot)}</td>
          ${xgAbsPct}
        </tr>`;
      })
      .join("");

    els.table.innerHTML = `<div class="table-scroll"><table class="data-table ccs-league cbp-league">
      <thead>${head}</thead><tbody>${bodyHtml}</tbody>
    </table></div>
    <p class="footnote">SofaScore shots/xG conceded, split by the shooter’s FPL position (FWD / MID / DEF). Zones: 6-yard / penalty area (In box) / Outside. SoT only keeps on-target shots. % is share of that team’s filtered total. Venue = defending team’s home/away. Click headers to sort. Source: SofaScore (+ FPL position).</p>`;

    els.table.querySelectorAll("[data-sort]").forEach((el) => {
      el.addEventListener("click", () => setSort(el.dataset.sort));
    });
  }

  function render() {
    if (!started || !state.data) return;
    const rows = teamRows();
    if (els.status) {
      els.status.textContent = `${state.season || "—"} · GW ${state.gwFrom}–${state.gwTo} · ${venueLabel()} · ${zoneLabel()} · ${
        state.sotOnly ? "SoT only" : "All shots"
      } · ${rows.length} teams`;
    }
    if (els.note) els.note.textContent = state.data.note || "";
    renderTable(rows);
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  window.initConcedeByPos = init;
})();
