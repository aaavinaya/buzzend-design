---
feature: home-today
title: Home "Today" section (Bento)
version: 1.3
last_updated: 2026-12-01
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
| TODAY-UI-02 | One card round the whole section (MODIFIED v1.3, D24: surface, 1 border, Home's card shadow, radius 22, 12 inside): header row, 4-column grid, workout rail, the challenges line + rail; each tile its own surface with its border and no shadow; the rails scroll to the card's inner edges, clipped by it | yes |
| TODAY-UI-03 | Light and dark, every palette; Dynamic Type / font scale up to XL never clips (rails grow, names truncate) | platform |
| TODAY-UI-04 | Every tile is one button with a full accessibility label; tap targets ≥ 44 (✎ and chat use a larger hit area) | platform |
| TODAY-KEEP-01 | Streak tile: the number, Active / Broken / Inactive (red flame + ✕ badge when broken, no crack line, MODIFIED v1.3; dash badge when inactive); the whole tile opens the streak page | yes |
| TODAY-KEEP-02 | Streak active with nothing logged today: an extra pill `{hoursLeft} left to keep it` from the streak's existing hours-left value | yes |
| TODAY-KEEP-03 | Share your day: the header's share button, only when there's something to share (the existing rule, unchanged) | yes |
| TODAY-KEEP-04 | Steps tile: steps vs the step goal with a bar; tap → own profile Stats on Day; ✎ opens the step goal picker; goal met → green check icon and green bar | yes |
| TODAY-KEEP-05 | Step permission off: the Steps tile reads `Steps are off` with an **Enable step tracking** pill (opens the existing enable flow) | yes |
| TODAY-KEEP-06 | Workout rail: one tile per Full Body run (newest first, tap → that run's detail sheet), then one per single workout (tap → own Stats on Day), then Start workout (new user: Add activity), always last | yes |
| TODAY-KEEP-07 | Stats strip: reps (runs + singles), kcal, distance in the user's unit, active time, from the existing data | yes |
| TODAY-KEEP-08 | Challenge rail: running first, then upcoming, paged exactly as today (next page at the end, spinner tile while loading) | yes |
| TODAY-KEEP-09 | Challenge tile: figure (single · Multi first figure + `+N` · Full Body the routine's own icon, MODIFIED v1.2), name, `Day X` (existing rule) or `Upcoming`, Elimination mark, tap → challenge, chat glyph → group chat | yes |
| TODAY-KEEP-10 | `See all` opens My Challenges (hidden when there are no challenges); no challenges → **No challenges yet** row + **Browse** (opens Discover) | yes |
| TODAY-RULE-01 | Status line and ✓ come only from the backend's `today` block. Never computed or guessed in the app | yes |
| TODAY-RULE-02 | Elimination status: out → `You're out`; met → `Done` + green ✓ corner; else what's left (see Details) | yes |
| TODAY-RULE-03 | Standard status: today's own count; the green ✓ once there's at least 1 rep or step today (MODIFIED v1.3, see Details) | yes |
| TODAY-RULE-04 | Upcoming status from the start date: `Starts today` · `Starts tomorrow` · `Starts in N days` | yes |
| TODAY-RULE-05 | The line over the challenge rail (MODIFIED v1.3, D25 / D26; replaces `My Challenges` + `{met} of {n} targets met`): `{n} challenges left today` · ✓ `All challenges done today` · `{n} challenges starting soon` · none (see Details). The My Activities header's subtitle: `Your day at a glance` for a new user, otherwise none | yes |
| TODAY-RULE-06 | Steps tile hidden for a new user with no steps while tracking is on; the Streak tile then spans all 4 columns | yes |
| TODAY-RULE-07 | Stats strip hidden only when the Steps tile is hidden and there is no workout today (tracking off still shows it); the reps item is hidden at 0 | yes |
| TODAY-RULE-08 | No workout today: the rail holds only the Start tile, with a note under it (see Copy) | yes |
| TODAY-RULE-09 | Challenge tile colour by rail position: blue `#3B82F6` → purple `#8B5CF6` → green `#14BB4C` → amber `#F59E0B`, repeating | yes |
| TODAY-EDGE-01 | No `today` block (older backend, or any upcoming item): tile shows `Day X` / `Upcoming` only, no status line, no ✓; the summary leaves the item out | yes |
| TODAY-EDGE-02 | Inconsistent `today` (unknown unit, missing numbers, not met yet nothing left, Multi with no open workout yet not met): no status line rather than a guess | yes |
| TODAY-API-01 | `POST /v1/challenge/filter-by`: the Home rail's running page (`filterChallengeStatus: ACTIVE`) adds `"includeToday": true`; the upcoming page and every other list never send it | yes |
| TODAY-API-02 | Each running item may carry `today` (all fields optional): `dayNo`, `hasTarget`, `unit` (REPS / STEPS / RUNS), `target`, `done`, `met`, `out`, `workouts[]` (`workoutCode`, `unit`, `target`, `done`) | yes |
| TODAY-COPY-01 | Header `My Activities` (MODIFIED v1.3, was `Today`); over the challenge rail one line (TODAY-RULE-05, no `My Challenges` title) + `See all` | yes |
| TODAY-COPY-02 | Left lines: `{n} reps left` / `1 rep left` · `{n} steps left` / `1 step left` · `{n} runs left` / `1 run left` · Multi one open: `{n} {workout, lower-case plural; singular at 1} left` (a steps pick: `{n} steps left`) · Multi more open: `{n} workouts left` | yes |
| TODAY-COPY-03 | Standard lines: `{n} reps today` / `1 rep today` · `{n} steps today` / `1 step today` · a Multi with only its steps pick done: `{n} steps today` (ADDED v1.3) · `Nothing yet today` at 0 | yes |
| TODAY-COPY-04 | Notes under the Start tile: `No workout logged yet today.` · new user `Track steps and workouts as you go.` · tracking off `Step tracking is off, so today's steps can't be counted.` | yes |
| TODAY-COPY-05 | Numbers grouped `1,200` (en-US grouping, as the rest of Home) | yes |
| TODAY-COPY-06 | Accessibility labels, e.g. `Jumping Jack Battle, Elimination, day 3, 18 reps left` · `Squad Squats, day 9, 50 reps today` · `Burpee Survivor, Elimination, day 5, you're out` · `Trio, Medium, 60 reps, 4 stars` | yes |

## Details

### TODAY-RULE-02 · Elimination status (`today.hasTarget == true`)
In order:
1. `out == true` → `You're out` (textTertiary). No ✓.
2. `met == true` → `Done` (green ink `#15803D`, dark `#4ADE80`) and the green ✓ (20) in the tile's corner.
3. Otherwise what's left, amber (`#B45309`, dark `#FBBF24`):
   - **Multi** (`workouts` not empty): open = workouts with `done < target`.
     - one open → `{target − done} {name} left`, where name is that workout's lower-case name (`sit-ups`,
       `push-ups`, `squats`, `jumping jacks`, …, the same names the "missed …" copy uses; singular at 1, `1 sit-up
       left`, D7); a STEPS pick → `steps` / `step`;
     - two or more open → `{count} workouts left`;
     - none open → no status line (TODAY-EDGE-02).
   - **Single / Full Body**: `left = target − done` in `unit`: REPS → reps, STEPS → steps, RUNS → runs (singular at
     1). `target` missing, or `left ≤ 0` while not met (D8) → no line.

### TODAY-RULE-03 · Standard status (`today.hasTarget == false`)
In order (MODIFIED v1.3, D21 / D22):
1. `done > 0` → `{done} {unit} today` in textSecondary, weight 700 (REPS → rep/reps, STEPS → step/steps), and the green
   ✓ in the tile's corner. Any other unit → no line and no ✓ (D9).
2. `done` 0 or missing, but a steps pick in `workouts` (unit STEPS, or code `WLS`) has `done > 0` → `{steps} steps today`
   (`1 step today`) and the ✓. The backend's `done` is the rep workouts' sum; a Multi's steps are never added in.
3. Otherwise → `Nothing yet today`, no ✓. The `met` flag never adds a ✓ to a Standard challenge.

The ✓ means "today counts": Elimination → today's target met; any other challenge (single, Multi or Full Body) → at
least 1 rep or step today. No backend change: the `today` block already carries these counts.

### TODAY-RULE-04 · Upcoming
Whole calendar days from today to the start date, in the phone's time zone: 0 → `Starts today`, 1 → `Starts tomorrow`,
N → `Starts in N days`. textTertiary. The bottom row reads `Upcoming` instead of `Day X`.

### TODAY-RULE-05 · The line over the challenge rail (MODIFIED v1.3)
Over the challenges loaded on the rail so far. `counted` = running items (not upcoming) with a `today` block
(`hasTarget` set) and `today.out != true`; `done` = counted items whose tile shows the ✓ (TODAY-RULE-02 / 03);
`left = counted − done`. In order:
1. `left > 0` → `{left} challenges left today` (`1 challenge left today`).
2. `counted > 0`, `left == 0` → `All challenges done today` (`Challenge done for today` when `counted == 1`), in the done
   green with a ✓ (14) before it.
3. No running item at all, `u` upcoming → `{u} challenges starting soon` (`1 challenge starting soon`).
4. Otherwise (no challenges, still loading, or running ones without a `today` block) → no line; `See all` stays.

Look (D26, "a little less bold"): 13.5 / 700 textPrimary, the number 13.5 / 800 in primary; one line, truncates at the
end; a heading for screen readers, read as the whole sentence. The My Activities header's subtitle is
`Your day at a glance` for a new user and nothing otherwise (the old targets summary is gone).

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
- **Stats strip (D17):** when a row has room for at least 10 between items, its items spread evenly across the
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

## Changelog
- v1.3 (2026-12-01): review 2: `My Activities` title, ✓ on Standard challenges from 1 rep or step, no crack on a
  broken flame, the section on one card, `{n} challenges left today` over the rail (D21–D26).
- v1 (2026-11-30): initial spec from `today-bento-app-prompt.md`.
- v1.2 (2026-11-30): the user's review: stats strip spread across the row, Start tile centred, bigger challenge
  tile, Full Body routine icon (D17–D20, "Layout changes v1.2").
- v1.1 (2026-11-30): decisions D7–D16 from aligning the two builds (singular Multi names, no `0 … left`, note order, steps-off tile, stars at 0, ✎ colour).
