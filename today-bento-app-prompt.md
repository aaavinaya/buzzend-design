# Prompt (iOS + Android): Home "Today" section, Bento design

On Home, replace these three sections with **one "Today" section**:
- the Streak card;
- **My Activities**;
- **My Challenges**.

The new section is laid out as a **Bento** grid of tiles. It must keep **every feature the three sections have today**. It also adds one thing: **today's status on each challenge**.

Build it on **iOS (SwiftUI)** and **Android (Compose)** so they look and behave the same. Find the files yourself. Today's sections are:
- **iOS:** `Features/Feed/Presentation/Sections/HomeStreakSection.swift`, `MyActivitySection.swift`, `ChallengesSection.swift`, placed in `HomeView.swift`.
- **Android:** `feature/home/ui/sections/HomeStreakCompact.kt`, `MyActivity.kt`, `ActiveChallenges.kt`, placed in `HomeScreen.kt`.

## Design reference

- **Prototype:** `/Users/avinayaacharya/Development/Buzzend Design/docs/screens/home/today-section.html?only=D`. This is the Bento design next to today's three sections.
  - **States:** the **State** switch, or `&state=progress|done|nothing|broken|stepsoff|new`.
  - **Colour and theme:** the **Colour** switch (Orange / Teal) and the Dark button.
- **Exact values:** `docs/js/screens/today-section.js` (function `D`) and `docs/css/screens/today-section.css` (the `.t4-*` and `.ts-*` rules).
- **Tokens:** use the app theme everywhere (surface, border, divider, primary, text levels, radii).
- **Fixed colours** that mean the same in every palette:
  - **Done:** green `#16A34A` (dark `#22C55E`). Text on it: `#15803D` (dark `#4ADE80`).
  - **Left:** amber `#B45309` (dark `#FBBF24`).
  - **Broken:** red `#DC2626`.
  - **Elimination:** orange ink `#9A3412` on `#F97316` at 14%.
  - **Stars:** `#A16207` on `#F6C651` at 26%.
  - **Challenge colours by position:** blue `#3B82F6` → purple `#8B5CF6` → green `#14BB4C` → amber `#F59E0B`, then repeat.

## Rule: nothing that exists today may disappear

The section must still do all of this. Reuse today's view models, data and actions; only the layout changes.

| Area | Must keep |
|---|---|
| Streak | the number · **Active / Broken / Inactive** (with the cracked flame and ✕ badge when broken, a dash badge when inactive) · tap → the streak page (restore lives there) |
| Activities | **Share your day**, only when there's something to share (same rule as today) · steps vs the step goal · tap steps → your own Stats on Day · **✎ edits the step goal** · **one tile per Full Body run** (tap → that run's detail sheet) · one tile per single workout (tap → Stats) · **Start workout** (new user: **Add activity**) as the last tile · calories · distance in the user's unit · active time · **Enable step tracking** when step permission is off · the empty-day notes |
| Challenges | **See all** · the workout figure (single, **Multi** = first figure + "+N", **Full Body**) · name · **Day X** · **Elimination** mark · tap → challenge · **group chat** · running first, then upcoming, paged as today (load more at the end) · **No challenges yet + Browse** |

## New: today's status on each challenge

| Challenge | Status line under the name | Corner |
|---|---|---|
| **Elimination**, target met | `Done` (green) | green check (20) |
| **Elimination**, not met | what's left (amber): `18 reps left` · `1,200 steps left` · Multi: `15 sit-ups left` when one workout is open, `2 workouts left` when more are · Full Body: `1 run left` | — |
| **Elimination**, you're out (eliminated or withdrew) | `You're out` (textTertiary) | — |
| **Standard** (no daily target) | today's own count in grey (textSecondary, 700): `50 reps today` · `4,210 steps today` · `Nothing yet today` at 0. **Never a check**: a Standard challenge has no daily target to meet. | — |
| **Upcoming** | `Starts tomorrow` · `Starts in 3 days` (tertiary) | — |

**Header summary:** "`1 of 3 targets met`" counts **only the challenges that have a daily target** (the running Elimination ones). If none have a target, show no summary. A brand-new user sees `Your day at a glance` instead.

### Data: backend dependency

Today the Home challenge list (`/challenge/filter-by`) carries no per-member progress. `todayTarget` / `todayScore` exist only on each challenge's own Elimination summary. **The backend will add a `today` block to every running item of the Home challenge list.** The proposed shape:

```jsonc
"today": {
  "hasTarget": true,          // ELIMINATION → true; STANDARD → false
  "target": 40,               // today's target (ELIMINATION only; null for STANDARD)
  "done": 22,                 // the viewer's own amount today
  "unit": "REPS",             // REPS | STEPS | RUNS (there is no timed workout, so no minutes)
  "met": false,               // ELIMINATION: done >= target (MULTI: every workout's target)
  "out": false,               // ELIMINATION: you were eliminated or withdrew; no target applies
  "workouts": [               // MULTI only: one entry per workout
    { "workoutCode": "SITUP", "target": 20, "done": 5 }
  ]
}
```

Upcoming items have no `today` block. The backend side is specified in `today-bento-backend-prompt.md`.

- The Home rail sends **`"includeToday": true`** in the `filter-by` body of its running page (`filterChallengeStatus: ACTIVE`), and not on the upcoming page or any other list.
- Decode `today` as **optional**. When it's missing (an older backend, or an upcoming challenge), show **only `Day X`** with no status line and no check.
- **Never compute or guess** the status in the app.
- Wording, units and plurals are app-side, as in the table above.

## Layout (sizes in pt / dp)

**No outer card.** The section sits on the Home background with the usual 16 side margins. Everything below is a separate tile.

### 1 · Header row
- **Title:** `Today`, 17 / 900, textPrimary.
- **Summary:** 8 to the right, 11.5 / 700, textTertiary, one line, truncates.
- **Share:** a 34 × 34 square at the right, radius 10, 1px border, icon 15 textSecondary. Shown only when there's something to share.
- 10 below the header comes the grid.

### 2 · Grid
4 equal columns, 8 apart. Every tile has a surface fill, a 1px border, radius 16, the card shadow and 10 padding.

- **Streak tile** (2 columns). The whole tile opens the streak page.
  - **Number:** 32 / 900, tracking −1.5. Primary when active; textTertiary when broken or inactive.
  - **Label:** `day streak`, 11 / 700, textTertiary.
  - **Status pills:** 6 below the label.
    - `● Active`: green ink on green 14%.
    - `● Broken`: red.
    - `● Inactive`: textSecondary on surfaceAlt.
    - Add `🕒 5h left to keep it` (amber on amber 16%) when the streak is active but nothing is logged today. This comes from the streak's existing `hoursLeft`.
  - **Flame emblem** in the top-right corner (10 in):
    - 30 square, radius 12, flame 16;
    - primary 15% when active, red 12% when broken, surfaceAlt when inactive;
    - a 17 badge with a 2 surface border: green ✓ / red ✕ / grey dash;
    - a white crack line across the flame when broken.
  - **Active tile background:** a diagonal tint from primary 14% to surface, and the border at primary 28%.
- **Steps tile** (2 columns). Tapping the tile opens your Stats.
  - **Top row:** footprints 15 (primary; a check in green when the goal is met) · `Steps` 11 / 800 textTertiary · **✎ 12** at the far right, which opens the step goal picker.
  - **Count:** 22 / 900, with ` / 6,000` in 12 / 700 textTertiary. 6 below the top row.
  - **Bar:** 6 tall, radius 3, track surfaceAlt, fill primary (green when the goal is met).
  - **Step permission off:** the tile shows `Steps are off` and an outlined pill, **Enable step tracking** (1.5 primary border, 28 tall).
  - **New user, no steps, tracking not off:** no Steps tile at all; the Streak tile spans all 4 columns.
- **Stats strip** (4 columns, padding 8 / 10). One line of up to four items, 10 apart:
  - ⚡ `282 reps` (Full Body runs + singles);
  - 🔥 `200 kcal`;
  - 📍 `3.8 km` (the user's distance unit);
  - 🕒 `55m`.
  - Icons 12 in primary, text 11.5 / 700 textTertiary.
  - Hidden when there's no data and tracking isn't off.

### 3 · Workout rail
10 below the grid. It scrolls sideways, 8 apart, and runs to the screen edges with 16 inset. **Every tile has the same three rows, so they are all the same height:** a 32 icon tile, a value line, a small line.
- **Tile shell:** padding 8 / 8 / 7, radius 14, surface, 1px border, card shadow.
- **Icon tile:** 32 square, radius 10, primary 11% fill.
- **Full Body run** (88 wide). One tile per run, newest first, before the singles. Tap → that run's detail sheet.
  - **Icon:** the routine icon (16, primary) in the icon tile.
  - **Name row:** `Trio` 15 / 900 and ` · Med` 11 / 700 textTertiary, **on ONE row**. The level is shortened: Easy / Med / Hard.
  - **Small row:** `60 reps` 10.5 / 700 textTertiary, then the stars pill `★ 4` (9.5 / 900, padding 0 / 4, star 8).
- **Single workout** (70 wide). Tap → Stats.
  - **Icon:** workout art 26 in the icon tile.
  - **Value:** reps, 15 / 900.
  - **Small line:** `reps`, 10.5 / 700 textTertiary.
- **Start workout** (70 wide, **always last**):
  - 1px dashed primary 50% border, primary 6% fill, no shadow;
  - `+` 18 in a primary 12% icon tile;
  - `Start` 15 / 900 primary, `workout` 10.5 primary;
  - a new user sees `Add` / `activity`.
- **No workout today:** the rail shows only the Start tile, then a note 6 below (11.5 / 700 textTertiary):
  - `No workout logged yet today.`
  - New user: `Track steps and workouts as you go.`
  - Step permission off: `Step tracking is off, so today's steps can't be counted.`

### 4 · My Challenges
- **Header:** 14 below the rail.
  - `My Challenges` 13.5 / 900;
  - the summary (`1 of 3 targets met`) 11 / 700 textTertiary;
  - `See all` 12.5 / 800 primary at the right. It opens My Challenges and is hidden when there are no challenges.
- **Rail:** 8 below the header. It scrolls sideways, 8 apart, 16 inset, and **pages exactly as today**: running, then upcoming, with a spinner tile while the next page loads.
- **Challenge tile:** 104 wide, padding 8, radius 16.
  - **Background:** a diagonal tint of the position colour (12% → 4%) and a 1.5 border at 25%. Tapping the tile opens the challenge.
  - **Figure tile:** 38 square, radius 12, surface fill, figure 30.
    - **Multi:** the first workout's figure, plus a `+N` chip (14 tall, 8.5 / 900 white on the accent).
    - **Full Body:** the target icon in the accent colour.
  - **Corner** (6 in): the green check (20) when the target is met.
  - **Name:** 11.5 / 800, one line, truncates, 6 below the figure.
  - **Status line:** 10.5 / 800 (Standard: 700, textSecondary). Colours as in the status table above.
  - **Bottom row:**
    - **Left:** `Day 3` 10 / 700 textTertiary, then the **Elimination** mark as a compact orange chip with only the target icon (9) when it's an Elimination challenge. The mark stays even when the challenge is done.
    - **Right:** the **chat** glyph (14, accent colour, in a 24 target). It opens the group chat.
  - **Upcoming:** `Upcoming` instead of `Day X`.
- **No challenges:** one row with a 1.5 dashed border, radius 14, padding 10:
  - a trophy tile (34, surfaceAlt);
  - `No challenges yet` 13 / 900 and `Join one to compete with friends.` 11 / 700;
  - a **Browse** pill button (primary, 30 tall), which opens Discover.

## States to check against the prototype

| State (`&state=`) | What changes |
|---|---|
| `progress` | Active streak · steps 3,000 / 6,000 · a Full Body run plus 3 workouts · Elimination with some left / one done · Standard showing today's count · Multi `15 sit-ups left` · upcoming last |
| `done` | Steps goal met (green check and bar) · every Elimination tile ✓ · Standard keeps its count |
| `nothing` | Active streak with `5h left to keep it` · Start tile only + note · Elimination shows full amounts left · Standard `Nothing yet today` |
| `broken` | `0`, Broken pill, cracked flame with ✕ · the tile opens the streak page to restore |
| `stepsoff` | Steps tile becomes `Steps are off` + **Enable step tracking** · step-off note |
| `new` | Inactive streak spanning all 4 columns · no Steps tile or stats · Add activity tile + note · **No challenges yet + Browse** |

## Also

- **Remove** the old Streak, My Activities and My Challenges sections from Home. Keep any shared components other screens use.
- **Leave the other Home sections as they are:** the AI workout bar, Top activities, Get started and Community. The new section takes the old sections' place, in the same position.
- **Accessibility:** every tile is one button with a full label, for example:
  - "Jumping Jack Battle, Elimination, day 3, 18 reps left";
  - "Squad Squats, day 9, 50 reps today";
  - "Burpee Survivor, Elimination, day 5, you're out";
  - "Trio, Medium, 60 reps, 4 stars".
- **Tap targets:** at least 44, using a larger hit area where a glyph is smaller (✎, chat).
- **Light and dark, every palette.** Dynamic Type / font scale up to XL must not clip: rails grow in height, and names truncate.

## Done when

- [ ] Home shows one Bento "Today" section in place of the three old ones, matching `today-section.html?only=D` in all six states, light and dark.
- [ ] Every row of the "must keep" table works, including the ✎ goal edit, Full Body run tiles, chat, Day X, the Elimination mark, upcoming items, paging, Enable step tracking, Share only when there's something to share, and Browse.
- [ ] Elimination tiles show ✓ or what's left. Standard tiles show today's count and never a check. Upcoming tiles show when they start.
- [ ] Without the backend's `today` block, tiles show `Day X` only and nothing breaks.
- [ ] iOS and Android look and behave the same.
