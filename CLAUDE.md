# Parabaik Daily — CLAUDE.md

Myanmar morning news, weather and safety site at parabaikdaily.com. ZX (ZeonaX) own product.
Global ZX rules: `ZX Projects/ZX - ZEO/ZX-RULES.md` on Thiha's PC. This file wins where they differ.

## Current work: 2026 redesign
Read these before coding, in order:
1. `docs/redesign/ZX - Parabaikdaily - Redesign PRD - v1 - 2026-12-10.md` (what and why)
2. `docs/redesign/ZX - Parabaikdaily - Redesign UIUX - v1 - 2026-12-10.md` (how it looks and behaves)
3. `docs/redesign/ZX - Parabaikdaily - Redesign Roadmap - v1 - 2026-12-10.md` (tasks, one at a time)

The approved design is the working prototype in `docs/redesign/prototype/index.html`.
Open it in a browser and match it. Assets: `docs/redesign/prototype/img/` (used by the prototype) and the full kit in `docs/redesign/assets/`.

## How the site works
- Static site: `index.html`, `site.css`, `app.js`, `ux.js`, `boot.js`, `lib/`, `fonts/`, `data/`.
- `.github/workflows/live.yml` fetches feeds every 15 min (`scripts/fetch_feeds.py`) and deploys to GitHub Pages
  on every push to `main`. Only the files listed in its `cp` line are published: add new folders (e.g. `img`) there.
- `worker/` + root `wrangler.toml`: Cloudflare Worker `parabaik-alerts` (push alerts, earthquakes, KV `SEEN`).
  Cloudflare Workers Builds deploys it from GitHub pushes.
- `docs/` is NOT published (not in the `cp` line). Keep it that way.

## Commands
- Local preview: `python -m http.server 8080` in the repo root, open http://localhost:8080
- Feed test: `python scripts/fetch_feeds.py data/live.json`
- Worker dev: `npx wrangler dev`

## Never break (people already use the site)
- `sw.js` stays at `/sw.js` with the same scope, and the VAPID keys stay the same. Otherwise every phone loses alerts.
- Home-screen name "Parabaik" and the `icon-*.png` files stay the same (iPhones never update them).
- Bump the cache name in `sw.js` (`parabaik-v2` → `parabaik-v3`) when the shell files change, and list new shell files.
- Old hash links keep working: `#home #weather #quakes #enso #safety #calendar #prices #learn #reminders #saved #about #privacy #admin`.
- `#admin` price entry and its paste-and-fill parser keep working.
- localStorage keys (`pd-theme`, `pd-push`, saved stories, alert settings) keep their names.

## Working rules
- Work on branch `redesign`. One Roadmap task per session: build it, run its "Done when" check, tick it, commit.
- Show Thiha what will change and wait for his "go" before merging to `main` (merge = live deploy).
- No secrets in the repo. Worker secrets live in Cloudflare (`wrangler secret put`).
- Keep `CHANGELOG.md` updated: date + what changed.
