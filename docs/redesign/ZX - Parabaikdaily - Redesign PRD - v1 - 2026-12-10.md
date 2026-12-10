# ZX - Parabaikdaily - Redesign PRD - v1 - 2026-12-10

Owner: Thiha Thet Zaw (ZX). Status: approved direction (prototype), ready to build.
Prototype: `docs/redesign/prototype/index.html` (also published at https://claude.ai/artifact/E9rMuRFEgkouXLpHggGdvE, private).

## 1. Why
Parabaik Daily works and people use it every day, but a review on 9 Dec 2026 (375 px phone + 1440 px desktop) found:
1. Weather, the most important part for fire staff, starts about 665 px down on a phone.
2. The red "Breaking" block takes half the phone screen, even for an 8-hour-old foreign story.
3. Scroll fade-in animations leave blank dark gaps when scrolling fast.
4. News includes unrelated US local stories (hospital awards, college sports, film premieres).
5. Letter tiles ("D", "WC") look like broken images when a story has no photo.
6. Six "Clear" hazard tiles take space when nothing is happening.
7. Low-contrast small grey and gold text, hard for older readers.
8. The home page is about 5,500 px tall on a phone; everything has the same weight.

## 2. Goal
One sentence: **a calm, professional morning page where anyone, of any age, knows in 10 seconds whether today is safe and what matters.**
Clean structure, easy to use, still beautiful (royal Burmese parabaik look).

## 3. Users
- Everyday readers in Myanmar, all ages, including elders. Mostly phones, slow connections.
- Fire department staff (weather, warnings, hazards first).
- Burmese-first readers who need the whole site in Burmese.

## 4. What changes (in scope)
| # | Change | Why |
|---|---|---|
| 1 | **5 tabs, one job each:** Today, News, Safety, Life, Alerts | People always know what is where |
| 2 | **Today = summary.** Weather first, then a short safety list, calendar and prices, top 2 news, share card. Every section ends with "See all ›" into its tab | Shorter page, clear order |
| 3 | **Weather card** with one status line ("All clear in Yangon" or "2 warnings for Yangon") instead of six tiles | Answers "am I safe?" at once |
| 4 | **Warning strip:** slim red strip under the header, only for official Myanmar warnings | No more half-screen red block |
| 5 | **News tab** with section chips (All, Myanmar, Region, World, Business, Sports, Tech) and a relevance filter in the feed script | Myanmar first, no US local news |
| 6 | **Safety tab:** status summary, regions by status, live hazards, emergency numbers (191, 192, 199), "What to do in" guides | One place for safety |
| 7 | **Life tab:** Burmese calendar and holidays, prices table, word of the day, on this day, Burmese birthday | Daily-life info together |
| 8 | **Alerts tab:** 3 steps (town, alert types, quiet hours) on top of the existing push system | Easy setup for anyone |
| 9 | **Full Burmese mode:** every label in Burmese, Burmese font, taller line height | Many readers need Burmese |
| 10 | **Text size control** (A− / A+, 4 sizes, remembered) on Today | Older readers |
| 11 | **Source and time on every number** ("Central Bank · today", "Yangon Airport station · 7 min ago") | Looks and is trustworthy |
| 12 | **Share today's brief:** one image (weather, status, top 3 headlines, site address) sent to Viber/Telegram or saved | Growth through family groups |
| 13 | **New icon and art set** (Heritage Gold kit) in light and dark | Consistent, all icons with labels |
| 14 | **PC/iPad layout** (two columns) | Morning PC readers, fire stations |
| 15 | **Loading, error, offline and empty states** | Slow connections in Myanmar |
| 16 | Remove scroll fade-in; motion only as feedback | No blank gaps, smoother on cheap phones |

## 5. Not in this round (round 2)
- Burmese "Listen" voice, donation page redesign, per-town weather pages for Google, visitor analytics,
  fire station "Duty board", first-visit town picker, app store app, newsletter.

## 6. Must not break
Push alert subscriptions, home-screen icon/name, old hash links, `#admin` price entry, saved stories,
offline mode, KPay donate, existing localStorage keys, the feed pipeline. Details in `CLAUDE.md`.

## 7. Success checks
- On a 375 px phone, the temperature and the status line are visible without scrolling.
- Today page under 2,400 px tall on a 375 px phone at normal text size.
- LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on a mid-range Android (Lighthouse mobile).
- All text passes WCAG AA contrast in both themes; tap targets ≥ 44 px; every icon has a text label.
- Burmese mode: no English UI labels left; no clipped Burmese text at any of the 4 text sizes.
- No US local stories in Today or the Myanmar chip over a week of feeds.

## 8. Technical approach (no new stack)
Architecture stays the same: static site on GitHub Pages + Cloudflare Worker for push. No framework.
New code goes into the existing `index.html`, `site.css`, `app.js`, `ux.js`, `lib/i18n.js`, `scripts/fetch_feeds.py`.
Share image is drawn in the browser with `<canvas>` (no server). Details per task in the Roadmap.

## 9. Open questions
1. OPEN QUESTION: Thiha to proofread all Burmese strings (prototype wording is a first draft).
2. OPEN QUESTION: "Duty board" for fire stations: round 2 or sooner?
3. ASSUMPTION: default alert threshold for earthquakes stays as the current per-user setting (prototype shows M 4.5).
4. ASSUMPTION: emergency numbers 191 (fire), 192 (ambulance), 199 (police). Thiha to confirm before launch.
