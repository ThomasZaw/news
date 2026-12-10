# Parabaik Daily redesign: build notes

Branch: `redesign`. Built in one cloud session, Roadmap T0 to T14, 10 Dec 2026.
These notes say how the old site maps into the new one, what was reused, what was decided and why,
and what could not be done here. Newest decisions are added at the end of each section.

## 1. How the old views map into the 5 tabs

The old site had 13 views inside one page (`#v-home`, `#v-weather`, … `#v-admin`) plus a news view with
topic hashes (`#all #myanmar #world …`). The new shell has 5 tabs. Every old hash still opens; the tab it
belongs to is highlighted and the old full view opens **inside** that tab with a "‹ back to tab" link.

| Old hash | Opens | What shows |
|---|---|---|
| `#home` | Today | New Today summary (same as `#today`) |
| `#all #myanmar #burmese #world #politics #business #stocks #sports #tech` | News | News tab with the matching chip pressed |
| `#saved` | News | News tab, "Saved" chip pressed (saved stories list, `pd-saved`) |
| `#weather` | Safety | Old full weather view (hourly chart, 7 days, station map) under a "‹ Safety" link |
| `#quakes` | Safety | Old earthquake view (map, list, weekly counts) inside Safety |
| `#enso` | Safety | Old El Niño view inside Safety |
| `#safety` | Safety | New Safety tab. The old danger map, fire hotspots, air and river cards stay at the bottom of it |
| `#calendar` | Life | Old full calendar (month grid, holidays, astrology) inside Life |
| `#prices` | Life | Old full prices view (gold, CBM rates, fuel, price news) inside Life |
| `#learn` | Life | Old Learn view (three words, quote, history, birthday tool) inside Life |
| `#admin` | Life (not in the tab bar) | Old owner page, unchanged: price entry + paste-and-fill parser |
| `#reminders` | Alerts | New 3-step Alerts screen; the old "My reminders" notes list is kept under it |
| `#about #privacy` | No tab active | Old About and Privacy views, reached from the footer |
| `#today #news #life #alerts` | New | New tab hashes |

The SEO pages made by `scripts/pages.py` (`/weather/`, `/earthquakes/`, `/my/…`) set `<meta name="pd-view">`
and `boot.js` turns that into a hash, so they keep working through the same table.

## 2. Existing code that is reused (not rewritten)

All of these live inside the `app.js` closure and keep their names, endpoints and storage keys.

| Feature | Functions reused | Storage / endpoint |
|---|---|---|
| Push alerts | `pushSub`, `enablePush`, `disablePush`, `savePrefs`, `getPrefs`, `pushState`, `testPush`, `post` | `pd-push`, `pd-prefs`; Worker `/subscribe`, `/unsubscribe`, `/prefs`, `/test`; VAPID public key `PUSH_KEY` unchanged |
| Saved stories | `PX.savedList`, `PX.isSaved`, `PX.toggleSave`, `PX.storyMenu` (ux.js) | `pd-saved` |
| Prices + admin | `loadPrices`, `ks`, `renderPrices`, `renderAdmin`, `parseFuel` | `data/prices.json`, Worker `/prices` |
| Theme | boot.js theme pick, `PD_THEME` toggle | `pd-theme` (JSON string) |
| Calendar | `md`, `mmLine`, `dayInfo`, `nextHoliday`, `renderDay`, `hmm` | `data/holidays.json`, `lib/ceMmDateTime.js` |
| Weather + hazards | `loadWx`, `wxAlerts`, `code`, `fireLevel`, `applyObs`, `loadDmh`, `dmhActive`, `loadRisk`, `pullQuakes`, `qAgo`, `loadAir`, `ENSO` | `pd-city`, `pd-town`, `pd-wx`; data files from the workflow |
| Text size | `size()` | `pd-size` (same key; values now −1…2, old 0…2 mean the same thing) |
| Language | `window.PD_LANG`, `setLang` (i18n.js) | `pd-lang` (JSON `"mm"`/`"en"`, as before) |
| Reminders | `renderNotes`, `drawNotes`, `syncReminder` | `pd-notes` |
| Emergency steps | `DO`, `emergencySteps` | kept in the page so it works offline |

## 3. Decisions

- **No sample data in the repo, no network here.** The cloud sandbox blocks every feed host (Google News,
  Open-Meteo, USGS, the Worker, parabaikdaily.com). To see the screens with realistic content I wrote
  `scripts/dev_sample_data.py`, which writes the same JSON files the workflow makes (`live.json`, `weather.json`,
  `dmh.json`, `risk.json`, `quakes.json`, `enso.json`, `prices.json`, `stations.json`, `hotspots.json`) from the
  prototype's 9 Dec 2026 stories plus a few US local stories to prove the filter drops them. These generated
  files are listed in `.gitignore`, so they are never committed. The workflow still makes the real ones.
- **`?demo=warning`** (dev only): fakes one active official DMH warning (cyclone watch, Bay of Bengal,
  40 min old), puts Yangon and Ayeyarwady on "warning", and turns Yangon's weather to heavy rain with strong
  wind. Used to screenshot the warning strip, red status box, "What to do now" + "Fire 191" and the Safety
  badge. It only changes data in memory on that page load; nothing is stored, and it does nothing without the
  query string.
- **Three status levels, not two.** The status box is green ("All clear in Yangon") only when nothing is
  active; gold "Be aware" when there is a watch-level hazard (e.g. thunderstorms possible) or a region on
  "be aware"; red "[n] warnings for [town]" for official DMH warnings < 24 h old or warning-level hazards.
  Green only for all clear, red only for danger (UIUX rules).
- **Alert types match what the Worker can send.** The Worker knows `quakes`, `weather`, `official`, `news`,
  `minMag` (4 or 5), `quiet` and `cities`. The prototype's "Fire hotspots" switch has no Worker support, so it
  is not shown (a switch that does nothing would be a dark pattern). Changing the Worker is out of scope.
  "Storms and floods" = `official` (DMH warnings); "Heavy rain, wind and heat" = `weather`.
- **Town for alerts** sets `prefs.cities` (as before). "All of Myanmar" = empty list (the Worker's existing meaning).
- **Language switch is instant** (no reload) and still writes `pd-lang` as before. On parabaikdaily.com it also
  moves the address between `/` and `/my/` with `history.replaceState`, so the Burmese SEO pages stay consistent.
- **Old styles for the full detail views are kept**, with old colour variables pointed at the new tokens, so
  the weather, quake, calendar, prices and admin pages pick up the new colours without a rewrite.

## 4. Risks

1. `app.js` is one 145 KB closure; the new screens are added inside it to reach the live data. A syntax error
   stops the whole page, so every task is checked for console errors in Playwright.
2. Service worker: only the cache name and the shell list change (T13). Push and notification handlers are
   byte-for-byte the same, checked with a diff.
3. Burmese strings are a first draft (prototype `MY` object plus new ones). Thiha must proofread
   `docs/redesign/burmese-strings.md`.
4. Real-device checks (Android Chrome push, Viber share, iPhone home-screen icon) cannot run in this sandbox.
   They are marked ⚠️ in the final report.

## 5. Could not do here (and why)

- Live feeds: the sandbox has no access to news or weather hosts (proxy refuses them). Filter tested on sample data.
- Real push delivery and Viber share need a real phone.
- Old detail views (7-day weather, earthquakes list, full calendar, prices page, learn page, about/privacy) keep their old, partial Burmese (several long sentences still English). They are one tap deep; a full translation is a follow-up for after Thiha proofreads `burmese-strings.md`.
- Lighthouse LCP under 2.5 s in its simulated mode: not reached (3.3–4.1 s with gzip). See T14: the measured LCP is 0.1 s on a fast link and 2.6 s on a throttled one; the rest is Lighthouse's model of ~430 KB of unminified files on a slow link, and minifying needs a build step, which the rules forbid.

## 6. Task log

(Added per task below.)
- **T0 Setup** ✅ `img/` has 58 WebP files (prototype set + weather, red safety and UI badges from the kit; `news-dark/light` renamed `news-fallback-dark/light` as UIUX §6 says). Workflow `cp` line now ends `… lib fonts img _site/` (docs/ still not published). Old site loads with 0 console errors with sample data (`checks/T0-old-site-*.png`). External hosts are blocked in the sandbox; the check script aborts those requests and counts them separately.
- **T1 Tokens and fonts** ✅ Tokens are plain `:root` / `:root[data-theme=dark]` blocks, not `light-dark()`, because iOS < 17.5 and older Android WebViews ignore `light-dark()` and would lose every colour; `boot.js` always sets `data-theme`. Computed colours of all 10 tokens equal the prototype's in both themes (Playwright check). Contrast (WCAG): `--soft` on `--bg` 7.12 / on `--card` 8.18 (light), 9.24 / 8.44 (dark); every text token ≥ 4.9:1 on every surface. One fail found and fixed later: white on Viber purple `#7360F2` is 4.48:1, so the Viber button uses `#6A55E8`. Root font size is `--fs × 16/17`, so the old `rem` views and the new `em` components both follow A−/A+. Noto Sans Myanmar from Fontsource (OFL 1.1). Screens: `checks/T1-*.png`.
- **T2 Shell and routing** ✅ Router check (`routes.js` in Playwright): 20 hashes, each shows exactly one view, the right tab has `aria-current="page"`, and the view has content; 0 page errors. After scrolling the Today page in 900 px jumps every 16 ms, 0 elements are hidden by a scroll animation (`PX.rise` is now a no-op; `.rise` CSS removed). Decisions: the earthquake strip (`#qalert`, M4+ near you within 6 h) stays, restyled as a slim gold "be aware" strip, because it is data from seismic agencies, not news; the red "Breaking" news block is gone (PRD #2), those stories still appear in News. The theme toggle is a labelled button in the footer and in Settings (the prototype header only has Search + language). Screens: `checks/T2-*.png`.

### T3 · Today screen ✅
- Check: Today height at 375 px = 2,346 px (light 2,344) < 2,400. 0 console errors. Screens: `checks/T3-today-375-light.png`, `T3-today-375-dark.png`, `T3-today-1280-light.png`, `T3-today-1280-dark.png`.
- First run was 2,426 px: the long footer note and tile labels picking up old uppercase `.k/.v` styles. Fixed by a one-sentence footer note and `p-`-prefixed tile classes.
- News images show the loading block in the check screenshots because outside hosts are blocked here; fallback art comes in T5.

### T4 · Weather card and status ✅
- `status()` in app.js joins: official DMH warnings < 24 h (`dmhActive()` + issue time), the existing `wxAlerts()` (level 2 = warning, level 1 = be aware) and `fireLevel()` (≥4 warning, 3 be aware). Air quality is only shown as text on all-clear days.
- The warning strip only shows **official DMH** warnings issued in the last 24 h (forecast-based alerts never make the strip). The Safety badge counts all warnings in the status box.
- `?demo=warning` (dev only, nothing stored): `demoDmh` adds a Cyclone watch issued 40 min ago, `demoRisk` puts Yangon/Ayeyarwady on warning and Bago/Mon on be-aware, `demoWx` sets heavy rain, 26°, 90 % rain, 45 km/h wind. Hooked into `loadDmh`, `loadRisk` and `applyObs`. Works on the live site too if someone types it, but only changes their own screen; remove before launch if Thiha prefers (one line each in the three loaders).
- Check: temperature bottom 341 px, status bottom 483 px, tab bar top 730 px at 375×812 → both visible without scrolling. At A+ (21 px) status bottom 671 px, still visible. Warning day: strip shown, badge "2", buttons "What to do now → #safety", "Fire 191 → tel:191", 0 errors. Screens: `checks/T4-calm-375-dark-viewport.png`, `T4-warning-375-light.png`, `T4-warning-375-dark.png`, `T4-calm-375-light-A+.png`; matches prototype `p-today-warn`.
- New component font sizes are in rem so A−/A+ scales them (html font-size follows `--fs`).

### T5 · News tab + relevance filter ✅
- `tag_items()` in `scripts/fetch_feeds.py` runs in `main()` after clustering. Myanmar (`mm`) = Burmese feeds, Myanmar outlets (`MM_OUTLETS`) or a Myanmar place in the title (`MMONLY`), plus `weather` stories already marked `mm`. Google News "Myanmar" results with no Myanmar link are moved to World if they name a neighbour, otherwise dropped.
- US local news is dropped by `us_local()`: US local outlet names (`US_LOCAL_SRC`: K/W call signs, Patch, "… Bee", Gazette/Courier/Dispatch…, ESPN, CBS Sports, The Hill, Politico), local words (county, sheriff, school board, high school, college football, NCAA, NFL/NBA…, downtown), and US states/cities in Myanmar/Burmese/weather feeds. A title with a Myanmar place is always kept (e.g. "Myanmar refugees in Indianapolis…"), except "Burma Road Cafe"-style business names. Big US national stories on world feeds ("Texas floods: 20 dead", BBC) are kept on purpose.
- Feed run: `python scripts/fetch_feeds.py data/live.json` → every feed host is blocked here (proxy 403), script ends "No headlines fetched". So the filter was tested on `scripts/dev_sample_data.py` (now calls `tag_items`): 26 sample stories → 21 kept, all 5 US local stories dropped (Mercy Hospital Springfield, Ohio State college football, downtown Atlanta premiere, Travis County budget, Burma Road Cafe Fresno). Stories in `mm`: DVB UN/ICC genocide ruling; The Star Thailand mine owners; The Irrawaddy kyat reference rate; Myanmar Now Ayeyarwady floods; GNLM Yangon electrical fires; BNI Mandalay rice; Myanmar Now national team (now Sports, after adding "championship|national team" to the sports words); Shan News coffee; BBC Burmese DMH cyclone; Irrawaddy Burmese gold price; Myanmar Now Burmese rice price.
- `data/live.json` is generated and git-ignored, not committed.
- Business and Sports chips also show Myanmar stories with that sub-topic. `#saved`, `#myanmar`, `#world`… open the matching chip.
- Save is a visible text button ("Save" / "Saved", 44 px) under each story; same `pd-saved` list as before.
- `phTile()` (old letter tiles, used by the old feed lists still shown inside Prices) now returns the news fallback art. Check: 0 letter tiles on the page.
- Check: chips switch in 28–78 ms (includes the Playwright click), counts mm 11, rg 1, wd 3, bz 5, sp 2, tc 2, all 21; 0 US local stories; 0 errors. Screens: `checks/T5-news-375-dark.png`, `T5-news-375-light.png`, `T5-news-myanmar-375-light.png`.

### T6 · Safety tab ✅
- `drawSafety()` builds summary (`statusBox(...,'p-sum')`), regions (`<details>` chips, open = reasons from `risk.json`), hazards (`row()`), guides (from the existing `DO` steps, same texts, Burmese when in Burmese mode). Emergency numbers are static HTML so they work with no data.
- The old `renderSafety()` now only draws the lower part (conditions, danger map, fire hotspots) into `#sf-map`; its emergency-contacts and what-to-do blocks were removed because the new tab shows them above. "Danger map, all 14 regions" and the Fire hotspots / Air rows scroll to that part.
- Check "all old safety content reachable within 1 tap": emergency numbers (on screen), what to do (1 tap opens a guide), conditions/air/river, danger map and region reasons (on screen), fire hotspots (on screen + row), earthquakes `#quakes`, weather `#weather`, El Niño `#enso` (1 tap each). 0 errors calm and warning day. Screens: `checks/T6-safety-375-dark.png` (full), `T6-safety-warning-375-light.png` (full), `T6-safety-warning-375-light-top.png`.

### T7 · Life tab ✅
- `drawLife()`: calendar card links to `#calendar` (full old calendar), holidays from `nextHolidays(3)` (uses the existing `dayInfo()`, so `data/holidays.json` official list wins, library calculation as fallback; multi-day holidays counted once). Prices reuse `priceRows()` (same as Today tiles). Learn cards and the birthday row open `#learn` (old Learn view with the birthday tool `ageTool`).
- `loadPrices()` now always calls `renderHome()` after loading (it used to only redraw when the old `home` view was open, which no longer exists).
- Check "#admin price entry still updates the table": the Worker is blocked here, so Playwright mocked `GET/POST <worker>/prices` (`scratchpad/admin.js`). Steps: open `#admin`, type owner key, paste a Burmese fuel post → "Filled 4 prices", type gold 7,450,000, Save → POST body `{gold_ygea:7450000, octane92:2650, octane95:2780, diesel:2720, premium_diesel:2890}`, message "Saved. The Prices page now shows them." Then `#life` table: Gold 7,450,000 Ks "Yangon market · just now", Octane 92 2,650 Ks, Diesel 2,720 Ks (before: "—, Not updated this week"). 0 errors. Screens: `checks/T7-life-375-light.png`, `T7-life-375-dark.png`, `T7-life-after-admin-375.png`.
- Real check on the live Worker still needed once merged (⚠️ Thiha: save one price in `#admin` and look at Life).

### T8 · Alerts tab ✅ (Android phone test ⚠️ Thiha)
- `drawAlerts()` only calls the existing functions: `enablePush()` → `pushSub()` → `post('/subscribe')`, `savePrefs()` → `POST /prefs`, `testPush()` → `post('/test')`, `disablePush()` → `POST /unsubscribe` + `s.unsubscribe()`, `pushState()`, `getPrefs()`. None of them changed. Same keys `pd-push`, `pd-prefs`, same VAPID `PUSH_KEY`, same `sw.js` registration.
- Prefs are the Worker's own fields: `quakes`, `minMag` (4/5, shown as "Strong earthquakes only"), `official` ("Storms and floods"), `weather` ("Weather in your town"), `news`, `quiet`, `cities`. Town step: one town → `cities:[town]`, "All of Myanmar" → `cities:[]` (Worker treats empty as every city). No "Fire hotspots" or "Extreme heat above 40 °C" switch as in the prototype, because the Worker has no such alert type; extreme heat is inside `weather`.
- While alerts are off, changes are stored in `pd-prefs` only and sent with the first subscribe (as before). While on, each switch saves straight away.
- Check (`scratchpad/alerts.js`): headless Chromium here cannot reach a real push service, so `pushManager` and `Notification` were stubbed and Worker calls recorded. Sequence: pick Mandalay (off → stored locally) · Turn on → `POST /subscribe {endpoint,keys}`, `POST /prefs {sub, prefs:{…cities:["Mandalay"]}}`, `pd-push`=1, applicationServerKey 65 bytes (the same VAPID key) · Breaking news off → `/prefs … news:false` · Quiet on → `/prefs … quiet:true` · Send test → `POST /test` · Turn off → `POST /unsubscribe {endpoint}`, `pd-push`=0, button back to "Turn on alerts". 0 errors. Screens: `checks/T8-alerts-off-375-dark.png`, `T8-alerts-on-375-dark.png`, `T8-alerts-375-light.png`.
- Not done here: a real subscribe + test push on an Android phone (needs a phone and the live Worker). ⚠️ Thiha: on Android Chrome open the preview, Alerts → Turn on → Send a test alert → Turn off.

### T9 · Burmese mode ✅ (proofreading ⚠️ Thiha)
- `lib/i18n.js`: `PD_STR` (56 static labels, keys = `data-t`/`data-ta` in index.html), `applyLang()`, new `setLang()` that switches without reload: stores `pd-lang`, re-labels, runs the old `D`/`P` walker (or restores English text it changed, kept in a WeakMap), then fires `pd-lang`; app.js redraws the open screen, chips, guides, footer and legacy view. On parabaikdaily.com the address moves between `/` and `/my/` with `history.replaceState` (a `<base href="/">` is added first so relative paths keep working, the same base the generated `/my/` pages already use). The `/my/` pages still force Burmese as before.
- Decision: labels drawn by app.js stay as inline pairs `T('English','မြန်မာ')` next to the code that uses them instead of being moved into lib/i18n.js. Moving ~270 pairs to keys would touch every renderer for no user gain and risk breakage; the proofreading list is generated from the code instead: `node scripts/dev_burmese_strings.js` → `docs/redesign/burmese-strings.md` (486 rows: static labels, app pairs with file:line, lists, templates, old table). Re-run it after any wording change.
- `cn()` gives Burmese town names in Burmese mode; `mmDate()` turns feed dates ("10 Dec 2026", "Dec 9") into Burmese; `whyT()` translates the danger-level reason templates from `fetch_feeds.py risk()`; `PD_TR()` translates weather alert messages.
- Kept in the original language on purpose (data, not UI): news headlines and outlet names, official DMH warning title/body, earthquake place names ("7 km S of Pyinmana"), Learn content (English word of the day and history text, by design), "Reported: <headline>" keeps the headline.
- Not done: the old detail views (7-day weather, earthquakes list, full calendar, prices page, learn page, about/privacy) keep their pre-redesign level of Burmese (the old `D`/`P` walker): several of their longer sentences are still English. They are one tap deep; translating them is a follow-up (listed in "Could not do").
- Checks (`scratchpad/mmcheck.js`, `mmclip.js`): (1) English words left on the 5 tabs in Burmese mode, calm and `?demo=warning`: only feed data (DMH warning text, quake place, Learn content). (2) Switch EN→MY on Safety: no reload (page marker survived), `lang=my`, heading "ဘေးကင်းရေး", tab "ဘေးကင်း", summary in Burmese, 429 ms incl. Playwright; MY→EN on News: chip "All", 0 Burmese labels left (except intended Burmese date line); reload keeps choice. (3) Clipping at sizes −1, 0, +1, +2 on all 5 tabs: 0 clipped or off-screen text (fixed: tagline ellipsis, price value ellipsis, temperature overlapping its label with Burmese digits, Safety badge). The weather card reports overflow only for its background art; no text leaves the card. 0 errors.
- Screens: `checks/T9-today-my-375.png`, `T9-news-my-375.png`, `T9-safety-my-375.png`, `T9-life-my-375.png`, `T9-alerts-my-375.png`, `T9-today-my-375-size-1.png`, `T9-today-my-375-size2.png` (warning day).

### T10 · Share today's brief ✅ (Viber on Android ⚠️ Thiha)
- `drawBrief()` draws on a 1080×1350 canvas with the dark tokens (fixed colours, so the picture looks the same whatever theme the sender uses). Fonts are loaded with `document.fonts.load` first; Burmese text wraps by word via `Intl.Segmenter`. Headlines = `topMM()` (Burmese sources first in Burmese mode), filled up to 3; long titles are cut to 2 lines with "…", and a headline is dropped if it would run into the footer.
- `openShare()` uses the existing `PX.sheet` (`<dialog>`: focus moves in, Escape/backdrop close, focus returns to the Share button). "Share to Viber or Telegram" calls `navigator.share({files:[png]})` when `navigator.canShare({files})` says yes; otherwise (desktop, old phones) it downloads `parabaik-brief-YYYY-MM-DD.png` and shows "Picture saved. Open Viber or Telegram and send it from your photos." Web Share cannot pick Viber directly, so one button opens the phone's share list (Viber and Telegram are in it); the prototype's separate Viber/Telegram buttons would have done the same thing.
- Check (`scratchpad/share.js`): canvas 1080×1350 in EN, MY and warning day; sheet opens with focus on the share button; headless Chromium has no file sharing, so the fallback ran: download `parabaik-brief-2026-12-10.png` + message (EN and MY); Escape closes; focus back on `#share-open`; 0 errors. Images: `checks/T10-brief-en.png`, `T10-brief-mm.png`, `T10-brief-en-warning.png`; sheets: `T10-sheet-en-375-light.png`, `T10-sheet-mm-375-dark.png`, `T10-sheet-en-warning-375-dark.png`.
- First drafts had the temperature running into the status box, the Burmese date colliding with the wordmark and the 3rd headline dropped; fixed and re-checked.
- Not done here: sharing to Viber from a real Android phone. ⚠️ Thiha: Today → Share → Share to Viber or Telegram → pick Viber.

### T11 · PC/iPad layout ✅
- CSS only (two media blocks at the end of `site.css`): ≥768 px content max 1180 px; Today = 2 columns (right column sticky); Life = calendar + learn left, prices right; News/Alerts max 760 px, story lines ≤ 68ch. ≥1024 px: `.p-tabs` becomes a 200 px left rail under the header (same links, icon + label, badge beside the label); Safety = summary/regions/hazards/numbers/guides left, danger map + hotspots right (sticky, scrolls inside).
- Check: 768, 1024, 1280, 1440 px: no horizontal scroll on any tab (only Leaflet map tiles extend past their own clipped map box, as normal), 0 errors. Screens: `checks/T11-today-{768,1024,1280,1440}.png`, `T11-safety-{768,1024,1280,1440}.png`, `T11-{news,life,alerts}-{768,1024,1440}-dark.png`, `T11-today-1440-dark-my.png`.

### T12 · States ✅
- `ERR` flags (wx, live, qk, risk, ed) are set where each loader gives up; `errBox()` shows the message + Try again (calls the same loader); `staleLine()` replaces the source line when weather (`wxAt()`) or `live.json` is > 2 h old; `mmClock()` writes Myanmar time ("7:05 am" / "နံနက် ၇:၀၅"); `netState()` writes the offline strip and is refreshed with each status redraw. Static `.sk` placeholders are in index.html so nothing is blank before app.js runs. Fixed an old chain: news (`pullLive`) only started after `edition.json` loaded; now it starts even when the edition fails.
- Check (`scratchpad/states-T12.js`):
  - **Slow 3G** (DevTools preset via CDP: 400 ms latency, 400 kbit/s): at 1.5 s weather, Across, board and news all show placeholders (before the fix: all 4 blank). At 4.5 s board has content, others still placeholders. All content at the end; full load 27 s on Slow 3G (data files are fetched uncompressed by the Python dev server; GitHub Pages gzips them). 0 errors. Screens `checks/T12-slow3g-1.5s-375.png`, `T12-slow3g-4.5s-375.png`, `T12-slow3g-done-375.png`.
  - **Data failing** (live, weather, risk, quakes blocked): weather card error + Try again, Across shows "Earthquakes · Couldn't load" + "Danger levels couldn't load" + Try again, news error + Try again; calendar and price tiles still work. Unblocking and tapping Try again in news → news content. 0 errors. Screen `T12-errors-375.png`.
  - **Offline** (first visit with the service worker, then `setOffline(true)` + reload, same as DevTools "Offline"): all 4 Today blocks show the cached content, strip "You're offline. Showing news from 11:29 am.", News tab has content. 0 errors. Screen `T12-offline-375.png`.
  - **Stale** (live.json and saved weather 3 h old): "Last updated 8:48 am · Refresh" on weather and news. Screen `T12-stale-375.png`.
  - **Empty**: News chips with no stories and Saved with none show a friendly line (T5); "No region on alert" / "No strong earthquakes" rows (T3/T6).

### T13 · Service worker ✅ (real phone push ⚠️ Thiha)
- Only line 3 of `sw.js` changed (full diff: `checks/T13-sw.diff`): cache name `parabaik-v3`; SHELL drops `noto-serif-myanmar-400.woff2` and adds `cormorant-600`, `noto-sans-myanmar-400/600/700` and the 43 `img/*.webp` files referenced by the code (15 kit images that nothing uses are not pre-cached). install/activate/fetch/push/notificationclick code is byte-for-byte the same. The old `activate` already deletes every cache that is not the current one, so `parabaik-v2` is removed on update.
- Removed `fonts/noto-serif-myanmar-400/600.woff2` (no CSS uses them); `zawgyiCheck()` and the About text now name Noto Sans Myanmar; `fonts/LICENSE.txt` updated.
- Check (`scratchpad/swtest-T13.js`, full headless Chromium, copy of the site on port 8081): register the **live** `sw.js` from `main` → cache `parabaik-v2`, deliver a push via DevTools protocol `ServiceWorker.deliverPushMessage` → notification "Test before update". Replace with the new `sw.js`, `registration.update()` → same scope `/`, same script `/sw.js`, same registration id (so existing push subscriptions stay attached), caches = `["parabaik-v3"]` only, 61 entries (62 after `lib/art.js` was added in T15; re-tested), new worker controls the page. Push again → notification "Test after update", data `{url:"./#safety"}`. Then offline + reload → page loads, 16 of 17 images from cache.
- Not proven here: delivery through the real push service (FCM/Apple) to a subscribed phone, because the sandbox cannot reach them. ⚠️ Thiha after merge: on a phone that already had alerts on, open the site once (it updates the worker), then use `#admin` "Send system alerts to this device" or Alerts → "Send a test alert".

### T14 · Speed + accessibility pass ✅ (Lighthouse LCP ⚠️, see below)
- Changes:
  - Leaflet (map library, ~150 KB) is no longer loaded on Today; `mapGate()` only loads it on a view that shows a map.
  - Images are downscaled to the size they are drawn at, 2× for sharp phones. Icons are 256 → 96 px, dividers 640 wide, news fallback 800×450, weather art 900 wide. `img/` went from 1190 KB to 354 KB.
  - Every `<img>` made by `img()` gets `loading="lazy"`, except the weather art.
  - The weather art is a real `<img fetchpriority="high">` in index.html. A 1-line inline script picks morning/afternoon/night by Myanmar hour. `boot.js` preloads it on Today, and `drawWx()` reuses that element instead of making a new one, so it never repaints.
  - The weather card has a fixed art height / min-height (24rem), so nothing jumps when data arrives.
  - The 7 scripts at the end of `<body>` have `defer`. They still run in the same order, before `DOMContentLoaded`, so i18n's listener still fires.
- Lighthouse mobile. Default throttling is the same for both. "local" = Python dev server (no gzip). "gzip" = a small dev server that gzips like GitHub Pages does (`scratchpad/gz.py`). Before = `origin/main` with the same sample data.

  | | Perf | Accessibility | Best pr. | SEO | LCP | CLS | TBT | FCP | Bytes |
  |---|---|---|---|---|---|---|---|---|---|
  | Before, local | 69 | 96 | 96 | 100 | 5.5 s | 0.065 | 60 ms | 4.1 s | 650 KB |
  | After, local | 75–78 | **100** | 96 | 100 | 5.4–6.5 s | 0.001–0.004 | 50–110 ms | 1.5–2.1 s | 800–816 KB |
  | Before, gzip | 71 | 96 | 96 | 100 | 3.3 s | **0.415** | 110 ms | 2.0 s | 339 KB |
  | After, gzip | **86–92** | **100** | 96 | 100 | 3.3–4.1 s | **0.004** | 20–30 ms | 1.5 s | 430 KB |

  On the gzip server the same Lighthouse run *observed* LCP at 113 ms, the same moment as first paint, and the LCP element is the weather art. The 3.3 s is Lantern's simulation of every request that starts before the art (fonts, CSS, scripts, data) on a modelled 1.6 Mbit/s link.
  Playwright on a throttled link (4× CPU, 1.6 Mbit/s, 150 ms RTT, uncompressed) measured LCP at 2.58 s.
  Getting the simulated value under 2.5 s would need minified/bundled JS and CSS (app.js is 183 KB raw), and that needs a build step, which the rules forbid. ⚠️ Thiha: after go-live, check the real-user LCP in PageSpeed Insights (field data) for parabaikdaily.com.
  Best practices is 96 for both because of a console message about blocked external hosts in the sandbox.
- INP: Playwright at 4× CPU tapped tabs, chips, Save, A+/A− and the language switch. The slowest interaction was 96–112 ms (the English/Burmese switch), so INP < 200 ms ✅ (`scratchpad/inp.js`).
- Keyboard-only (`scratchpad/kbd.js`): Tab went through every tab view (Today 28, News 52, Safety 41, Life 19, Alerts 18 stops). Every stop has a visible focus ring and an accessible name, with 0 misses. The share sheet opens with Enter, focus moves inside it, Esc closes it and focus returns to "Share" ✅.
- Images: all 19 images on Today have `width` and `height`. 10 below the fold are lazy, and the weather art is eager + high priority ✅.
- Regressions re-run after `defer` and the image change, all pass with 0 errors:
  - routes: all old hashes incl. `#admin`.
  - admin paste-and-fill + POST /prices.
  - alerts: /subscribe /prefs /test /unsubscribe.
  - news filter.
  - states (offline, stale, error).
  - Burmese check.
  - share brief.
  - SW update + push.
  - `burmese-strings.md` regenerated.
- Screens: `checks/T14-today-375-light.png`, `T14-today-375-dark.png`, `T14-today-375-mm.png`, `T14-today-1280-light.png`, `T14-today-1280-dark.png`, `T14-safety-375-light.png`, `T14-life-375-dark.png`. Today at 375 px is 2365 px tall (< 2400 ✅).
- Lighthouse JSON: `checks/T14-lighthouse-*.json`.

### T15 · Launch checklist (report only, nothing deployed)
Found and fixed during the checklist:
- **Content-Security-Policy.** The Worker serves parabaikdaily.com with `script-src 'self' https://static.cloudflareinsights.com` (no inline scripts). The small inline script T14 put after the weather picture would have been **blocked on the live site** (the local server sends no CSP, so no earlier test saw it). It is now `lib/art.js` (3 lines, also in the `sw.js` shell list). Check: a local server that sends the Worker's exact CSP header (`scratchpad/csp.py`), 9 views + share brief + Burmese mode → 0 CSP violations, art loads, app runs. The Worker and its CSP are unchanged.
- **Contrast.** axe-core (WCAG 2.1 A/AA) on 7 views × light/dark × English/Burmese found the old risk list's "be aware" label `#9A7400` at 3.99:1 (light) / 3.84:1 (dark). Level colours now use tokens: `--gold` for be aware, `--red` for danger. Re-run: 0 violations on 28 pages.
- **Warning strip.** It was an `<a role="alert">`. The alert role replaced the link role and left it with no accessible name (axe `link-name`, warning day only). Now `<div role="alert">` wraps a plain link. The look is unchanged. Re-run with `?demo=warning`: 0 violations on 12 pages (`checks/T15-warning-*.png`).
- **Privacy page.** Added the new share brief ("made on your phone, nothing sent"), the donation note (what is sent and kept), how to delete alert data (Alerts → Turn off calls `/unsubscribe`, which deletes the KV record), and RainViewer/EOX in the services list (`checks/T15-privacy-375-light.png`).

| Item | Result | Notes |
|---|---|---|
| Privacy policy | ✅ | `#privacy`: location, reminders, notifications, device settings, read aloud, visitor counts, news photos, share brief, donation note, deletion, services, no accounts. ⚠️ Thiha to read the wording; it is English only. |
| Terms | ⚠️ needs Thiha | There is no Terms page. "Limits you should know" in About covers the safety disclaimer. Decide whether a short Terms page is needed. |
| Cookie policy / banner | N/A | No cookies. Only `localStorage` for the user's own settings (essential). Cloudflare Web Analytics, if on, is cookieless. |
| Consent text on forms, no pre-ticked boxes | ✅ | Donation note: every field optional, says "Shown only to the owner", no checkboxes. Alerts: the browser permission prompt asks only after the user taps "Turn on alerts". The alert-type switches (quakes, warnings on by default) are which alerts to receive after opting in, not consent boxes. |
| Collect only needed data | ✅ | No account, no location upload (distance is worked out on the phone), alerts store only the push address + chosen types/town. |
| Third-party scripts and what they collect | ✅ | No third-party scripts: Leaflet, the calendar library and fonts are self-hosted (`lib/`, `fonts/`). The CSP allows only `static.cloudflareinsights.com` as an outside script; it is not in the code, and Cloudflare adds it only if Web Analytics is turned on (cookieless). Data/image requests: Open-Meteo, USGS/EMSC/GEOFON/CENC via the Worker, NASA GIBS, EOX, RainViewer, wsrv.nl and news sites' photos (all listed on Privacy). ⚠️ Thiha: confirm whether Web Analytics is on. |
| Way to request data deletion | ⚠️ needs Thiha | Alerts → Turn off deletes the push record. Local data: clear site data. **Donation notes** (kept on Cloudflare, last 200) have no self-serve delete and there is no contact address to ask. Add a contact (see below). |
| No dark patterns | ✅ | Donate is a quiet footer link, no nags, no countdowns, no confirm-shaming. Turning alerts off is one tap, the same size as turning them on. |
| No hidden fees | ✅ | Free, no ads, no paid tier; donations are voluntary. |
| No fake reviews / unsupported claims | ✅ | No reviews or testimonials. "Reported by N outlets" is counted by the feed script. About says alerts are estimates, not official warnings; official ones are labelled "DMH official warning". |
| Alt text | ✅ | Every icon has a visible text label and `alt=""` (decorative); the weather picture is decorative; news photos are `alt=""` next to their headline. axe `image-alt`: 0. |
| WCAG AA contrast, both themes | ✅ | axe 0 violations on 28 + 12 pages after the fix above; token pairs ≥ 4.9:1 (T1). |
| Full keyboard use + visible focus | ✅ | T14 `kbd.js`: 158 focus stops on 5 tabs, all with a visible ring and a name; share sheet: Enter opens it, Esc closes it, focus returns. |
| Business / contact details visible | ⚠️ needs Thiha | About says "made in Yangon and crafted by ZeonaX" and shows the KPay number. There is no email or contact form. Add a contact email (or Telegram/Facebook page) to About and Privacy. |
| Fonts and images licensed | ✅ fonts / ⚠️ images | Fonts: SIL OFL 1.1 (`fonts/LICENSE.txt`). Leaflet BSD-2 and the calendar library have licence files in `lib/`. NASA imagery is public domain. ⚠️ Thiha: (1) confirm ZX owns the Heritage Gold kit art in `img/`; (2) EOX Sentinel-2 cloudless tiles from 2018 on are CC BY-NC-SA 4.0 (non-commercial, credit needed): the site is free and credits EOX in About, but check this if ads or paid features come later. |
