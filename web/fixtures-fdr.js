/* Fixtures page — GW × team FDR grid (Attacking / Defensive / Combined). */
(() => {
  const VIEWS = [
    { id: "combined", label: "Combined", key: "fdr_comb" },
    { id: "attacking", label: "Attacking", key: "fdr_att" },
    { id: "defensive", label: "Defensive", key: "fdr_def" },
  ];

  const state = {
    view: "combined",
    gwFrom: null,
    gwTo: null,
    histFrom: null,
    histTo: null,
    /** GWs hidden within the slider window (click × on header). */
    hiddenGws: new Set(),
    /** "overall" | number (GW) | "team" */
    sortBy: "overall",
    /** "asc" = easiest first / A–Z, "desc" = hardest first / Z–A */
    sortDir: "asc",
  };
  const els = {};
  let gridData = null;
  let scoredTeams = null;
  let gwControl = null;
  let histControl = null;

  function $(id) {
    return document.getElementById(id);
  }

  function fdrClass(n) {
    if (n == null || !Number.isFinite(Number(n))) return "fdr-na";
    return `fdr-${Math.max(1, Math.min(10, Math.round(Number(n))))}`;
  }

  function fmtXg(v) {
    if (v == null || !Number.isFinite(Number(v))) return "—";
    return Number(v).toFixed(2);
  }

  function viewKey() {
    return (VIEWS.find((v) => v.id === state.view) || VIEWS[0]).key;
  }

  function tipHtml(fx) {
    if (!fx) return "";
    if (fx.unrated) {
      return `<strong>${escapeHtml(fx.opp)} (${fx.venue})</strong>
        <div>FDR unavailable for this fixture (missing model / xG).</div>
        <div class="fdr-tip-note">Blank gameweeks show as —</div>`;
    }
    return `<strong>${escapeHtml(fx.opp)} (${fx.venue})</strong>
      <div class="fpl-tip-grid">
        <span>xG for</span><b>${fmtXg(fx.xg_for)}</b>
        <span>xG against</span><b>${fmtXg(fx.xg_against)}</b>
        <span>Attacking FDR</span><b>${fx.fdr_att ?? "—"}</b>
        <span>Defensive FDR</span><b>${fx.fdr_def ?? "—"}</b>
        <span>Combined FDR</span><b>${fx.fdr_comb ?? "—"}</b>
      </div>
      ${fx.provisional ? `<div class="fdr-tip-note">Provisional — limited current-season xG for one or both teams.</div>` : ""}`;
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function showTip(event, html) {
    if (!els.tip) return;
    els.tip.hidden = false;
    els.tip.innerHTML = html;
    els.tip.style.left = `${Math.min(window.innerWidth - 300, event.clientX + 14)}px`;
    els.tip.style.top = `${Math.min(window.innerHeight - 200, event.clientY + 14)}px`;
  }

  function hideTip() {
    if (els.tip) els.tip.hidden = true;
  }

  function bindTip(node, html) {
    const show = (e) => showTip(e, html);
    node.addEventListener("mouseenter", show);
    node.addEventListener("mousemove", show);
    node.addEventListener("mouseleave", hideTip);
    node.addEventListener("focus", () => {
      const r = node.getBoundingClientRect();
      showTip({ clientX: r.left + r.width / 2, clientY: r.bottom }, html);
    });
    node.addEventListener("blur", hideTip);
  }

  function clamp(x, lo, hi) {
    return Math.max(lo, Math.min(hi, x));
  }

  function roundHalfUp(x) {
    return Math.floor(x + 0.5);
  }

  function fdrFromDifficulty(difficulty, calibration) {
    const scale = Math.log(calibration > 0 ? calibration : 1.4);
    const raw = 5.5 + (4.5 * difficulty) / (scale || Math.log(1.4));
    return clamp(roundHalfUp(raw), 1, 10);
  }

  function difficultiesAndFdr(xgFor, xgAgainst, leagueXg, calibration) {
    const lg = Math.max(Number(leagueXg) || 1e-9, 1e-9);
    const xf = Math.max(Number(xgFor) || 1e-9, 1e-9);
    const xa = Math.max(Number(xgAgainst) || 1e-9, 1e-9);
    const attD = Math.log(lg / xf);
    const defD = Math.log(xa / lg);
    const combD = (attD + defD) / 2;
    return {
      xg_for: Math.round(xf * 1000) / 1000,
      xg_against: Math.round(xa * 1000) / 1000,
      fdr_att: fdrFromDifficulty(attD, calibration),
      fdr_def: fdrFromDifficulty(defD, calibration),
      fdr_comb: fdrFromDifficulty(combD, calibration),
    };
  }

  function project(fit, scoring, opposing, venue) {
    const v = venue === "H" ? Number(fit.venue_home) : Number(fit.venue_away);
    const att = Number((fit.attack || {})[String(scoring)] ?? 0);
    const deff = Number((fit.defense || {})[String(opposing)] ?? 0);
    return Math.exp(v + att + deff);
  }

  function scoreCell(fit, teamCode, fx) {
    const oppCode = fx.opp_code;
    const venue = fx.venue === "A" ? "A" : "H";
    const base = {
      opp: fx.opp,
      opp_code: oppCode,
      venue,
      match_id: fx.match_id,
      kickoff_utc: fx.kickoff_utc,
    };
    if (!fit?.ok || fit.league_xg == null || oppCode == null) {
      return {
        ...base,
        unrated: true,
        provisional: true,
        xg_for: null,
        xg_against: null,
        fdr_att: null,
        fdr_def: null,
        fdr_comb: null,
      };
    }
    const oppVenue = venue === "H" ? "A" : "H";
    const xgFor = project(fit, teamCode, oppCode, venue);
    const xgAgainst = project(fit, oppCode, teamCode, oppVenue);
    const scored = difficultiesAndFdr(xgFor, xgAgainst, fit.league_xg, fit.calibration || 1.4);
    const withData = new Set((fit.teams_with_data || []).map(Number));
    return {
      ...base,
      unrated: false,
      provisional: !withData.has(Number(teamCode)) || !withData.has(Number(oppCode)),
      ...scored,
    };
  }

  function activeFit(grid) {
    const hist = grid?.history;
    if (!hist?.fits) return null;
    const from = state.histFrom ?? hist.from;
    const to = state.histTo ?? hist.to;
    if (from == null || to == null) return null;
    return hist.fits[`${from}-${to}`] || null;
  }

  function rescoreTeams(grid) {
    const fit = activeFit(grid);
    const hist = grid?.history;
    const isDefault =
      fit &&
      hist &&
      state.histFrom === hist.from &&
      state.histTo === hist.to;

    // Default full-history window keeps server-scored cells (identical maths).
    if (isDefault || !fit) {
      scoredTeams = (grid.teams || []).map((t) => ({
        ...t,
        cells: (t.cells || []).map((c) => ({
          gw: c.gw,
          fixtures: (c.fixtures || []).map((fx) => ({ ...fx })),
        })),
      }));
      return scoredTeams;
    }

    scoredTeams = (grid.teams || []).map((t) => {
      const code = t.team_code;
      return {
        ...t,
        provisional: !(fit.teams_with_data || []).map(Number).includes(Number(code)),
        cells: (t.cells || []).map((c) => ({
          gw: c.gw,
          fixtures: (c.fixtures || []).map((fx) => scoreCell(fit, code, fx)),
        })),
      };
    });
    return scoredTeams;
  }

  /** GWs in slider window, minus any user-hidden columns. */
  function visibleGws(grid) {
    const all = grid.gws || [];
    if (!all.length) return [];
    const from = state.gwFrom ?? all[0];
    const to = state.gwTo ?? all[all.length - 1];
    return all.filter((g) => g >= from && g <= to && !state.hiddenGws.has(g));
  }

  function windowGws(grid) {
    const all = grid.gws || [];
    if (!all.length) return [];
    const from = state.gwFrom ?? all[0];
    const to = state.gwTo ?? all[all.length - 1];
    return all.filter((g) => g >= from && g <= to);
  }

  function overallScore(team, gws, key) {
    const vals = [];
    for (const cell of team.cells || []) {
      if (!gws.includes(cell.gw)) continue;
      for (const fx of cell.fixtures || []) {
        if (fx.unrated) continue;
        const v = Number(fx[key]);
        if (Number.isFinite(v)) vals.push(v);
      }
    }
    if (!vals.length) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }

  function gwScore(team, gw, key) {
    const cell = (team.cells || []).find((c) => c.gw === gw);
    if (!cell?.fixtures?.length) return null;
    const vals = cell.fixtures
      .filter((fx) => !fx.unrated && Number.isFinite(Number(fx[key])))
      .map((fx) => Number(fx[key]));
    if (!vals.length) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }

  function sortedTeams(teams, gws) {
    const key = viewKey();
    const rows = (teams || []).slice();
    const dir = state.sortDir === "desc" ? -1 : 1;

    if (state.sortBy === "team") {
      rows.sort((a, b) => String(a.short || "").localeCompare(String(b.short || "")) * dir);
      return rows;
    }

    const scoreOf = (t) => {
      if (state.sortBy === "overall") return overallScore(t, gws, key);
      return gwScore(t, Number(state.sortBy), key);
    };

    rows.sort((a, b) => {
      const sa = scoreOf(a);
      const sb = scoreOf(b);
      if (sa == null && sb == null) return String(a.short || "").localeCompare(String(b.short || ""));
      if (sa == null) return 1;
      if (sb == null) return -1;
      if (sa !== sb) return (sa - sb) * dir;
      return String(a.short || "").localeCompare(String(b.short || ""));
    });
    return rows;
  }

  function syncGwLabel() {
    if (els.gwLabel) els.gwLabel.textContent = `GW ${state.gwFrom}–${state.gwTo}`;
  }

  function syncHistLabel() {
    if (els.histLabel) els.histLabel.textContent = `GW ${state.histFrom}–${state.histTo}`;
  }

  function sortMarker(by) {
    if (state.sortBy !== by && String(state.sortBy) !== String(by)) return "";
    return state.sortDir === "desc" ? " ↓" : " ↑";
  }

  function setSort(by) {
    if (state.sortBy === by || String(state.sortBy) === String(by)) {
      state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    } else {
      state.sortBy = by;
      state.sortDir = "asc";
    }
    paint();
  }

  function hideGw(gw) {
    state.hiddenGws.add(Number(gw));
    if (String(state.sortBy) === String(gw)) state.sortBy = "overall";
    paint();
  }

  function showGw(gw) {
    state.hiddenGws.delete(Number(gw));
    paint();
  }

  function paintHiddenRow(grid) {
    if (!els.hidden) return;
    const win = windowGws(grid);
    const hidden = win.filter((g) => state.hiddenGws.has(g));
    if (!hidden.length) {
      els.hidden.hidden = true;
      els.hidden.innerHTML = "";
      return;
    }
    els.hidden.hidden = false;
    els.hidden.innerHTML = `<span class="fdr-hidden-label">Hidden GWs</span>${hidden
      .map(
        (g) =>
          `<button type="button" class="group-chip fdr-restore-gw" data-gw="${g}" title="Show GW ${g} again">GW ${g} +</button>`
      )
      .join("")}`;
    els.hidden.querySelectorAll("[data-gw]").forEach((btn) => {
      btn.addEventListener("click", () => showGw(Number(btn.dataset.gw)));
    });
  }

  function bindControls(grid) {
    const allGws = grid.gws || [];
    if (!allGws.length) return;

    const span = Math.min(grid.default_gw_span || 6, allGws.length);
    if (state.gwFrom == null || state.gwTo == null) {
      state.gwFrom = allGws[0];
      state.gwTo = allGws[Math.min(span - 1, allGws.length - 1)];
    } else {
      state.gwFrom = Math.max(allGws[0], Math.min(allGws[allGws.length - 1], state.gwFrom));
      state.gwTo = Math.max(allGws[0], Math.min(allGws[allGws.length - 1], state.gwTo));
      if (state.gwFrom > state.gwTo) [state.gwFrom, state.gwTo] = [allGws[0], allGws[allGws.length - 1]];
    }
    for (const g of [...state.hiddenGws]) {
      if (g < state.gwFrom || g > state.gwTo) state.hiddenGws.delete(g);
    }

    if (els.gwRange && window.mountDualRange && !gwControl) {
      gwControl = window.mountDualRange(els.gwRange, {
        min: allGws[0],
        max: allGws[allGws.length - 1],
        step: 1,
        from: state.gwFrom,
        to: state.gwTo,
        onInput: (a, b) => {
          state.gwFrom = a;
          state.gwTo = b;
          syncGwLabel();
          for (const g of [...state.hiddenGws]) {
            if (g < a || g > b) state.hiddenGws.delete(g);
          }
          if (state.sortBy !== "overall" && state.sortBy !== "team") {
            const g = Number(state.sortBy);
            if (!visibleGws(grid).includes(g) || state.hiddenGws.has(g)) state.sortBy = "overall";
          }
          paint();
        },
      });
    } else if (gwControl) {
      gwControl.setBounds(allGws[0], allGws[allGws.length - 1]);
      gwControl.set(state.gwFrom, state.gwTo);
    }
    syncGwLabel();

    const histGws = grid.history?.gws || [];
    if (histGws.length && els.histRange) {
      if (state.histFrom == null || state.histTo == null) {
        state.histFrom = grid.history.from ?? histGws[0];
        state.histTo = grid.history.to ?? histGws[histGws.length - 1];
      } else {
        state.histFrom = Math.max(histGws[0], Math.min(histGws[histGws.length - 1], state.histFrom));
        state.histTo = Math.max(histGws[0], Math.min(histGws[histGws.length - 1], state.histTo));
        if (state.histFrom > state.histTo) {
          state.histFrom = histGws[0];
          state.histTo = histGws[histGws.length - 1];
        }
      }
      if (window.mountDualRange && !histControl) {
        histControl = window.mountDualRange(els.histRange, {
          min: histGws[0],
          max: histGws[histGws.length - 1],
          step: 1,
          from: state.histFrom,
          to: state.histTo,
          onInput: (a, b) => {
            state.histFrom = a;
            state.histTo = b;
            syncHistLabel();
            rescoreTeams(grid);
            paint();
          },
        });
      } else if (histControl) {
        histControl.setBounds(histGws[0], histGws[histGws.length - 1]);
        histControl.set(state.histFrom, state.histTo);
      }
      if (els.histField) els.histField.hidden = false;
      syncHistLabel();
    } else if (els.histField) {
      els.histField.hidden = true;
    }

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
          paint();
        });
      });
    }
  }

  function render(fixturesPayload) {
    els.root = $("fixtures-fdr-root");
    els.grid = $("fixtures-fdr-grid");
    els.views = $("fixtures-fdr-views");
    els.status = $("fixtures-fdr-status");
    els.legend = $("fixtures-fdr-legend");
    els.tip = $("fixtures-fdr-tip");
    els.gwRange = $("fixtures-fdr-gw-range");
    els.gwLabel = $("fixtures-fdr-gw-label");
    els.histField = $("fixtures-fdr-hist-field");
    els.histRange = $("fixtures-fdr-hist-range");
    els.histLabel = $("fixtures-fdr-hist-label");
    els.hidden = $("fixtures-fdr-hidden");
    if (!els.root || !els.grid) return;

    gridData = fixturesPayload?.fdr_grid || null;
    if (!gridData?.teams?.length || !gridData?.gws?.length) {
      els.grid.innerHTML = `<p class="empty">Fixture difficulty grid unavailable${
        gridData?.model_note ? ` — ${escapeHtml(gridData.model_note)}` : "."
      }</p>`;
      if (els.status) els.status.textContent = "";
      return;
    }

    bindControls(gridData);
    rescoreTeams(gridData);

    if (els.legend) {
      els.legend.innerHTML = `
        <span class="fdr-leg-label">FDR</span>
        ${Array.from({ length: 10 }, (_, i) => i + 1)
          .map((n) => `<span class="fdr-swatch ${fdrClass(n)}" title="${n}">${n}</span>`)
          .join("")}
        <span class="fdr-leg-note">1 easiest · 10 hardest · click Σ / GW headers to sort · × hides a GW</span>`;
    }

    paint();
  }

  function paint() {
    const grid = gridData;
    if (!grid) return;
    const view = VIEWS.find((v) => v.id === state.view) || VIEWS[0];
    const gws = visibleGws(grid);
    paintHiddenRow(grid);

    if (state.sortBy !== "overall" && state.sortBy !== "team" && !gws.includes(Number(state.sortBy))) {
      state.sortBy = "overall";
    }

    const teams = sortedTeams(scoredTeams || grid.teams, gws);
    const key = view.key;
    const fit = activeFit(grid);

    if (els.status) {
      const lg = fit?.league_xg != null ? ` · league xG ${Number(fit.league_xg).toFixed(2)}` : grid.league_xg != null ? ` · league xG ${grid.league_xg}` : "";
      const histLab =
        state.histFrom != null && state.histTo != null ? ` · calibrated on GW ${state.histFrom}–${state.histTo}` : "";
      const sortLab =
        state.sortBy === "team"
          ? `Team ${state.sortDir === "desc" ? "Z–A" : "A–Z"}`
          : state.sortBy === "overall"
            ? `Σ ${state.sortDir === "desc" ? "hardest" : "easiest"} first`
            : `GW ${state.sortBy} ${state.sortDir === "desc" ? "hardest" : "easiest"} first`;
      const nObs = fit?.n_matches != null ? ` · ${fit.n_matches} matches` : "";
      els.status.textContent = `${grid.season || "—"} · GW ${state.gwFrom}–${state.gwTo}${histLab} · ${view.label} · ${sortLab}${lg}${nObs}${
        fit && fit.ok === false ? " · ratings unavailable" : grid.model_ok === false ? " · ratings unavailable" : ""
      }`;
    }

    let html = `<div class="table-scroll"><table class="data-table fdr-grid-table"><thead><tr>
      <th class="sticky fdr-th fdr-th-team${state.sortBy === "team" ? " is-sorted" : ""}" data-sort="team" scope="col" title="Sort by team">
        <button type="button" class="fdr-th-btn">Team${sortMarker("team")}</button>
      </th>
      <th class="fdr-th fdr-th-sum${state.sortBy === "overall" ? " is-sorted" : ""}" data-sort="overall" scope="col" title="Sort by mean FDR in visible GWs">
        <button type="button" class="fdr-th-btn">Σ${sortMarker("overall")}</button>
      </th>
      ${gws
        .map(
          (g) => `<th class="fdr-th fdr-th-gw${String(state.sortBy) === String(g) ? " is-sorted" : ""}" data-sort="${g}" scope="col">
        <button type="button" class="fdr-th-btn" title="Sort by GW ${g}">GW ${g}${sortMarker(g)}</button>
        <button type="button" class="fdr-th-hide" data-hide-gw="${g}" title="Hide GW ${g}" aria-label="Hide GW ${g}">×</button>
      </th>`
        )
        .join("")}
    </tr></thead><tbody>`;

    const tipQueue = [];

    for (const team of teams) {
      const overall = overallScore(team, gws, key);
      const overallLab = overall == null ? "—" : overall.toFixed(1);
      html += `<tr><th class="sticky fdr-team${team.provisional ? " is-provisional" : ""}" title="${escapeHtml(
        team.team || team.short || ""
      )}">${escapeHtml(team.short || "—")}${team.provisional ? "<sup>*</sup>" : ""}</th>`;
      html += `<td class="fdr-cell fdr-overall-cell"><span class="fdr-chip fdr-overall ${
        overall == null ? "fdr-na" : fdrClass(Math.round(overall))
      }"><strong class="fdr-num">${overallLab}</strong></span></td>`;

      for (const gw of gws) {
        const cell = (team.cells || []).find((c) => c.gw === gw) || { fixtures: [] };
        const fixtures = cell.fixtures || [];
        if (!fixtures.length) {
          html += `<td class="fdr-cell fdr-blank" title="No fixture assigned this GW"><span class="fdr-blank-mark">—</span></td>`;
          continue;
        }
        html += `<td class="fdr-cell${fixtures.length > 1 ? " fdr-dgw" : ""}">`;
        for (const fx of fixtures) {
          const fdr = fx.unrated ? null : fx[key];
          const label = fx.unrated ? "?" : fdr != null ? String(fdr) : "?";
          const cls = fx.unrated ? "fdr-unrated" : fdrClass(fdr);
          const prov = fx.provisional ? " ◌" : "";
          html += `<button type="button" class="fdr-chip ${cls}"
            aria-label="${escapeHtml(team.short)} vs ${escapeHtml(fx.opp)} ${fx.venue}, FDR ${label}">
            <span class="fdr-opp">${escapeHtml(fx.opp)} <small>(${fx.venue})</small></span>
            <strong class="fdr-num">${label}${prov}</strong>
          </button>`;
          tipQueue.push(fx);
        }
        html += `</td>`;
      }
      html += `</tr>`;
    }
    html += `</tbody></table></div>`;
    els.grid.innerHTML = html;

    els.grid.querySelectorAll(".fdr-th-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const th = btn.closest("[data-sort]");
        if (!th) return;
        const raw = th.dataset.sort;
        setSort(raw === "overall" || raw === "team" ? raw : Number(raw));
      });
    });
    els.grid.querySelectorAll("[data-hide-gw]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const gwsNow = visibleGws(grid);
        if (gwsNow.length <= 1) return;
        hideGw(Number(btn.dataset.hideGw));
      });
    });

    const buttons = [...els.grid.querySelectorAll(".fdr-chip:not(.fdr-overall)")];
    buttons.forEach((btn, i) => {
      if (tipQueue[i]) bindTip(btn, tipHtml(tipQueue[i]));
    });
  }

  window.renderFixturesFdrGrid = render;
})();
