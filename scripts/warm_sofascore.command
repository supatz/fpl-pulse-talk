#!/usr/bin/env bash
# Double-click in Finder: open a real Chrome session, warm SofaScore cache, then
# tell you to run refresh.command so Insights pages catch up.
cd "$(dirname "$0")/.." || exit 1
ROOT="$(pwd)"
LOG="$ROOT/logs/sofascore_warm.log"
mkdir -p "$ROOT/logs"

echo ""
echo "SofaScore warmer — your real Google Chrome will open."
echo "If you see a captcha, complete it there, then wait for DONE."
echo "(If it says Access denied: press Cmd+R, wait a few seconds, try again.)"
echo "Log: $LOG"
echo ""

if [[ ! -x "$ROOT/.venv/bin/python" ]]; then
  echo "ERROR: Python virtualenv missing at .venv — ask Cursor to recreate it."
  read -r -p "Press Enter to close…"
  exit 1
fi

# Finder double-click must NOT inherit Cursor's sandbox browser path.
unset PLAYWRIGHT_BROWSERS_PATH
export PLAYWRIGHT_BROWSERS_PATH="${HOME}/Library/Caches/ms-playwright"

# Ensure Playwright package + Chromium binary exist (first run / after upgrades).
if ! "$ROOT/.venv/bin/python" -c "from playwright.sync_api import sync_playwright" 2>/dev/null; then
  echo "Installing Playwright package (one-time)…"
  "$ROOT/.venv/bin/pip" install "playwright>=1.49"
fi

need_browser=0
if ! "$ROOT/.venv/bin/python" - <<'PY' 2>/dev/null
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    # Raises if the Chromium executable is missing.
    browser = p.chromium.launch(headless=True)
    browser.close()
print("ok")
PY
then
  need_browser=1
fi

if [[ "$need_browser" -eq 1 ]]; then
  echo "Downloading Chromium for Playwright (one-time, may take a minute)…"
  "$ROOT/.venv/bin/playwright" install chromium
fi

"$ROOT/.venv/bin/python" "$ROOT/scripts/warm_sofascore.py" 2>&1 | tee -a "$LOG"
status=${PIPESTATUS[0]}

echo ""
if [[ "$status" -eq 0 ]]; then
  echo "Warm succeeded. Next step:"
  echo "  1. Double-click scripts/refresh.command"
  echo "  2. Choose 1 (data only) or 3 (data + publish)"
else
  echo "Warm failed (exit $status). Scroll up for the error, or ask Cursor."
fi
echo ""
read -r -p "Press Enter to close this window…"
exit "$status"
