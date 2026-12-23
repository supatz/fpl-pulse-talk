/** Shared tooltip footer: last N appearances as opp / GI(xGI) columns (latest left). */
(() => {
  const DEFAULT_LIMIT = 5;

  function num(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  /**
   * @param {object[]} rows players_matches rows
   * @param {{ playerCode: string|number, season: string, gwFrom?: number, gwTo?: number, limit?: number }} opts
   */
  function lines(rows, opts) {
    const pc = String(opts.playerCode ?? "");
    if (!pc || !Array.isArray(rows)) return [];
    const season = opts.season;
    const gwFrom = opts.gwFrom ?? 1;
    const gwTo = opts.gwTo ?? 38;
    const limit = Math.max(1, Number(opts.limit) || DEFAULT_LIMIT);
    const matches = rows
      .filter(
        (r) =>
          String(r.pc || r.pid) === pc &&
          (!season || r.s === season) &&
          Number(r.gw) >= gwFrom &&
          Number(r.gw) <= gwTo &&
          num(r.m) > 0
      )
      .sort((a, b) => {
        const gw = Number(b.gw) - Number(a.gw);
        if (gw) return gw;
        return String(b.mid || "").localeCompare(String(a.mid || ""));
      })
      .slice(0, limit);
    return matches.map((r) => ({
      gw: Number(r.gw),
      opp: r.opp || "—",
      home: !!r.h,
      xGI: num(r.xGI),
      GI: Math.round(num(r.G) + num(r.A)),
    }));
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function formatXgi(value) {
    return Number(value || 0).toFixed(2).replace(/\.?0+$/, "") || "0";
  }

  /** Compact HTML block for tip footer (empty string when no rows). */
  function html(rows, opts) {
    const items = lines(rows, opts);
    if (!items.length) return "";
    const cells = items
      .map((m) => {
        const title = `GW${m.gw} ${m.home ? "H" : "A"} ${m.opp}`;
        return `<div class="tip-recent-cell" title="${escapeHtml(title)}">
          <span class="tip-recent-opp">${escapeHtml(m.opp)}</span>
          <span class="tip-recent-val">${m.GI}(${formatXgi(m.xGI)})</span>
        </div>`;
      })
      .join("");
    return `<div class="tip-recent" aria-label="Recent matches">${cells}</div>`;
  }

  window.TipRecentMatches = { lines, html, DEFAULT_LIMIT };
})();
