/* Single source of truth for labels, tooltips, formats, and view configs. */
/** Appended in UI tips as "Source: …". FPL = FPL-Core / Opta match layer on this site. */
export function metricSource(key, view = "") {
  const m = METRICS[key];
  if (m?.source) return m.source;
  if (String(key).endsWith("_sf") || key === "BCT_xg") return "SofaScore";
  if (String(key).startsWith("US")) return "Understat";
  if (["BCC", "BCT", "BCS", "BCM"].includes(key)) {
    if (view === "teams" && key === "BCC") return "FPL";
    return "Understat";
  }
  if (key === "SiB" || key === "SiB-A") return view === "teams" ? "FPL" : "Understat";
  if (key === "BCC-A") return "FPL";
  return "FPL";
}

export function formatMetricTip(key, view = "") {
  const m = METRICS[key] || {};
  const tip = String(m.tip || m.label || key).trim();
  return `${tip}\nSource: ${metricSource(key, view)}`;
}

export const METRICS = {
  player: { label: "Player", tip: "Display name (web_name).", fmt: "text", sticky: true },
  team: { label: "Team", tip: "Club short name.", fmt: "text" },
  pos: { label: "Pos", tip: "FPL position.", fmt: "text" },
  Cost: { label: "£m", tip: "Current-season FPL price in £m. Do not divide by 10.", fmt: "1dp" },
  apps: { label: "Apps", tip: "Appearances (minutes > 0) inside the selected GW window.", fmt: "int" },
  mins_per_app: {
    label: "Min/App",
    tip: "Average minutes per appearance across the selected season / competition / venue — not only the window.",
    fmt: "1dp",
  },
  Pts: { label: "Pts", tip: "FPL points in the selected gameweeks (player_gw, one figure per GW).", fmt: "int" },
  G: { label: "G", tip: "Goals in the window (match / Opta layer). On the Teams page: goals scored.", fmt: "int", per90: true },
  A: { label: "A", tip: "Assists in the window.", fmt: "int", per90: true },
  PenG: { label: "PenG", tip: "Penalties scored in the window.", fmt: "int" },
  xG: { label: "xG", tip: "Expected goals (Opta match layer). Distinct from FPL expected_goals.", fmt: "2dp", per90: true },
  xA: { label: "xA", tip: "Expected assists (Opta).", fmt: "2dp", per90: true },
  xGI: { label: "xGI", tip: "Expected goal involvements = xG + xA (Opta).", fmt: "2dp", per90: true },
  Sh: { label: "Sh", tip: "Total shots.", fmt: "int", per90: true },
  SoT: { label: "SoT", tip: "Shots on target.", fmt: "int", per90: true },
  CC: { label: "CC", tip: "Chances created (key passes, FPL/Opta).", fmt: "int", per90: true },
  TiB: { label: "TiB", tip: "Touches in the opposition box. A creation / threat proxy.", fmt: "int", per90: true },
  BCC: {
    label: "BCC",
    tip: "Big chances created. Players: Understat (hidden chip — use BCC_sf). Teams: Opta big_chances.",
    fmt: "int",
    per90: true,
  },
  BCT: {
    label: "BCT",
    tip: "Big chances taken (Understat). Shots with xG > 0.27 in the window. Equals BCS + BCM. No SofaScore equivalent (hidden).",
    fmt: "int",
    per90: true,
    source: "Understat",
    hidden: true,
  },
  BCS: {
    label: "BCS",
    tip: "Big chances scored (Understat). Goals from shots with xG > 0.27. No SofaScore equivalent (hidden).",
    fmt: "int",
    per90: true,
    source: "Understat",
    hidden: true,
  },
  BCM: {
    label: "BCM",
    tip: "Big chances missed (Understat). Hidden on player tables — use BCM_sf. Distinct from Opta BCM_opta.",
    fmt: "int",
    per90: true,
    source: "Understat",
    hidden: true,
  },
  BCC_sf: {
    label: "BCC_sf",
    tip: "Big chances created (SofaScore lineup bigChancesCreated). Null when the player is unmapped or ingest failed — never filled with 0.",
    fmt: "int",
    per90: true,
    source: "SofaScore",
  },
  BCM_sf: {
    label: "BCM_sf",
    tip: "Big chances missed (SofaScore lineup bigChancesMissed). Distinct from Understat BCM and Opta BCM_opta.",
    fmt: "int",
    per90: true,
    source: "SofaScore",
  },
  SiB_sf: {
    label: "SiB_sf",
    tip: "Shots inside the box from SofaScore shot coordinates (six-yard + penalty area). Distinct from Understat SiB.",
    fmt: "int",
    per90: true,
    source: "SofaScore",
  },
  BCT_xg: {
    label: "BCT_xg",
    tip: "Big chances taken proxy from SofaScore shot xG: count of shots with xG > 0.3. Not a native SofaScore big-chance-taken field (API only publishes created + missed).",
    fmt: "int",
    per90: true,
    source: "SofaScore",
  },
  xGOT: { label: "xGOT", tip: "Expected goals on target (player shots).", fmt: "2dp", per90: true },
  CS: { label: "CS", tip: "Clean sheets in the window (FPL, Premier League).", fmt: "int" },
  Tkl: { label: "Tkl", tip: "Tackles (per 90 when listed as Tkl/90).", fmt: "2dp", always90: true },
  CBI: { label: "CBI", tip: "Clearances + blocks + interceptions, per 90.", fmt: "2dp", always90: true },
  DefCon: {
    label: "DefCon",
    tip: "Defensive contributions per 90. CBI + tackles, plus recoveries for MID/FWD; 0 for GK.",
    fmt: "2dp",
    always90: true,
  },
  Saves: { label: "Saves", tip: "Saves in the window.", fmt: "int", per90: true },
  GC: {
    label: "GC",
    tip: "Goals conceded while the player was on the pitch (FPL player_gw). Outfield match Opta GC is blank, so serving fills from player_gw / team_goals_conceded.",
    fmt: "int",
    per90: true,
  },
  xGOTf: { label: "xGOTf", tip: "On-target xG faced.", fmt: "2dp", per90: true },
  xGP: { label: "xGP", tip: "xG prevented via saves (goals_prevented).", fmt: "2dp" },
  npxG: { label: "npxG", tip: "Non-penalty xG from FPL-Core shots. If the shot join misses, xG − 0.79 × penalties scored.", fmt: "2dp", per90: true },
  F3: { label: "F3", tip: "Passes into the final third.", fmt: "int", per90: true },
  Dr: { label: "Dr", tip: "Successful dribbles.", fmt: "int", per90: true },
  YC: { label: "YC", tip: "Yellow cards.", fmt: "int" },
  Aer: { label: "Aer", tip: "Aerial duels won.", fmt: "int", per90: true },
  Clr: { label: "Clr", tip: "Clearances.", fmt: "int", per90: true },
  Int: { label: "Int", tip: "Interceptions.", fmt: "int", per90: true },
  Blk: { label: "Blk", tip: "Blocks.", fmt: "int", per90: true },
  Rec: { label: "Rec", tip: "Recoveries.", fmt: "int", per90: true },
  Cr: { label: "Cr", tip: "Accurate crosses.", fmt: "int", per90: true },
  SPxG: { label: "SPxG", tip: "Set-piece expected goals.", fmt: "2dp", per90: true },
  Bon: { label: "Bonus", tip: "FPL bonus points in the selected gameweeks.", fmt: "int" },
  BPS: { label: "BPS", tip: "Bonus point system score in the selected gameweeks.", fmt: "int" },
  PS: { label: "PS", tip: "Penalties saved.", fmt: "int" },
  SiB: {
    label: "SiB",
    tip: "Shots inside the box. Players: Understat shot_zone (hidden — use SiB_sf). Teams: Opta shots_inside_box (still shown).",
    fmt: "int",
    per90: true,
  },
  SvIB: { label: "SvIB", tip: "Saves inside the box (Opta).", fmt: "int", per90: true, source: "FPL" },
  "SiB-A": { label: "SiB-A", tip: "Shots inside the box conceded (Opta).", fmt: "int", source: "FPL" },
  HC: { label: "HC", tip: "High claims.", fmt: "int" },
  SW: { label: "SW", tip: "Sweeper actions.", fmt: "int" },
  USMin: { label: "US Min", tip: "Understat roster minutes. Kept separate from FPL/Opta minutes.", fmt: "int", source: "Understat", hidden: true },
  USxG: { label: "US xG", tip: "Understat expected goals from the mapped player-match roster.", fmt: "2dp", per90: true, source: "Understat", hidden: true },
  USxA: { label: "US xA", tip: "Understat expected assists from the mapped player-match roster.", fmt: "2dp", per90: true, source: "Understat", hidden: true },
  USnpxG: { label: "US npxG", tip: "Understat non-penalty expected goals when published on the roster row.", fmt: "2dp", per90: true, source: "Understat", hidden: true },
  USxGC: { label: "US xGChain", tip: "Understat xGChain: xG of possessions in which the player was involved.", fmt: "2dp", per90: true, source: "Understat", hidden: true },
  USxGB: { label: "US xGBuildup", tip: "Understat xGBuildup: xGChain excluding the final shot and key pass.", fmt: "2dp", per90: true, source: "Understat", hidden: true },
  USSh: { label: "US Sh", tip: "Understat shots from the mapped player-match roster.", fmt: "int", per90: true, source: "Understat", hidden: true },
  USKP: { label: "US KP", tip: "Understat key passes from the mapped player-match roster.", fmt: "int", per90: true, source: "Understat", hidden: true },
  DC_awards: {
    label: "DC",
    tip: "Number of gameweeks in the window where the player earned FPL DefCon points (DefCon ≥ position threshold).",
    fmt: "int",
    source: "FPL",
  },
  GI: { label: "GI", tip: "Goal involvements = G + A.", fmt: "int", per90: true, source: "FPL" },
  Pts: { label: "Pts", tip: "League points (3/1/0) in the window.", fmt: "int" },
  /** Team table: against metrics use short form + -A. */
  "G-A": { label: "G-A", tip: "Goals conceded.", fmt: "1dp" },
  "xG-A": { label: "xG-A", tip: "Expected goals conceded.", fmt: "2dp" },
  "Sh-A": { label: "Sh-A", tip: "Shots conceded.", fmt: "int" },
  "SoT-A": { label: "SoT-A", tip: "Shots on target conceded.", fmt: "int" },
  "BCC-A": { label: "BCC-A", tip: "Big chances conceded (Opta team).", fmt: "int" },
  "CC-A": { label: "CC-A", tip: "Chances created conceded (opponent’s CC in the same match).", fmt: "int" },
  Poss: { label: "Poss", tip: "Possession % (average in the window).", fmt: "1dp" },
  CS: { label: "CS", tip: "Team clean sheets in the window.", fmt: "int" },
  // Legacy aliases kept for older insight caches / tips
  GF: { label: "G", tip: "Goals for.", fmt: "1dp" },
  GA: { label: "G-A", tip: "Goals against.", fmt: "1dp" },
  xGf: { label: "xG", tip: "Expected goals for (team).", fmt: "2dp" },
  xGa: { label: "xG-A", tip: "Expected goals against (team).", fmt: "2dp" },
  ShT: { label: "Sh", tip: "Team shots.", fmt: "int" },
  SoTT: { label: "SoT", tip: "Team shots on target.", fmt: "int" },
  PtsT: { label: "Pts", tip: "League points (3/1/0) in the window.", fmt: "int" },
  CST: { label: "CS", tip: "Team clean sheets in the window.", fmt: "int" },
};

export const METRIC_GROUP_LABELS = {
  creativity: "Creativity",
  threat: "Threat",
  defending: "Defending",
  fpl: "FPL metrics",
  understat: "Understat only",
  sofascore: "SofaScore only",
};

export const VIEWS = {
  attackers: {
    page: "attackers",
    positions: ["Forward", "Midfielder"],
    columns: ["player", "team", "pos", "Cost", "apps", "Pts", "G", "xG", "npxG", "A", "xA", "xGI", "CC", "SoT"],
    metricGroups: {
      creativity: ["Dr", "F3", "Cr", "BCC_sf"],
      threat: ["SPxG", "xGOT", "Sh", "SiB_sf", "TiB", "BCT_xg", "BCM_sf"],
      defending: ["DefCon", "CBI", "Tkl", "Rec"],
      fpl: ["Bon", "BPS", "YC"],
      understat: ["USxGC", "USxGB", "BCC", "BCT", "BCS", "BCM", "SiB"],
      sofascore: ["BCC_sf", "BCM_sf", "SiB_sf", "BCT_xg"],
    },
    hiddenMetricGroups: ["understat"],
    defaultSort: "xGI",
    defaultDir: "desc",
    per90Keys: ["G", "A", "xG", "xA", "xGI", "Sh", "SoT", "CC", "SiB", "TiB", "xGOT", "npxG", "F3", "Dr", "Cr", "SPxG", "Rec", "USxGC", "USxGB", "BCC", "BCT", "BCS", "BCM", "BCC_sf", "BCM_sf", "SiB_sf", "BCT_xg"],
    always90Keys: ["Tkl", "CBI", "DefCon"],
    minMinsDefault: 60,
    positionFilter: true,
  },
  defenders: {
    page: "defenders",
    positions: ["Defender"],
    columns: ["player", "team", "pos", "Cost", "apps", "Pts", "CS", "GC", "DefCon", "G", "xG", "A", "xA", "xGI", "CC", "SoT"],
    metricGroups: {
      creativity: ["Dr", "F3", "Cr", "BCC_sf"],
      threat: ["SPxG", "xGOT", "Sh", "SiB_sf", "TiB", "BCT_xg", "BCM_sf"],
      defending: ["Clr", "Blk", "Int", "Tkl"],
      fpl: ["Bon", "BPS", "YC"],
      understat: ["USxGC", "USxGB", "BCC", "BCT", "BCS", "BCM", "SiB"],
      sofascore: ["BCC_sf", "BCM_sf", "SiB_sf", "BCT_xg"],
    },
    hiddenMetricGroups: ["understat"],
    defaultSort: "DefCon",
    defaultDir: "desc",
    per90Keys: ["G", "A", "xG", "xA", "xGI", "CC", "SoT", "Dr", "F3", "Cr", "SPxG", "xGOT", "Sh", "SiB", "TiB", "Clr", "Blk", "Int", "GC", "USxGC", "USxGB", "BCC", "BCT", "BCS", "BCM", "BCC_sf", "BCM_sf", "SiB_sf", "BCT_xg"],
    always90Keys: ["Tkl", "DefCon"],
    minMinsDefault: 60,
  },
  gk: {
    page: "gk",
    positions: ["Goalkeeper"],
    columns: ["player", "team", "pos", "Cost", "apps", "Pts", "CS", "GC"],
    metricGroups: {
      creativity: ["BCC_sf"],
      threat: ["BCM_sf", "SiB_sf", "BCT_xg"],
      defending: ["Saves", "SvIB", "xGOTf", "xGP", "PS"],
      fpl: ["Bon", "BPS", "YC"],
      understat: ["USxGC", "USxGB", "BCC", "BCT", "BCS", "BCM", "SiB"],
      sofascore: ["BCC_sf", "BCM_sf", "SiB_sf", "BCT_xg"],
    },
    hiddenMetricGroups: ["understat"],
    defaultSort: "Pts",
    defaultDir: "desc",
    per90Keys: ["Saves", "GC", "xGOTf", "SvIB", "USxGC", "USxGB", "BCC", "BCT", "BCS", "BCM", "BCC_sf", "BCM_sf", "SiB_sf", "BCT_xg"],
    always90Keys: [],
    minMinsDefault: 60,
  },
  teams: {
    page: "teams",
    columns: [
      "team",
      "apps",
      "Pts",
      "G",
      "xG",
      "Sh",
      "SoT",
      "SiB",
      "CC",
      "BCC",
      "G-A",
      "xG-A",
      "Sh-A",
      "SoT-A",
      "SiB-A",
      "CC-A",
      "BCC-A",
      "Poss",
      "CS",
    ],
    /** Visual split: Attack metrics left of Defence (-A) metrics. */
    columnSections: [
      { id: "lead", label: "", keys: ["team", "apps", "Pts"], className: "col-lead" },
      {
        id: "attack",
        label: "Attack",
        keys: ["G", "xG", "Sh", "SoT", "SiB", "CC", "BCC"],
        className: "col-attack",
      },
      {
        id: "defend",
        label: "Defence (-A)",
        keys: ["G-A", "xG-A", "Sh-A", "SoT-A", "SiB-A", "CC-A", "BCC-A"],
        className: "col-defend",
      },
      { id: "trail", label: "", keys: ["Poss", "CS"], className: "col-trail" },
    ],
    extraColumns: [],
    defaultSort: "xG",
    defaultDir: "desc",
    minMinsDefault: 0,
    directMetrics: true,
    hideSearch: false,
    hideMins: true,
    hidePer90: true,
    hideDetail: true,
    hidePlayers: true,
    hideCost: true,
  },
};

export const STORAGE_KEY = "fplpulse.v4";
export const PLAYER_WINDOWS = Array.from({ length: 38 }, (_, i) => i + 1);
export const INSIGHT_WINDOWS = Array.from({ length: 10 }, (_, i) => i + 1);
export const MIN_MINS_OPTIONS = [0, 30, 45, 60, 70, 80];