# ZX - Parabaikdaily - Redesign Roadmap - v1 - 2026-12-10

Branch: `redesign`. One task per Claude Code session: read PRD + UIUX, build the task, run its check,
tick it here, commit with the task number (e.g. `T3: Today screen`). Do not merge to `main` until T15 and Thiha's "go".

Check command for every task unless stated: `python -m http.server 8080`, then open http://localhost:8080 at
375 px (phone) and 1280 px, in light and dark, and compare with `prototype/index.html`. Report what you checked.

| # | Task | Done when |
|---|---|---|
| [x] T0 | **Setup.** Check out branch `redesign` (already on GitHub). Copy the WebP files the site needs from `docs/redesign/prototype/img/` to `/img/`; the full Heritage Gold kit (all weather, safety, daily-life, tab and state icons, backgrounds, textures, dividers, share image) is in `docs/redesign/assets/`. Add `img` to the `cp` line in `.github/workflows/live.yml`. Add `CHANGELOG.md`. | `img/` exists, workflow lists it, site still loads with no console errors |
| [x] T1 | **Tokens and fonts.** Replace colour variables in `site.css` with the UIUX §2 tokens (both themes). Self-host Noto Sans Myanmar woff2. Set `--fs` text size scale and use `em` in components. | Both themes match the prototype colours; contrast check passes for `--soft` on `--bg` and `--card` |
| [x] T2 | **Shell and routing.** New sticky header, 5-tab bar, hash routing `#today #news #safety #life #alerts`. Map old hashes: `#home→today`, `#weather #quakes #enso→safety`, `#calendar #prices #learn→life`, `#reminders→alerts`, `#saved→news`. Remove all scroll fade-in animations. | Every old link opens the right tab; fast scrolling never shows a blank area |
| [x] T3 | **Today screen.** Greeting, text size control (remembered), Across Myanmar rows, fold divider, board tiles, news (2 items), share card placeholder, "See all ›" links. | Phone page < 2,400 px tall; matches prototype |
| [x] T4 | **Weather card and status.** Art by time of day, solid text side, status box from existing alert data (ok/bad), source line, warning strip (official Myanmar warnings < 24 h only), warning-day buttons, Safety tab badge. | Temperature + status visible without scrolling at 375 px; warning day renders like the prototype (fake a warning in dev) |
| [x] T5 | **News tab + relevance filter.** Chips, story list, fallback image, trust note. In `scripts/fetch_feeds.py`: tag each story `mm / rg / wd / bz / sp / tc`; Today and Myanmar chip only `mm` (+ `rg` weather/disaster); drop US local news (blocklist of US state/college/local outlet patterns). | Run the script: no US local stories in `mm`; chips filter instantly; no letter tiles anywhere |
| [x] T6 | **Safety tab.** Summary, regions by status, live hazards rows, emergency numbers, "What to do in" guides (reuse existing emergency steps). Old weather/quakes/ENSO views open inside it. | All old safety content reachable within 1 tap |
| [x] T7 | **Life tab.** Calendar card + next 3 holidays from `data/holidays.json`, prices table with sources and "Not updated" state, Learn cards from `data/edition.json`, Burmese birthday link. | `#admin` price entry still updates the table |
| [x] T8 | **Alerts tab.** 3-step layout on top of existing push code; "Alerts are on / Turn off" state; iPhone note. | Subscribe and unsubscribe still work on Android Chrome; settings saved as before |
| [x] T9 | **Burmese mode.** Move all UI strings to `lib/i18n.js` (EN + MY), language button, Burmese font + line height, Burmese numerals, remembered choice. **Thiha proofreads.** | No English UI label left in Burmese mode; no clipped text at all 4 text sizes |
| [x] T10 | **Share today's brief.** Sheet + canvas image 1080×1350, Web Share with file, download fallback, copy link. | Image correct in EN and MY; shares to Viber on an Android phone |
| [x] T11 | **PC/iPad layout.** 2 columns ≥ 768 px, left rail ≥ 1024 px (UIUX §9). | Clean at 768, 1024, 1280, 1440 px |
| [x] T12 | **States.** Loading placeholders, error + retry, offline strip, empty, stale (UIUX §10). | Throttle to "Slow 3G" and go offline in DevTools: no blank or broken blocks |
| [x] T13 | **Service worker.** Cache `parabaik-v3`, add new shell files (`img/*`, new fonts). Keep `/sw.js` path, scope and push handlers unchanged. | Existing subscription still receives a test push after update |
| [x] T14 | **Speed + accessibility pass.** Lighthouse mobile, keyboard-only run, screen-reader labels, image sizes/`width`/`height`, lazy-load below the fold. | LCP < 2.5 s, CLS < 0.1, INP < 200 ms; Accessibility ≥ 95 |
| [ ] T15 | **Launch.** ZX launch checklist (ZX-RULES §5), update About/Privacy if anything changed, show Thiha the diff summary, merge to `main` only after his "go". | Live site matches prototype; push alerts still arrive; CHANGELOG updated |

T15 status: checklist done and fixes committed on `redesign` (see BUILD-NOTES §T15). Not ticked: merge to `main` and the live checks wait for Thiha's "go".

## Notes
- Round 2 (not now): Burmese "Listen", donation page, per-town SEO pages, Cloudflare Web Analytics, first-visit town picker, fire station Duty board.
- If a task turns out bigger than one session, split it (T5a, T5b) and update this table first.
