#!/usr/bin/env bash
# Manual trigger — refresh merged dataset/site and/or push to GitHub (Netlify).
# Non-interactive (launchd): dataset only. Interactive Terminal: asks what to run.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

refresh_dataset() {
  if [[ ! -x "$ROOT/.venv/bin/python" ]]; then
    echo "Missing $ROOT/.venv — create it with:"
    echo "  /opt/homebrew/bin/python3.13 -m venv .venv && .venv/bin/pip install -r requirements.txt"
    return 1
  fi
  mkdir -p "$ROOT/logs"
  local us_ok=1
  local merge_ok=1
  local ss_ok=1
  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] refresh start" | tee -a "$ROOT/logs/refresh.log"
  "$ROOT/.venv/bin/python" "$ROOT/build.py" --refresh --skip-serving

  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] understat refresh start" | tee -a "$ROOT/logs/refresh.log" | tee -a "$ROOT/logs/understat_refresh.log"
  if ! "$ROOT/.venv/bin/python" "$ROOT/build_understat.py" --refresh --ingest-only; then
    us_ok=0
    echo "WARNING: Understat ingest failed (often DNS/network to understat.com). Will rebuild serving from existing Understat masters." | tee -a "$ROOT/logs/refresh.log" | tee -a "$ROOT/logs/understat_refresh.log"
  else
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] understat refresh done" | tee -a "$ROOT/logs/refresh.log" | tee -a "$ROOT/logs/understat_refresh.log"
  fi

  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] PL merge start" | tee -a "$ROOT/logs/refresh.log"
  if ! "$ROOT/.venv/bin/python" "$ROOT/build_pl_merge.py"; then
    merge_ok=0
    echo "WARNING: PL merge failed. Site player pages may keep the previous merge until understat.com is reachable." | tee -a "$ROOT/logs/refresh.log"
  fi

  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] site serving rebuild start" | tee -a "$ROOT/logs/refresh.log"
  "$ROOT/.venv/bin/python" "$ROOT/build_serving.py"
  "$ROOT/.venv/bin/python" "$ROOT/build_understat.py" --serving-only

  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] sofascore refresh start" | tee -a "$ROOT/logs/refresh.log" | tee -a "$ROOT/logs/sofascore_refresh.log"
  # Live SofaScore API usually 403s. Prefer cache rebuild; only --refresh index when warm cache is current.
  if ! "$ROOT/.venv/bin/python" "$ROOT/build_sofascore.py"; then
    ss_ok=0
    echo "WARNING: SofaScore ingest/serving failed. FPL and Understat serving were already written. Insights → SofaScore may be stale." | tee -a "$ROOT/logs/refresh.log" | tee -a "$ROOT/logs/sofascore_refresh.log"
  else
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] sofascore refresh done" | tee -a "$ROOT/logs/refresh.log" | tee -a "$ROOT/logs/sofascore_refresh.log"
    "$ROOT/.venv/bin/python" "$ROOT/build_serving.py"
  fi

  # WhoScored chances-sides is not in build_sofascore — rebuild serving from raw when present.
  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] whoscored chances-sides rebuild start" | tee -a "$ROOT/logs/refresh.log"
  if [[ -f "$ROOT/data/whoscored/raw/positional_2026-2027.json" ]]; then
    if ! "$ROOT/.venv/bin/python" "$ROOT/pipeline/whoscored/chances_sides.py"; then
      echo "WARNING: WhoScored chances-sides rebuild failed." | tee -a "$ROOT/logs/refresh.log"
    else
      echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] whoscored chances-sides rebuild done" | tee -a "$ROOT/logs/refresh.log"
    fi
  else
    echo "WARNING: No WhoScored raw file — #insights-chances-sides unchanged until a browser scrape merge." | tee -a "$ROOT/logs/refresh.log"
  fi

  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] refresh done" | tee -a "$ROOT/logs/refresh.log"
  if [[ "$us_ok" -eq 0 || "$merge_ok" -eq 0 || "$ss_ok" -eq 0 ]]; then
    echo
    echo "Partial refresh: FPL serving updated; Understat, PL merge, and/or SofaScore did not fully succeed."
    echo "Check network (understat.com / api.sofascore.com), then re-run option 1 or 3."
  fi
  # SofaScore often “succeeds” from stale cache after HTTP 403 — nudge the warmer.
  if grep -q "likely API 403 / stale" "$ROOT/logs/sofascore_refresh.log" 2>/dev/null; then
    echo
    echo "SofaScore looks behind FPL (stale cache / 403)."
    echo "Fix: double-click scripts/warm_sofascore.command, wait for DONE,"
    echo "then run this refresh again (option 1 or 3)."
  fi
  echo
  echo "Note: SofaScore / WhoScored new GWs need a browser warm/scrape when their sites block automation."
  echo "  SofaScore: scripts/warm_sofascore.command"
  echo "  WhoScored: ask Cursor to scrape + merge (not in this double-click alone)."
}

publish_git() {
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "This folder is not a git project yet."
    return 1
  fi
  if ! git remote get-url origin >/dev/null 2>&1; then
    echo "No GitHub remote named origin. Create the personal repo, then:"
    echo "  git remote add origin https://github.com/YOURUSER/YOURREPO.git"
    return 1
  fi
  git add -A
  if git diff --cached --quiet; then
    echo "No new file changes to commit."
  else
    echo
    read -r -p "Commit message [Update dashboard]: " msg || true
    msg="${msg:-Update dashboard}"
    if ! git commit -m "$msg"; then
      echo
      echo "Commit failed. If Git asked who you are, run these once in this folder"
      echo "(use your personal email, not the company one):"
      echo "  git config user.name \"Your Name\""
      echo "  git config user.email \"you@personal.com\""
      return 1
    fi
  fi
  echo "Pushing to GitHub (Netlify will pick this up)…"
  git push
}

MODE="${1:---interactive}"
if [[ "$MODE" == "--interactive" && -t 0 ]]; then
  echo
  echo "FPL Pulse Talk — what do you want to update?"
  echo "  1) Dataset only   (FPL + Understat masters + serving JSON for the site)"
  echo "  2) Git push only  (commit local changes and update GitHub / Netlify)"
  echo "  3) Both           (refresh data, then commit and push)"
  echo "  q) Cancel"
  echo
  read -r -p "Choose 1, 2, 3, or q: " choice || true
  case "${choice:-}" in
    1) MODE="dataset" ;;
    2) MODE="git" ;;
    3) MODE="both" ;;
    q|Q|"") echo "Cancelled."; exit 0 ;;
    *) echo "Unknown choice."; exit 1 ;;
  esac
elif [[ "$MODE" == "--interactive" ]]; then
  MODE="dataset"
elif [[ "$MODE" == "--dataset" ]]; then
  MODE="dataset"
elif [[ "$MODE" == "--git" ]]; then
  MODE="git"
elif [[ "$MODE" == "--both" ]]; then
  MODE="both"
else
  echo "Usage: $0 [--dataset|--git|--both]"
  exit 1
fi

case "$MODE" in
  dataset) refresh_dataset ;;
  git) publish_git ;;
  both) refresh_dataset && publish_git ;;
esac

if [[ -t 0 ]]; then
  echo
  read -r -p "Done. Press Return to close this window." _ || true
fi



