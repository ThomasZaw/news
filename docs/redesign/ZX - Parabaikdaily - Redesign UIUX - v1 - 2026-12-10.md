# ZX - Parabaikdaily - Redesign UIUX - v1 - 2026-12-10

The source of truth for the look is `prototype/index.html`. This doc explains the rules behind it.
When the prototype and this doc disagree, ask Thiha.

## 1. Feeling and direction
- Feeling: **calm, trustworthy, professional morning read**, for every age.
- Direction: ancient Burmese parabaik (folded palm-leaf manuscript) + clean modern layout.
- Signature: the gold **parabaik fold divider** between the safety part and the daily-life part of Today.
- Rules: one main (gold) button per section; red only means danger; green only means all clear; every icon has a word.

## 2. Design tokens (CSS custom properties, both themes with `light-dark()`)
| Token | Light (Golden Leaf) | Dark (Lacquer Night) | Use |
|---|---|---|---|
| `--bg` | `#F1E4C8` | `#140D09` | page |
| `--card` | `#FBF4E3` | `#21170F` | cards, tiles |
| `--card2` | `#F5EAD2` | `#2B1F15` | secondary buttons, inner controls |
| `--ink` | `#2E1F12` | `#F3E9D6` | main text |
| `--soft` | `#5A4628` | `#C2B293` | secondary text, sources (still ≥ 4.5:1) |
| `--gold` | `#7C560B` | `#DDB35A` | labels, links, main button |
| `--hi` | `#6B4A08` | `#F6DE9A` | headline numbers, active tab |
| `--line` | `#DCC9A2` | `#3A2C1E` | borders, dividers |
| `--jade` | `#1C6653` | `#5CC4AA` | all clear only |
| `--red` | `#A2331F` | `#FF9C84` | danger text only |
| status ok bg / border | `#E3EFE6` / `#9CC7B6` | `#17241D` / `#2F5C4E` | all-clear box |
| status bad bg / border | `#F7E0D8` / `#D99A88` | `#2E1510` / `#7A2E20` | warning box, strip |
- `data-theme="light|dark"` on `<html>` overrides the system setting (keep the existing `pd-theme` toggle).
- Icons are gold PNG/WebP. In light theme apply `filter: brightness(.5) saturate(1.3)` (class `.ic`) so they reach contrast.

## 3. Type
| Role | Font | Size (at base 17 px) |
|---|---|---|
| Page titles, big numbers, top headline | Cormorant Garamond 700 | 2.1em titles, 4.3em temperature, 1.45em headline |
| Body, labels, buttons | Hanken Grotesk 400–700 | 1em body, .94em buttons, .86–.88em secondary |
| Burmese (all Burmese text, and everything in Burmese mode) | Noto Sans Myanmar 400/600/700 | same sizes, `line-height: 1.75–1.8` |
- Self-host all fonts in `fonts/` as woff2 (add Noto Sans Myanmar; current site has Noto Serif Myanmar).
- Text size control: base `--fs` = 15 / **17** / 19 / 21 px; all component sizes in `em` so everything scales.
- Smallest text anywhere: 12 px (source lines only).

## 4. Spacing, shape, motion
- 4/8 px spacing scale. Page side padding 16–20 px. Section gap 24 px.
- Radius: 22 px weather card, 18–20 px cards and tiles, 14 px buttons and inputs, 22 px chips, 12 px small tags.
- Touch targets: 44 px minimum, main buttons 48–52 px.
- Motion: 150–200 ms, only for feedback (switches, sheet open, tab change). No scroll-triggered fade-ins.
  Everything off under `prefers-reduced-motion`.

## 5. Components (all in the prototype)
| Component | Notes |
|---|---|
| Header (sticky) | Wordmark + Burmese line; Search button (icon, aria-label); language button (shows "မြန်မာ", or "English" when in Burmese) |
| Warning strip | Under the header, only when an official Myanmar warning is active and < 24 h old. Icon, title, source + time, "Details" → `#safety` |
| Weather card | Art on the right (morning / afternoon / night by local time), solid colour behind the text on the left. Label, temperature, icon, condition, feels/high/rain, **status box**, buttons, source line |
| Status box | `ok`: green check + "All clear in [town]" + one-line summary. `bad`: "[n] warnings for [town]" + plain-words summary |
| List row | Icon 36 px, bold title, one-line detail, chevron. Whole row is the link |
| Tile | Icon, small label, big value, source line. Used for prices on Today |
| Chips | Horizontal scroll, one pressed (gold). News sections |
| Switch | Real checkbox + label, 52×32 track, green when on |
| Steps | Numbered cards (Alerts setup) |
| Tab bar | 5 tabs, icon 28 px + label 13 px (12 px in Burmese), active = tinted pill. Red count badge on Safety when warnings are active |
| Sheet | Bottom sheet for Share; focus moves in, Escape and backdrop close it, focus returns |
| Toast | One line, bottom, 2.4 s |
| "See all ›" link | Ends every Today section, goes to the tab |

## 6. Screens
### Today (`#today`, old `#home`)
Greeting (Burmese date line, "Mingalaba, [weekday]", date · town picker, text size) → weather card → "Across Myanmar"
(2 rows: latest notable earthquake, regions on alert) → fold divider → calendar tile (full width) + USD + gold tiles
→ "Myanmar news" (top story with image + 1 more) → "Send today's brief" card.
Warning day: strip on top, red status box, buttons become "What to do now" (→ Safety) + "Fire 191".

### News (`#news`)
Title + "From 40+ sources, checked against each other" → chips → top story with image → story list
(tag, headline, source · time · "reported by n outlets") → note "Every story names its source…".
No photo → use `img/news-fallback-dark|light.webp`, never letter tiles.

### Safety (`#safety`)
Status summary → "By region" (2-column chips: gold = be aware, red = warning) + link to danger map →
"Live hazards" rows (earthquakes, fire hotspots, El Niño) → "Emergency numbers" (191, 192, 199 as big tel: buttons) →
"What to do in" (earthquake, flood, fire, cyclone). Old `#quakes`, `#enso`, `#weather` open inside this tab.

### Life (`#life`)
Calendar card (Burmese date, weekday, era, Uposatha, next 3 holidays) → prices table (each row: name + source/time, value right-aligned;
missing values show "—" and "Not updated this week") → Learn (word of the day, on this day, Burmese birthday link).
Old `#calendar`, `#prices`, `#learn` open inside this tab.

### Alerts (`#alerts`, old `#reminders`)
Title + one-line promise → Step 1 town buttons → Step 2 switches (earthquakes, storms and floods, extreme heat,
fire hotspots, big Myanmar news) → Step 3 quiet hours (danger still comes through) → "Turn on alerts" → iPhone note.
Uses the existing push functions (`enablePush`, `disablePush`, per-user settings). If alerts are already on, show
"Alerts are on" + "Turn off".

## 7. Share today's brief
- Button on Today opens the sheet with a preview.
- Image 1080×1350 PNG drawn on `<canvas>`: wordmark, date + town, temperature + condition, status line, top 3 headlines,
  divider, "parabaikdaily.com". Dark theme always. Burmese mode = Burmese labels.
- Viber / Telegram: `navigator.share({files:[png]})` where supported; otherwise download the PNG and show
  "Picture saved. Open Viber and send it from your photos". Also offer "Copy link".

## 8. Burmese mode
- `lib/i18n.js` holds every UI string in English and Burmese (draft strings are in the prototype `MY` object).
- Toggle switches all labels instantly, sets `<html lang="my">`, uses Noto Sans Myanmar everywhere, remembers the choice.
- Headlines: in Burmese mode, Today and News prefer Burmese-language sources.
- Burmese numerals in Burmese mode for dates, times and counts.

## 9. PC and iPad
- ≥ 768 px: content max 1180 px. Today becomes 2 columns: left (greeting, weather, Across Myanmar, board), right (news, share).
- ≥ 1024 px: the tab bar becomes a left rail (same 5 items, icon + label). Header stays on top.
- News and Safety: list on the left, detail/map on the right where it helps. Never wider lines than ~70 characters.

## 10. States (every data block)
| State | What shows |
|---|---|
| Loading | Grey placeholder shapes the size of the real content (no spinners, no layout jump) |
| Error | "Weather couldn't load. Tap to try again." with a retry button; other blocks still work |
| Offline | Slim strip: "You're offline. Showing news from 7:05 am." Cached data stays visible |
| Empty | Friendly line, e.g. "No stories in this section yet this morning." / state art from `img/` |
| Stale (> 2 h old) | Source line turns into "Last updated 9:10 am" in `--soft` + a refresh link |

## 11. Accessibility checklist
Real `<button>`/`<a>`/`<input>` only; visible focus (3 px `--hi` outline); `aria-current` on the active tab;
`role="alert"` on the warning strip; decorative images `alt=""`; contrast AA in both themes;
works with text size 21 px without clipping; full keyboard use including the share sheet.

## 12. Assets
All from the Heritage Gold kit (master: `ZX - ZEO/ZX - Asset Library/Heritage Gold Kit/` on the PC).
Web copies used by the prototype are in `prototype/img/` (WebP). Copy the ones you use into `/img/` in the site.
