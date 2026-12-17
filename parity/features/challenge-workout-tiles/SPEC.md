---
feature: challenge-workout-tiles
title: Challenge detail — workouts as mini tiles
version: 2
last_updated: 2026-12-17
owners: [ios, android]
design_ref: docs/screens/home/challenge-workouts-carousel-options.html (every case) · docs/screens/home/challenge-detail.html?v=mEl|mStd|fStd|fEl (in place)
---

# Challenge detail — workouts as mini tiles — SPEC (canonical contract)

On the challenge detail page of a **Multi** or **Full Body** challenge (Standard and Elimination), the two vertical
workout lists become one sideways-scrolling rail of small tiles: the **MULTI Elimination Today checklist** and the
**"How it's done"** card. The user's pick, 2026-12-16 ("horizontal card, not vertical … don't take too much space …
make it simple"). Only the lists change: when each card shows, its header, status pill, sub line and footer, every
other card on the page and everything a tap does stay as they are. Single-workout challenges don't change at all.

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| CWT-SCOPE-01 | Tiles only on MULTI and FULL_BODY challenges, Standard and Elimination; a single-workout challenge is unchanged | yes |
| CWT-SCOPE-02 | Only the two lists change: card visibility, header, status pill, sub line, footers and the other cards stay as they are | yes |
| CWT-UI-01 | One horizontal rail per card, in the existing order, scrolling sideways and running to the card's edges; the card no longer grows with the number of workouts | yes |
| CWT-UI-02 | A tile: the workout icon without a background tile (42), ▶ demo badge when a demo exists, the name (2 lines max), a value line (2 lines max); no row numbers | yes |
| CWT-STATE-01 | Today tile: value "done / target", a progress bar along the bottom edge; met → green tile + green bar + corner ✓ | yes |
| CWT-STATE-02 | Today Steps tile: corner "Auto" while not met; a spinner in the corner while its sync runs | yes |
| CWT-STATE-03 | Today tile for a workout the app can't record: value and bar only, nothing in the corner, no start | yes |
| CWT-STATE-04 | How it's done tile values: Multi Standard name only (Steps "Auto"); Multi Elimination "20 a day" / "5,000 steps / day"; Full Body "30 reps"; Full Body without a level name only | yes |
| CWT-RULE-01 | Today taps: tile → starts that workout (today's Start); icon with ▶ → demo; Steps tile → sync now; a met tile doesn't start | yes |
| CWT-RULE-02 | How it's done taps: icon → demo; the rest of the tile → today's row start (that workout / Full Body the routine) while the main button is Record / Start, else the demo; the Steps tile has no tap | yes |
| CWT-RULE-03 | ADDED v2 — the demo opened from the challenge page shows "Start workout" while that workout could start (member, running, still in); it closes the demo and starts that workout (Full Body: the routine); no button otherwise | yes |
| CWT-EDGE-01 | No demo: no ▶ badge; the icon is just part of the tile (no separate demo tap) | yes |
| CWT-COPY-01 | MODIFIED v2 — new copy: "Auto" on the Multi Standard Steps tile, "Start workout" in the demo (CWT-RULE-03); all other copy unchanged | yes |
| CWT-UI-03 | Accessibility: a tile reads as one element (name, value, state) with the demo as a separate action; ≥44 tap target for the icon | platform |
| CWT-UI-04 | Rail scrolling: native horizontal scroll that settles on a tile edge; no scroll indicator | platform |

## Details

### CWT-SCOPE-01
- MULTI (Standard / Elimination) and FULL_BODY (Standard / Elimination): the lists below become tiles.
- Single-workout (classic and Elimination): unchanged. It has no "How it's done" and its Elimination Today card shows
  one number and bar; there is nothing to scroll (decision D3).

### CWT-SCOPE-02
Unchanged, on purpose:
- When "How it's done" shows: never for one workout; hidden while the MULTI Elimination Today checklist shows; shown
  before the start, once ended, for an out member, for a watcher, for Standard and for Full Body.
- The MULTI Today card: header "Today · Day 3 of 14 · [clock] 5h 20m left", the status pill ("2 workouts left" /
  "Safe for today"), the footer ("Finish every workout to stay in." / "Come back tomorrow — same targets."), the green
  card once safe, the lives footer and the steps-deadline hint.
- "How it's done": header + sub ("Tap one to watch the demo" / "Penta · Medium · 1 round"), the Full Body footer
  ("135 reps in one full session").
- The Full Body Today card (state line + step strip), the Full Body Standard my card, the "You're out" card.

### CWT-UI-01
- The rail scrolls sideways inside the card; it bleeds to the card's left and right edges (the card's own padding
  becomes the rail's content inset), so the next tile peeks out. About 3½ tiles show on a 390-wide phone.
- Order: the challenge's pick order (Multi) / routine order (Full Body), as the rows today.
- The card's height no longer depends on the number of workouts: ≈230 for the Today card, ≈170 / ≈205 for "How it's
  done" without / with the Full Body footer (design page).

### CWT-UI-02
- Tile 92 × 106, radius 14, 1 border (`--border`), surface background; contents centred, top to bottom: icon, name,
  value. The icon is the colour workout icon at 42 with **no background tile** (the user: "remove bg for icon and a bit
  bigger icon"); the ▶ badge sits on its bottom-right corner as today.
- Name: 12, heavy, primary text, up to 2 lines ("Jumping / Jacks"). Value: 11, bold, secondary text, up to 2 lines
  ("5,000 steps / / day").
- No "1. / 2." numbers (decision D2).

### CWT-STATE-01
- Value: the line's value today without the unit: "14 / 20", "3,200 / 5,000" (grouped).
- Bar: 3 high along the tile's bottom edge, width = min(100 %, done / target), primary; green once met.
- Met: green-tinted tile (green 6 % on surface, green 35 % border), corner ✓ (18 green circle, white check).

### CWT-STATE-02
- Not met: a small "Auto" label in the corner (tertiary text on surface-alt); met: the ✓ as any tile.
- While that tile's own sync runs: the spinner replaces "Auto" in the corner.

### CWT-STATE-03
A workout code the app can't record (today's `.none` trailing): its fallback icon, no ▶, value + bar, empty corner,
tapping the tile does nothing.

### CWT-STATE-04
| Challenge | Tile value |
|---|---|
| Multi Standard | none (name only); the Steps tile: "Auto" (it was the sub line "Counted automatically from Apple Health" / "… Health Connect", D1) |
| Multi Elimination | "20 a day"; the Steps tile "5,000 steps / day" (today's values) |
| Full Body | "30 reps" (today's value per step) |
| Full Body without a level (older challenge) | none (name only), as the rows today |

### CWT-RULE-01
- Not-met rep tile: the whole tile is today's "Start" (that workout's AI recording, same call).
- Icon with ▶: today's demo (the icon's own tap, as on the line today).
- Steps tile: the whole tile is today's Steps-line tap (sync now; the Health access prompt first when access is
  missing).
- Met tile: no start (today's ✓ line has no Start, D4); its icon still opens the demo.

### CWT-RULE-02
- Icon: the demo (today's number + icon tap area).
- The rest of the tile: today's name / value / chevron tap area — starts that workout (Multi) or the whole routine
  (Full Body) while the main button is Record / Start; otherwise the whole tile opens the demo, as the row does today.
- The Steps tile: no tap, as the Steps row today (untappable since 2026-12-11, the user's call: "there's no demo to
  watch"). Only the Today checklist's Steps tile syncs (CWT-RULE-01).

### CWT-RULE-03
ADDED v2 (2026-12-17, the user: "In how it's done, add start workout button inside demo"; asked about upcoming /
eliminated / ended, picked "Only while running").
- The exercise demo opened from the challenge page (a "How it's done" tile, or a Today tile's ▶ icon) shows a
  primary **"Start workout"** button under the video when that workout could start right now: the same condition as
  CWT-RULE-02's tile start — a member, the challenge running, still in (the main button is Record / Start), and the
  app can record that workout. Full Body: any step's demo starts the whole routine, as its tiles do.
- Tap: the demo closes first, then that workout's camera opens (Multi: that workout; Full Body: the routine) — the
  same call the tile makes. One start per tap (no double launch).
- The demo follows the main button, not the tile: a Multi Elimination workout whose target is already met still shows
  "Start workout" in its demo while the main button is Record (more reps, as "Start a workout" allows), though the met
  tile itself doesn't start (D4).
- No button (the ✕ only, as today) when it couldn't start: not a member, before the start (Upcoming), eliminated,
  ended, or a workout the app can't record (D7).
- Tiles don't change: a member's tile while it runs opens the camera; otherwise the demo.
- Other demo screens (the workout camera's demo, Streak) don't change.

### CWT-EDGE-01
No demo for the exercise (e.g. sit-ups today): no ▶ badge and no separate icon tap; the tile does what CWT-RULE-01 /
-02 says for the rest of the tile (nothing, if there's nothing to do).

### CWT-COPY-01
- New: "Auto" as the Multi Standard Steps tile's value (same word as the Today checklist's existing "Auto").
- New (v2): "Start workout", the demo's button (CWT-RULE-03) — the same words on Multi and Full Body (on Full Body it
  starts the routine, so not "Start <exercise>").
- Unchanged: every other string on both cards.

### CWT-UI-03
- One accessibility element per tile: "Squats, 14 of 20" + "target reached" when met / "Syncing" while syncing; the
  hint says what a tap does ("Starts the workout" / "Syncs your steps from Apple Health / Health Connect" / "Shows how
  to do it").
- The demo stays reachable: a separate accessibility action (iOS) / a separate focusable icon (Android), as today.
- The icon's tap target is at least 44 (pt / dp), as today.

## Out of scope / deferred
- Single-workout challenges (D3).
- The Full Body Elimination Today card's step strip (it stays as it is).
- The workout picker sheet ("Start a workout") rows.
- Per-step progress for Full Body (the API has none).

## Changelog
- v1 (2026-12-16): initial spec — the user's pick "Mini tiles", Multi + Full Body only. Same day, before either app
  shipped: CWT-RULE-02 corrected — the "How it's done" Steps tile has no tap (as the row today), not a sync.
- v2 (2026-12-17): ADDED CWT-RULE-03 — "Start workout" in the demo while that workout could start; MODIFIED
  CWT-COPY-01. Decision D7.
