---
feature: home-today
title: Home "Today" section (Bento)
version: 1.9
last_updated: 2026-12-06
owners: [ios, android]
design_ref: docs/screens/home/today-section.html?only=D
---

# Home "Today" section (Bento): SPEC (canonical contract)

On Home, one **Today** section replaces three: the Streak card, **My Activities** and **My Challenges**. It is a
Bento grid of tiles (streak, steps, stats strip), a sideways workout rail, and a sideways challenge rail. Every feature
the three sections had stays. New: each running challenge shows **today's status** (from the backend's optional
`today` block). Source prompt: `Buzzend Design/today-bento-app-prompt.md` (exact sizes and colours, §Layout).
Backend side: `Buzzend Design/today-bento-backend-prompt.md`.

## Requirements

> Canonical ID registry. `Must-match`: `yes` = iOS & Android identical · `platform`
> = may differ idiomatically. Keep the first three columns exactly as below.

| ID | Requirement | Must-match |
|----|-------------|------------|
| TODAY-UI-01 | Home order: AI workout · Top activities · **Today** · Get started · Community; the old Streak, My Activities and My Challenges sections are gone | yes |
| TODAY-UI-02 | One card round the whole section (MODIFIED v1.3, D24: surface, 1 border, Home's card shadow, radius 22, 12 inside): header row, 4-column grid, workout rail, `See all` + the challenge rail; each tile its own surface with its border and no shadow; the rails scroll to the card's inner edges, clipped by it | yes |
| TODAY-UI-03 | Light and dark, every palette; Dynamic Type / font scale up to XL never clips (rails grow, names truncate) | platform |
| TODAY-UI-04 | Every tile is one button with a full accessibility label; tap targets ≥ 44 (✎ and chat use a larger hit area) | platform |
| TODAY-KEEP-01 | Streak tile: `{n} day streak` on one row (MODIFIED v1.4, D27), Active / Broken / Inactive (red flame + ✕ badge when broken, no crack line, MODIFIED v1.3; dash badge when inactive); the whole tile opens the streak page | yes |
| TODAY-KEEP-02 | Streak active with nothing logged today (D14): ONE amber pill `Ends in {N}h` with a clock, in place of `Active`, and an amber clock badge on the flame in place of the ✓ (MODIFIED v1.7, D37; was a second pill `{hoursLeft} to keep it` on a third row). `{N}h` = the server's `hoursLeft` (`{N}h left`) without `left`; no `hoursLeft` → `Active` + ✓. Never a second pill or an extra row | yes |
| TODAY-KEEP-03 | Share your day: the header's share button, only when there's something to share (the existing rule, unchanged) | yes |
| TODAY-KEEP-04 | Steps tile: steps vs the step goal with a bar (6 above it, none under it, MODIFIED v1.4, D27); tap → own profile Stats on Day; ✎ opens the step goal picker; goal met → green check icon and green bar | yes |
| TODAY-KEEP-05 | Step permission off: the Steps tile reads `Steps are off` with an **Enable step tracking** pill (opens the existing enable flow) | yes |
| TODAY-KEEP-06 | Workout rail: one tile per Full Body run (newest first, tap → that run's detail sheet), then one per single workout (tap → own Stats on Day), then Start workout (new user: Add activity), always last | yes |
| TODAY-KEEP-07 | Stats row (MODIFIED v1.6, D34: no box): reps (runs + singles), kcal, distance in the user's unit, active time, from the existing data, as equal columns, each number over its icon and unit, thin lines between | yes |
| TODAY-KEEP-08 | Challenge rail: running first, then upcoming, paged exactly as today (next page at the end, spinner tile while loading) | yes |
| TODAY-KEEP-09 | Challenge tile: figure (single · Multi first figure + `+N` · Full Body the routine's own icon, MODIFIED v1.2) with today's status beside it (MODIFIED v1.5, TODAY-RULE-10), name, `Day X` (existing rule) or `Upcoming`, Elimination mark, tap → challenge, chat glyph → group chat | yes |
| TODAY-KEEP-10 | `See all` opens My Challenges (hidden when there are no challenges); no challenges → **No challenges yet** row + **Browse** (opens Discover) | yes |
| TODAY-RULE-01 | The tile's status (badge and word) comes only from the backend's `today` block (MODIFIED v1.5). Never computed or guessed in the app | yes |
| TODAY-RULE-02 | Elimination status (MODIFIED v1.9, D39): out → red ✕ `Out`; met → green ✓ `Done`; else the grey ring and today's count, the ring alone at 0 (no word); never what's left (see Details) | yes |
| TODAY-RULE-03 | Standard status (MODIFIED v1.8): at least 1 rep or step today → green ✓ and today's count (D21); a Full Body challenge only once today holds a fully completed run of its routine and level (D38); else the grey ring with today's count, the ring alone at 0 (MODIFIED v1.9, D39: no word) (see Details) | yes |
| TODAY-RULE-04 | Upcoming status (MODIFIED v1.5): the grey clock and, from the start date, `Today` · `Tomorrow` · `In N days` | yes |
| TODAY-RULE-05 | No line over the challenge rail (MODIFIED v1.6, D33; was `{n} challenges left today` · `All challenges done today` · `{n} challenges starting soon`, D25): only `See all`, at the right. The My Activities header's subtitle: `Your day at a glance` for a new user, otherwise none | yes |
| TODAY-RULE-06 | Steps tile hidden for a new user with no steps while tracking is on; the Streak tile then spans all 4 columns | yes |
| TODAY-RULE-07 | Stats strip hidden only when the Steps tile is hidden and there is no workout today (tracking off still shows it); the reps item is hidden at 0 | yes |
| TODAY-RULE-08 | No workout today: no rail, the Start tile with its note beside it, in one row (MODIFIED v1.4, D28; see Copy) | yes |
| TODAY-RULE-09 | Challenge tile colour by rail position: blue `#3B82F6` → purple `#8B5CF6` → green `#14BB4C` → amber `#F59E0B`, repeating | yes |
| TODAY-RULE-10 | The tile's status sits in the figure's row (MODIFIED v1.5, D31; ADDED v1.4, D30): a badge (✓ / ring / ✕ / clock) over one short word, flush right; no status line under the name (see Details) | yes |
| TODAY-EDGE-01 | No `today` block (older backend) on a running item (MODIFIED v1.5): the tile shows `Day X` only, no badge, no word; the summary leaves the item out. Upcoming items always show the clock | yes |
| TODAY-EDGE-02 | A count it can't word (MODIFIED v1.5): Elimination → the ring with no word; Standard with a count in an unknown unit or RUNS → no status (D9). Never a guess | yes |
| TODAY-API-01 | `POST /v1/challenge/filter-by`: the Home rail's running page (`filterChallengeStatus: ACTIVE`) adds `"includeToday": true`; the upcoming page and every other list never send it | yes |
| TODAY-API-02 | Each running item may carry `today` (all fields optional): `dayNo`, `hasTarget`, `unit` (REPS / STEPS / RUNS), `target`, `done`, `met`, `out`, `workouts[]` (`workoutCode`, `unit`, `target`, `done`) | yes |
| TODAY-COPY-01 | Header `My Activities` (MODIFIED v1.3, was `Today`); over the challenge rail only `See all` (MODIFIED v1.6, D33), read as `See all challenges` | yes |
| TODAY-COPY-02 | Elimination words (MODIFIED v1.5): `Done` · `Out` · today's count `{n} reps` / `1 rep` · `{n} steps` / `1 step` · `{n} runs` / `1 run` (a Multi: its combined reps; with none, its steps pick's steps) · no word at 0 (MODIFIED v1.9, D39: was `Pending`). No `… left` copy | yes |
| TODAY-COPY-03 | Standard words (MODIFIED v1.5): `{n} reps` / `1 rep` · `{n} steps` / `1 step` · a Multi with only its steps pick done: `{n} steps` · no word at 0 (MODIFIED v1.9, D39: was `Pending`) | yes |
| TODAY-COPY-04 | Notes beside the Start tile (MODIFIED v1.4): `No workout logged yet today.` · new user `Track steps and workouts as you go.` · tracking off `Step tracking is off, so today's steps can't be counted.` | yes |
| TODAY-COPY-05 | Numbers grouped `1,200` (en-US grouping, as the rest of Home) | yes |
| TODAY-COPY-06 | Accessibility labels (MODIFIED v1.5), e.g. `Jumping Jack Battle, Elimination, day 3, 22 reps today, not done yet` · `Squad Squats, day 9, 50 reps today` · `Full Body Week, Elimination, day 4, done today` · `Morning Walk, day 12, nothing yet today` · `Burpee Survivor, Elimination, day 5, you're out` · `Push-up Power, upcoming, starts tomorrow` · `Trio, Medium, 60 reps, 4 stars` | yes |

## Details

### TODAY-RULE-10 · The tile's status (MODIFIED v1.5, D31)
In the figure's row, flush right: a badge (22) 15 from the tile's top and side, as far in as the chat glyph (D32: the
tile's 10 padding plus the glyph's 5 inside its 26 frame; it was 10, the figure's inset), and one short word 3 under it, 11.5 (800 for `Done` / `Out`, 700 otherwise), one line. At least 12 between the figure and the
word (it clears a Multi's `+N` chip); a long count shrinks (to 60 %) rather than run into the figure. The status line
under the name is gone, so the tile is three rows: figure + status, name (2 above and below its line, D32 / D35), `Day X`. A tile without a status keeps the
same box, empty, so every tile in the rail is one height at every text size.

| Badge | When | Word | Word colour |
|---|---|---|---|
| green ✓ (`#16A34A`, dark `#22C55E`; white check 13) | today counts (RULE-02 / 03) | `Done` (Elimination) · today's count (Standard) | done green `#15803D` / `#4ADE80` · textSecondary |
| grey ring (2, `#8A9099`) | running, not done today yet | today's count · none at 0 (D39) | textSecondary |
| red ✕ (`#DC2626`, dark `#F87171`; white ✕ 13) | out (eliminated or withdrew) | `Out` | `#B91C1C` / `#FCA5A5` |
| grey clock (`#8A9099`; white clock 13) | upcoming | `Today` · `Tomorrow` · `In N days` (none without a start date) | textTertiary |

### TODAY-RULE-02 · Elimination status (`today.hasTarget == true`)
In order (MODIFIED v1.5, D31; it read what's left):
1. `out == true` → the red ✕, `Out`. Not counted by TODAY-RULE-05.
2. `met == true` → the green ✓, `Done`.
3. Otherwise the grey ring and what's done today, never what's left:
   - `done > 0` → `{done} {unit}` (REPS → rep/reps, STEPS → step/steps, RUNS → run/runs; singular at 1). For a
     Multi, `done` is the backend's combined reps of the rep workouts (`EliminationScorer`).
   - `done` 0 or missing, but a steps pick in `workouts` (unit STEPS, or code `WLS`) has `done > 0` → `{steps} steps`.
   - nothing → the ring alone, no word (D39; it read `Pending`).
   - `done > 0` in an unknown unit → the ring with no word (TODAY-EDGE-02).

   Full Body sends `done` = the counted run (0 / 1), so it shows the ring alone until it's met. A count that reaches the
   target while `met` is false still shows the ring and the count: the server decides `met`.

### TODAY-RULE-03 · Standard status (`today.hasTarget == false`)
In order (MODIFIED v1.5; D21 / D22):
1. `done > 0` → the green ✓ and `{done} {unit}` (REPS → rep/reps, STEPS → step/steps). Any other unit → no status (D9).
2. `done` 0 or missing, but a steps pick in `workouts` (unit STEPS, or code `WLS`) has `done > 0` → the ✓ and
   `{steps} steps`. The backend's `done` is the rep workouts' sum; a Multi's steps are never added in.
3. Otherwise → the grey ring alone, no word (D39). The `met` flag never adds a ✓ to a Standard challenge.

**Full Body (ADDED v1.8, D38).** A Standard Full Body challenge gets the ✓ only when today's runs (My day,
`GET /v1/workouts/day` → `routines`, already loaded for the workout rail) include one that is:
- `status == COMPLETED`: every exercise met its target (a run left with ✕ is `ENDED`, one with missed reps `PARTIAL`;
  neither ticks);
- of the challenge's routine (`routineId`);
- at the challenge's level (no level on the challenge, an older one → any level). The board counts exactly that
  level for a Standard Full Body challenge (`ChallengeStandingService.countedLevels`).

Otherwise the grey ring with today's count (`{done} reps` from `today.done`), the ring alone at 0 (D39). Until My day has loaded
(or when it failed) → no ✓ yet. Elimination Full Body is unchanged: the server's `met` already needs a completed run
at the level's targets (TODAY-RULE-02). The backend's `done` still counts every run's reps, ended ones included; only
the ✓ changes.

Edge: My day is the phone's calendar day and the challenge's day is in the challenge's zone; they are the same day for
nearly everyone. A run done earlier on the day a challenge starts later still ticks it (the board wouldn't count it).

The ✓ means "today counts": Elimination → today's target met; any other challenge (single, Multi or Full Body) → at
least 1 rep or step today. A walking (steps) Standard challenge therefore gets its ✓ once the day's synced steps
reach the server (the phone uploads them when Home loads, on pull to refresh and on return to the app on Home).

### TODAY-RULE-04 · Upcoming
Whole calendar days from today to the start date, in the phone's time zone: 0 → `Today`, 1 → `Tomorrow`, N → `In N
days` (MODIFIED v1.5; it read `Starts …` under the name). Under the grey clock; the bottom row reads `Upcoming` instead
of `Day X`.

### TODAY-RULE-05 · Over the challenge rail (MODIFIED v1.6, D33)
Only `See all` (12.5 / 800, primary), at the right, 8 above the rail; its screen-reader label is `See all challenges`.
The line that sat at the left (`{n} challenges left today`, all done in green, `{n} challenges starting soon`; D25 / D26
/ D29) is removed: each tile's badge says whether it's done, still to do, out or not started (TODAY-RULE-10). No
challenges: no `See all`, the **No challenges yet** row says it (TODAY-KEEP-10). The My Activities header's subtitle is
`Your day at a glance` for a new user and nothing otherwise.

### TODAY-API-01 / 02
Request (running page only): the existing Home body plus `"includeToday": true`. Response item (optional):
```jsonc
"today": { "dayNo": 3, "hasTarget": true, "unit": "REPS", "target": 40, "done": 22, "met": false, "out": false,
           "workouts": [ { "workoutCode": "SITUP", "unit": "REPS", "target": 20, "done": 5 } ] }
```
The backend ignores unknown request fields today (Spring Boot default), so sending the flag before the backend ships is
safe; the response then has no `today` and TODAY-EDGE-01 applies.

## Out of scope / deferred
- Any change to the AI workout bar, Top activities, Get started or Community.
- The streak page, step goal picker, run detail sheet, Stats, My Challenges, Discover and chat screens themselves.
- `today.dayNo` is decoded but `Day X` keeps its existing rule (no change of source).

## Layout changes v1.2 (2026-11-30, the user's review of the build; decisions D17–D20)
These replace the matching numbers in the app prompt §Layout.
- **Stats strip (D17; replaced by the stats row, v1.6 D34):** when a row has room for at least 10 between items, its items spread evenly across the
  full width: equal gaps, the two edges included. A row without that room (wrapped at a large font size) packs its
  items 10 apart from the leading edge, as before.
- **Start tile (D18):** the + tile, `Start` and `workout` are centred in the dashed tile, across and up-down.
- **Challenge tile (D19):** 136 wide, padding 10, radius 18.
  - Figure tile 44 (radius 13), figure 34. `+N` chip 16 tall, 9.5 / 900, at least 18 wide, offset 8.5 / 6.5.
  - Name 13.5 / 800, 7 below the figure. Status line 11.5 / 800 (Standard 700). `Day X` 11.5 / 700.
  - Elimination mark icon 10. Corner check 22, 7 in. Chat glyph 16 in a 26 frame (44 tap area).
  - The loading tile has the same frame.
- **Full Body figure (D20):** the routine's own icon (Trio / Quad / Penta) at 0.8 of the figure, in primary, as on
  every other challenge card. It replaces the target icon.
- The status line (`Nothing yet today` etc.) is kept (TODAY-RULE-02 / 03 / 04). It was cut short at the old width.

## Review 2 (2026-12-01, the user's review of the build; decisions D21–D23)
- **Title (TODAY-COPY-01):** the section's header reads `My Activities`.
- **✓ on every challenge (TODAY-RULE-03, D21 / D22):** see Details.
- **Broken streak (TODAY-KEEP-01, D23):** the red flame and the ✕ badge, no crack line drawn over the flame.
- **Card (TODAY-UI-02, D24; the user's pick B of the options page `docs/screens/home/today-section-options.html`):**
  the whole section sits on one card: surface, 1 border, Home's card shadow, radius 22, 12 inside. The tiles in it
  keep their 1 border and drop their shadow. The workout and challenge rails scroll to the card's inner edges (12) and
  the card clips them. The loading skeleton sits on the same card.
- **The line over the challenges (TODAY-RULE-05, D25 / D26; the user's pick 1, "2 challenges left today"):** see
  Details. No `My Challenges` title, no targets summary in either header.

## Review 3 (2026-12-01, the user's review of the build; decisions D27–D30)
- **Streak tile (TODAY-KEEP-01, D27):** `1 day streak` on one row: the number 32 / 900, then `day streak` 11 / 700
  textTertiary on its baseline, 4 apart, clear of the flame (36). A long streak shrinks the number (to 60 %) rather than
  wrap or clip. The tile loses a row; the Steps tile drops its bar's bottom 4 (and 8 → 6 above it), so the two tiles
  stay one height, about 78 instead of 92.
- **No workout today (TODAY-RULE-08, D28):** the Start tile and its note in one row, the note to the right, centred on
  the tile, 10 apart; no rail (nothing to scroll). A note taller than the tile at a large text size stretches the tile.
- **The line over the challenges (TODAY-RULE-05, D29):** see Details: the words grey, one weight.
- **Upcoming tile (TODAY-RULE-10, D30):** a grey clock badge (22, `#8A9099`, white clock 13, 7 in) where the ✓ goes.
  A client read four tiles without a ✓ under `3 challenges left today`; the fourth hadn't started. The count was right
  (an upcoming challenge is not left today); the clock makes the tile read as not started.
- **Loading skeleton (fix, TODAY-UI-02):** its workout and challenge rows sit in the real rails' frame (from the card's
  12 inset to its inner edge, cut there). iOS laid them out side by side, so three 136 challenge placeholders (424) were
  wider than the card and pushed the whole loading Home wider than the screen, cut off on both sides. Android squeezed the
  third placeholder into what was left.

## Review 4 (2026-12-02, the user's review of the build; decision D31)
- **The tile's status beside the figure (TODAY-RULE-02/03/04/10, D31):** see Details. The ✓ moved from the tile's corner
  (7 in) into the figure's row (10 in, like the figure), with one word under it; the line under the name is gone, so
  the tile is a row shorter (about 116 instead of 132; the loading placeholders match). Not done today: a grey ring and
  today's count (`22 reps`), or `Pending`; never what's left. Eliminated: a red ✕ and `Out`. Upcoming: the grey clock
  and `Today` / `Tomorrow` / `In N days`.

## Review 5 (2026-12-02, the user's review of the build; decisions D32–D35)
- **The badge as far in as the chat icon (TODAY-RULE-10, D32):** the badge and its word move 5 further in, top and
  right: 15 from the tile's corner, the chat glyph's own distance (10 padding + 5 inside its frame). It was 10.
- **The name (TODAY-KEEP-09, D32):** 1 more above and below its line (2 since D35).

- **No line over the challenges (TODAY-RULE-05, D33):** `2 challenges left today` (and its other forms) is removed;
  `See all` stays alone at the right (the user's pick). The loading skeleton shows a short block there.

- **The stats row (TODAY-KEEP-07, D34; the user's pick B "Stat columns" of `docs/screens/home/today-stats-options.html`):**
  the reps · kcal · distance · active row loses its bordered box ("too many lines in a small area"). It runs the
  card's full width as equal columns: the number (15 / 900, textPrimary, shrinks to 60 % rather than clip) over a small
  icon (11, primary) and unit (10.5 / 700, textTertiary), 2 apart; a 1-wide line in the border colour between
  columns, 2 shorter than the row at each end. 12 below the streak and steps tiles. Distance splits into its number and
  unit (`3.8km` → `3.8` over `km`); active time reads its value over `active`; reps `rep` at 1. One element for
  screen readers: `282 reps, 200 kcal, 3.8 km, 55m active`. The loading skeleton shows four short number-over-unit
  blocks. The even spread of D17 goes with the strip.

- **One gap between the sections (TODAY-UI-02, D35):** tile edge to tile edge, the streak / steps tiles → the stats
  row → the workout rail → `See all` are all 18 apart (the stats row sat 12 from both neighbours, the workout rail 18
  from `See all`). The rails keep their own 2 / 4 insets inside that gap. The loading skeleton follows the same rhythm.
- **The name (D35):** 2 above and below its line (was 1, D32). The tile is about 122 tall (the placeholders match).

## Review 6 (2026-12-06, the user's review of the build; decision D37)
- **Streak time left (TODAY-KEEP-02, D37; the user's pick A "One pill" with the wording "Ends in 5h" from
  `docs/screens/home/today-streak-options.html`):** an active streak with nothing logged today shows one pill, not
  two: `🕒 Ends in 5h` in the amber `left` inks (light `#B45309` on amber 16 %, dark `#FBBF24` on amber 18 %), the state
  pill's metrics (11 / 800, 3 × 8, the clock 11, 4 apart). The flame's badge is the same 17 circle with its 2 surface
  ring, filled `#F59E0B`, a white clock 10 in it. After a workout (today's mark COMPLETED) it goes back to the green
  `Active` and ✓. The streak and Steps tiles stay one height (about 78): no third row. Accessibility label:
  `{n}-day streak, Ends in {N}h`.

## Review 7 (2026-12-06, the user's report; decision D38)
- **Full Body ✓ only for a fully done run (TODAY-RULE-03, D38):** a Standard Full Body tile showed the ✓ after the user
  left a Trio Easy run with ✕ (its reps count, and D21 ticked any rep). Now it ticks only once today holds a completed
  Trio Easy run, every rep target met; until then the ring and today's reps.

## Review 8 (2026-12-06, the user's ask; decision D39)
- **No `Pending` word (TODAY-RULE-02/03, TODAY-COPY-02/03, D39):** a running challenge with nothing done today shows
  the grey ring alone; the word under it is gone. The word's line keeps its height, so the tile doesn't shrink.
  VoiceOver / TalkBack still say "nothing yet today".

## Changelog
- v1.9 (2026-12-06): review 8: no `Pending` word under the grey ring at 0; the ring alone (D39).
- v1.8 (2026-12-06): review 7: a Standard Full Body tile's ✓ needs a fully completed run of its routine and level today;
  a run left early or with missed reps shows the ring and today's reps (D38).
- v1.7 (2026-12-06): review 6: the streak's time left as one amber `Ends in {N}h` pill in place of `Active`, a clock on
  the flame; no third row (D37).
- v1.6.1 (2026-12-03): no requirement change. `today.endsAt` ("Ends 1:15 PM" from the step-slots prompt) isn't shown
  (D36).
- v1.6 (2026-12-02): review 5: the status badge 15 in like the chat icon, 2 more above and below the name (D32 / D35);
  no line over the challenge rail, `See all` alone (D33); the stats row as boxless stat columns (D34); one 18 gap
  between the card's sections (D35).
- v1.5 (2026-12-02): review 4: the tile's status (badge and word) beside the figure, done counts instead of `… left`,
  `Pending`, a red ✕ `Out`, short start days under the clock; the status line under the name removed (D31).
- v1.4 (2026-12-01): review 3: `1 day streak` on one row and a shorter Steps tile, the empty-day note beside the Start
  tile, the challenges line's words grey at one weight, a grey clock on upcoming tiles, the loading skeleton's rails
  inside the card (D27–D30).
- v1.3 (2026-12-01): review 2: `My Activities` title, ✓ on Standard challenges from 1 rep or step, no crack on a
  broken flame, the section on one card, `{n} challenges left today` over the rail (D21–D26).
- v1 (2026-11-30): initial spec from `today-bento-app-prompt.md`.
- v1.2 (2026-11-30): the user's review: stats strip spread across the row, Start tile centred, bigger challenge
  tile, Full Body routine icon (D17–D20, "Layout changes v1.2").
- v1.1 (2026-11-30): decisions D7–D16 from aligning the two builds (singular Multi names, no `0 … left`, note order, steps-off tile, stars at 0, ✎ colour).
