#!/usr/bin/env python3
"""Warm SofaScore cache via a real browser (bypasses urllib 403).

Double-click scripts/warm_sofascore.command, or:
  .venv/bin/python scripts/warm_sofascore.py

Opens a Chrome window on sofascore.com. If a captcha/cloudflare page appears,
complete it in that window. The script then pulls the Premier League match
list + missing shotmaps/lineups into .cache/sofascore so refresh.command can
rebuild SofaScore pages without live API access.
"""

from __future__ import annotations

import argparse
import json
import os
import signal
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from pipeline.sofascore.cache import cache_path, read_json, write_json  # noqa: E402
from pipeline.sofascore.config import (  # noqa: E402
    CACHE_DIR,
    SEASON_IDS,
    UNIQUE_TOURNAMENT_ID,
)

CHROME_APP = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
PROFILE_DIR = CACHE_DIR / "browser-profile"
CDP_PORT = 9222
START_URL = "https://www.sofascore.com/football/tournament/england/premier-league/17"
API_ORIGIN = "https://www.sofascore.com/api/v1"


def _say(msg: str) -> None:
    print(msg, flush=True)


def _parse_json_document(page) -> dict | list | None:
    """Parse JSON shown when Chrome navigates directly to an API URL."""
    try:
        text = page.locator("body").inner_text(timeout=15_000)
    except Exception:  # noqa: BLE001
        text = page.content()
    text = (text or "").strip()
    # Chrome sometimes wraps JSON in <pre>
    if text.startswith("<"):
        try:
            text = page.locator("pre").inner_text(timeout=5_000)
        except Exception:  # noqa: BLE001
            pass
    text = (text or "").strip()
    if not text or text[0] not in "{[":
        return None
    return json.loads(text)


def _api_fetch(page, path: str) -> dict | list | None:
    """Fetch JSON from SofaScore using the live browser session.

    1) In-page fetch (same as DevTools) with absolute www.sofascore.com URL.
    2) If that 403/404s (Cloudflare often soft-blocks scripted XHR), navigate the
       tab to the API URL and read the JSON document — that path usually works
       once the HTML site has loaded.
    """
    if not path.startswith("/"):
        path = "/" + path
    url = f"{API_ORIGIN}{path}"
    js = """
    async ([url]) => {
      try {
        const res = await fetch(url, {
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            'Accept': 'application/json, text/plain, */*',
          },
          credentials: 'include',
        });
        if (!res.ok) return { __error: res.status, __text: await res.text() };
        return await res.json();
      } catch (e) {
        return { __error: 'ERR', __text: String(e) };
      }
    }
    """
    try:
        data = page.evaluate(js, url)
    except Exception as err:  # noqa: BLE001
        data = {"__error": "ERR", "__text": str(err)}

    if isinstance(data, dict) and "__error" not in data:
        return data
    if isinstance(data, list):
        return data

    # Fallback: open the API URL as a normal navigation (bypasses many XHR blocks).
    err_bit = ""
    if isinstance(data, dict):
        err_bit = f"{data.get('__error')} {str(data.get('__text') or '')[:80]}"
    try:
        page.goto(url, wait_until="domcontentloaded", timeout=60_000)
        time.sleep(0.4)
        parsed = _parse_json_document(page)
        if parsed is not None:
            return parsed
    except Exception as err:  # noqa: BLE001
        err_bit = f"{err_bit} | nav: {err}".strip(" |")
    raise RuntimeError(f"API {path} failed ({err_bit or 'unknown'})")


def _wait_until_api_ok(page, season_id: int, *, timeout_s: float = 180.0) -> None:
    # rounds/standings are more reliable probes than events/last (which 404s on empty pages).
    probes = [
        f"/unique-tournament/{UNIQUE_TOURNAMENT_ID}/season/{season_id}/rounds",
        f"/unique-tournament/{UNIQUE_TOURNAMENT_ID}/season/{season_id}/standings/total",
        f"/unique-tournament/{UNIQUE_TOURNAMENT_ID}/seasons",
    ]
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        # Ensure we are on a SofaScore document before probing.
        try:
            href = page.url or ""
        except Exception:  # noqa: BLE001
            href = ""
        if "sofascore.com" not in href:
            try:
                page.goto(START_URL, wait_until="domcontentloaded", timeout=60_000)
            except Exception as err:  # noqa: BLE001
                _say(f"  … opening SofaScore ({err})")
                time.sleep(3)
                continue
        last_err: Exception | str = "no response"
        for probe in probes:
            try:
                data = _api_fetch(page, probe)
                if isinstance(data, dict) and (
                    "rounds" in data or "standings" in data or "seasons" in data
                ):
                    _say(f"  ✓ SofaScore API access OK ({probe.split('/')[-1]})")
                    return
            except Exception as err:  # noqa: BLE001
                last_err = err
                continue
        _say(f"  … waiting for site access ({last_err})")
        time.sleep(3)
    raise RuntimeError(
        "Timed out waiting for SofaScore access. "
        "If a captcha was shown, solve it in the Chrome window and run this again."
    )


def _collect_events(page, season_id: int) -> list[dict]:
    events: list[dict] = []
    seen: set[int] = set()
    rounds_payload: dict = {"rounds": []}
    try:
        rounds_payload = _api_fetch(
            page, f"/unique-tournament/{UNIQUE_TOURNAMENT_ID}/season/{season_id}/rounds"
        ) or {"rounds": []}
        rounds = rounds_payload.get("rounds") or []
    except Exception as err:  # noqa: BLE001
        _say(f"  rounds list failed ({err}); falling back to last/next pages")
        rounds = []

    write_json(
        cache_path(
            "unique-tournament",
            str(UNIQUE_TOURNAMENT_ID),
            "season",
            str(season_id),
            "rounds.json",
        ),
        rounds_payload if isinstance(rounds_payload, dict) else {"rounds": rounds},
    )

    for rnd in rounds:
        n = rnd.get("round")
        if n is None:
            n = rnd.get("id")
        try:
            batch = _api_fetch(
                page,
                f"/unique-tournament/{UNIQUE_TOURNAMENT_ID}/season/{season_id}/events/round/{n}",
            ) or {}
            for ev in batch.get("events") or []:
                eid = ev.get("id")
                if eid in seen:
                    continue
                seen.add(eid)
                events.append(ev)
            write_json(
                cache_path(
                    "unique-tournament",
                    str(UNIQUE_TOURNAMENT_ID),
                    "season",
                    str(season_id),
                    f"events-round-{n}.json",
                ),
                batch,
            )
            time.sleep(0.15)
        except Exception as err:  # noqa: BLE001
            _say(f"  round {n} failed: {err}")

    if not events:
        for kind in ("last", "next"):
            for page_n in range(20):
                try:
                    batch = _api_fetch(
                        page,
                        f"/unique-tournament/{UNIQUE_TOURNAMENT_ID}/season/{season_id}/events/{kind}/{page_n}",
                    ) or {}
                except Exception as err:  # noqa: BLE001
                    _say(f"  {kind}/{page_n} failed: {err}")
                    break
                chunk = batch.get("events") or []
                if not chunk:
                    break
                write_json(
                    cache_path(
                        "unique-tournament",
                        str(UNIQUE_TOURNAMENT_ID),
                        "season",
                        str(season_id),
                        f"events-{kind}-{page_n}.json",
                    ),
                    batch,
                )
                for ev in chunk:
                    eid = ev.get("id")
                    if eid in seen:
                        continue
                    seen.add(eid)
                    events.append(ev)
                time.sleep(0.15)
    return events


def _status_finished(ev: dict) -> bool:
    st = (ev.get("status") or {}).get("type") or ""
    code = (ev.get("status") or {}).get("code")
    return st == "finished" or code == 100


def _warm_event_details(page, event_ids: list[int], *, force: bool) -> tuple[int, int]:
    shot_n = lineup_n = 0
    total = len(event_ids)
    for i, eid in enumerate(event_ids, start=1):
        shot_path = cache_path("event", str(eid), "shotmap.json")
        lineup_path = cache_path("event", str(eid), "lineups.json")
        need_shot = force or read_json(shot_path) is None
        need_lineup = force or read_json(lineup_path) is None
        if need_shot:
            try:
                sm = _api_fetch(page, f"/event/{eid}/shotmap") or {}
                write_json(shot_path, sm)
                shot_n += 1
            except Exception as err:  # noqa: BLE001
                _say(f"  shotmap {eid}: {err}")
            time.sleep(0.12)
        if need_lineup:
            try:
                lu = _api_fetch(page, f"/event/{eid}/lineups") or {}
                write_json(lineup_path, lu)
                lineup_n += 1
            except Exception as err:  # noqa: BLE001
                _say(f"  lineups {eid}: {err}")
            time.sleep(0.12)
        if i == 1 or i % 25 == 0 or i == total:
            _say(f"  match details {i}/{total} (new shotmaps={shot_n}, lineups={lineup_n})")
    return shot_n, lineup_n


def _cdp_ready(port: int, *, timeout_s: float = 25.0) -> bool:
    deadline = time.time() + timeout_s
    url = f"http://127.0.0.1:{port}/json/version"
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.5) as resp:
                if resp.status == 200:
                    return True
        except (urllib.error.URLError, TimeoutError, OSError):
            time.sleep(0.4)
    return False


def _port_in_use(port: int) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/version", timeout=0.5):
            return True
    except (urllib.error.URLError, TimeoutError, OSError):
        return False


def _launch_system_chrome(port: int) -> subprocess.Popen | None:
    """Start a separate Google Chrome profile (does not touch your everyday Chrome windows)."""
    if not CHROME_APP.exists():
        return None
    PROFILE_DIR.mkdir(parents=True, exist_ok=True)

    # Reuse an already-running warmer Chrome on this port.
    if _port_in_use(port):
        _say("  Reusing warmer Chrome already open on this Mac…")
        return None

    cmd = [
        str(CHROME_APP),
        f"--remote-debugging-port={port}",
        f"--user-data-dir={PROFILE_DIR}",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-sync",
        START_URL,
    ]
    # Separate user-data-dir = second Chrome instance; everyday Chrome stays alone.
    return subprocess.Popen(
        cmd,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        start_new_session=True,
        env={**os.environ, "PLAYWRIGHT_BROWSERS_PATH": os.environ.get("PLAYWRIGHT_BROWSERS_PATH", "")},
    )


def _attach_browser(playwright, *, headed: bool):
    """Prefer real Chrome over CDP; fall back to Playwright channel=chrome / chromium."""
    chrome_proc = None
    if headed and CHROME_APP.exists():
        _say("Opening your real Google Chrome (not the test browser)…")
        chrome_proc = _launch_system_chrome(CDP_PORT)
        if chrome_proc and _cdp_ready(CDP_PORT):
            browser = playwright.chromium.connect_over_cdp(f"http://127.0.0.1:{CDP_PORT}")
            return browser, chrome_proc, "cdp-chrome"
        _say("  Could not attach to system Chrome; trying Playwright Chrome channel…")

    # channel=chrome uses the installed Google Chrome binary (better than bundled Chromium).
    try:
        browser = playwright.chromium.launch(
            channel="chrome",
            headless=not headed,
            args=["--disable-blink-features=AutomationControlled"],
        )
        return browser, None, "channel-chrome"
    except Exception as err:
        _say(f"  channel=chrome failed ({err}); trying bundled Chromium…")

    browser = playwright.chromium.launch(
        headless=not headed,
        args=["--disable-blink-features=AutomationControlled"],
    )
    return browser, None, "chromium"


def _first_page(browser):
    """Prefer an existing sofascore.com tab; never stick on chrome:// or a blank new tab."""
    sofascore_page = None
    any_page = None
    for ctx in browser.contexts:
        for pg in ctx.pages:
            any_page = any_page or pg
            try:
                url = pg.url or ""
            except Exception:  # noqa: BLE001
                url = ""
            if "sofascore.com" in url:
                sofascore_page = pg
                break
        if sofascore_page:
            break
    if sofascore_page:
        return sofascore_page
    if any_page:
        return any_page
    if browser.contexts:
        return browser.contexts[0].new_page()
    context = browser.new_context(locale="en-GB")
    return context.new_page()


def warm(*, seasons: list[str], force: bool, headed: bool) -> int:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        _say("Playwright is not installed. Run:")
        _say("  .venv/bin/pip install playwright")
        _say("  .venv/bin/playwright install chromium")
        return 1

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    _say("")
    _say("══════════════════════════════════════════════════")
    _say("  SofaScore cache warmer")
    _say("══════════════════════════════════════════════════")
    _say("Your normal Google Chrome will open on sofascore.com.")
    _say("")
    _say("What to do in that Chrome window:")
    _say("  1. If you see a captcha / checkbox, click it once.")
    _say("  2. Wait until the Premier League page looks normal")
    _say("     (scores / table — not 'Access denied').")
    _say("  3. Leave Chrome open; this Terminal keeps working.")
    _say("")
    _say("If the checkbox keeps saying 'Access denied':")
    _say("  • Refresh the page once (Cmd+R), wait 5 seconds, try again.")
    _say("  • Or click through any cookie banner first, then the checkbox.")
    _say("")

    chrome_proc = None
    mode = ""
    with sync_playwright() as p:
        try:
            browser, chrome_proc, mode = _attach_browser(p, headed=headed)
        except Exception as err:
            msg = str(err)
            if "Executable doesn't exist" in msg or "playwright install" in msg.lower():
                _say("")
                _say("Browser bits are missing. Close this window and run warm_sofascore.command again,")
                _say("or install Google Chrome from https://www.google.com/chrome/")
                return 1
            raise

        _say(f"  Connected via {mode}")
        page = _first_page(browser)
        try:
            page.goto(START_URL, wait_until="domcontentloaded", timeout=90_000)
        except Exception as err:  # noqa: BLE001
            _say(f"  Navigation note: {err} (continuing — page may already be open)")
        time.sleep(2)

        probe_season = seasons[-1] if seasons else "2026-2027"
        probe_id = SEASON_IDS[probe_season]
        _say("Waiting for SofaScore access (complete captcha in Chrome if shown)…")
        try:
            _wait_until_api_ok(page, probe_id, timeout_s=240.0)
        except RuntimeError as err:
            _say("")
            _say(str(err))
            _say("")
            _say("Tip: close this Terminal window, open regular Chrome yourself,")
            _say("visit sofascore.com and pass the check, then run the warmer again")
            _say("(it reuses a saved profile under .cache/sofascore/browser-profile).")
            try:
                browser.close()
            except Exception:  # noqa: BLE001
                pass
            if chrome_proc and chrome_proc.poll() is None:
                chrome_proc.send_signal(signal.SIGTERM)
            return 1

        for fpl_season in seasons:
            sid = SEASON_IDS.get(fpl_season)
            if sid is None:
                _say(f"Skip unknown season {fpl_season}")
                continue
            _say(f"→ Collecting matches for {fpl_season} (SofaScore season {sid})…")
            events = _collect_events(page, sid)
            payload = {"season_id": sid, "fpl_season": fpl_season, "events": events}
            index_path = cache_path(
                "unique-tournament",
                str(UNIQUE_TOURNAMENT_ID),
                "season",
                fpl_season,
                "events-index.json",
            )
            write_json(index_path, payload)
            finished = [e for e in events if _status_finished(e)]
            _say(f"  saved {len(events)} events ({len(finished)} finished) → {index_path.name}")

            eids = [int(e["id"]) for e in finished if e.get("id") is not None]
            _say(f"→ Fetching shotmaps/lineups for {len(eids)} finished matches…")
            sn, ln = _warm_event_details(page, eids, force=force)
            _say(f"  done: new shotmaps={sn}, new lineups={ln}")

        try:
            browser.close()
        except Exception:  # noqa: BLE001
            pass

    if chrome_proc and chrome_proc.poll() is None:
        # Leave Chrome open so the user sees success; only stop the debug session gently.
        try:
            chrome_proc.send_signal(signal.SIGTERM)
        except Exception:  # noqa: BLE001
            pass

    _say("")
    _say("DONE. Cache is warm.")
    _say("Next: double-click scripts/refresh.command and choose 1 (or 3 to also publish).")
    _say("")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Warm SofaScore disk cache via Chromium")
    ap.add_argument(
        "--season",
        action="append",
        dest="seasons",
        help="FPL season label (repeatable). Default: both mapped seasons.",
    )
    ap.add_argument("--force", action="store_true", help="Re-download shotmaps/lineups even if cached")
    ap.add_argument(
        "--headless",
        action="store_true",
        help="Do not show the Chrome window (may fail if captcha is required)",
    )
    args = ap.parse_args()
    seasons = args.seasons or list(SEASON_IDS.keys())
    return warm(seasons=seasons, force=args.force, headed=not args.headless)


if __name__ == "__main__":
    raise SystemExit(main())
