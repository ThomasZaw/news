# Changelog

All changes to Parabaik Daily, newest first. Dates are Myanmar time.

## 2026-12-10 · Redesign (branch `redesign`, not live yet)
- T0: Added `img/` with the Heritage Gold icons, weather art, dividers, state art and news fallback images; the workflow now publishes `img/`. Added `scripts/dev_sample_data.py` (local preview only) and listed generated data files in `.gitignore`.
- T1: New colour tokens for Golden Leaf (light) and Lacquer Night (dark), exactly as UIUX §2. Self-hosted Noto Sans Myanmar 400/600/700. Text size now has 4 steps (15/17/19/21 px, `pd-size` −1…2) applied before first paint. Removed the glowing background art.
- T2: New shell: sticky header (wordmark, Search, language), slim warning strip slot, 5-tab bar (Today, News, Safety, Life, Alerts) and hash routing. Every old address opens inside its tab (e.g. `#quakes` → Safety, `#calendar` → Life, `#reminders` → Alerts, `#saved` → News). Removed the scroll fade-in animation and the red "Breaking" block. Theme switch and Settings moved to the footer.
