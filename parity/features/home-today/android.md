---
feature: home-today
platform: android
spec_version: 1.3
last_updated: 2026-11-30
---

# Home "Today" section (Bento) — Android conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| TODAY-UI-01 | MATCH | `HomeScreen.kt`: items ai-pulse · top-activities · `today` · checklist · community; `communityHeaderIndex` updated; old three sections deleted |
| TODAY-UI-02 | MATCH | `ui/sections/today/TodaySection.kt`, `TodayGridTiles.kt`, `TodayWorkoutRail.kt`, `TodayChallengeRail.kt`; one card `Modifier.todaySectionCard()` (`TodayCardPadding` 12 / `TodayCardShape` 22, v1.3 D24), `todayTile` without shadow, rails `fullBleed(TodayCardPadding)`; Home gutter 18dp (D15) |
| TODAY-UI-03 | MATCH | `BuzzendTheme.colors` + light/dark inks; text in sp; names single-line ellipsis. Not yet observed on device |
| TODAY-UI-04 | MATCH | One merged clickable per tile with contentDescription; ✎ and chat 48dp corner targets |
| TODAY-KEEP-01 | MATCH | Streak tile (TodayGridTiles): `Momentum.state`, red flame + ✓/✕/dash badge, no crack (v1.3, D23); tap → `onOpenStreak` |
| TODAY-KEEP-02 | MATCH | `HomeTodayStatus` streak risk; `Momentum.hoursLeft` + `loggedToday` (D14: `week[todayIndex]`) |
| TODAY-KEEP-03 | MATCH | Header share iff `shareAvailable`; `showShare = true` |
| TODAY-KEEP-04 | MATCH | Steps tile: `DailyGoal`, bar, met → success; tap → `onOpenMyStatsToday`; ✎ → `showStepGoal` |
| TODAY-KEEP-05 | MATCH | `StepsOffTile`: `Steps are off` + Enable pill → `rememberEnableStepTracking` (only the pill acts, D11) |
| TODAY-KEEP-06 | MATCH | `TodayWorkoutRail.kt`: `myDay.routines` (→ `openedRun`), singles (→ Stats), Start / Add last |
| TODAY-KEEP-07 | MATCH | Stats strip: reps total, `WorkoutMetrics.calories`, `distanceLabel`, `activeLabel` |
| TODAY-KEEP-08 | MATCH | `ChainedPaginator(ACTIVE, FUTURE)` unchanged; at-end trigger → `loadMoreChallenges`; `LoadingTile` |
| TODAY-KEEP-09 | MATCH | `ChallengeTile`: workout mark (single · Multi +N · Full Body routine icon), name, `Day X` / `Upcoming`, compact Elimination mark, tap → `onOpenChallengeCard`, chat → `onOpenChallengeChat` · v1.2: Full Body = the routine icon (D20), tile 136 wide (D19) |
| TODAY-KEEP-10 | MATCH | See all iff challenges non-empty (D16) → My Challenges; `NoChallengesRow` Browse → Discover |
| TODAY-RULE-01 | MATCH | Status only from `HomeChallengeCard.today` via `HomeTodayStatus.line` |
| TODAY-RULE-02 | MATCH | `HomeTodayStatus` elimination line / `multiLeft` / `singleLeft` (D7, D8) |
| TODAY-RULE-03 | MATCH | `HomeTodayStatus.standardLine` (REPS / STEPS only, D9); `showsCheck` from 1 rep or step, Multi steps pick via `stepsPicked` (v1.3, D21 / D22) |
| TODAY-RULE-04 | MATCH | `HomeTodayStatus` starts text (calendar days, device zone) |
| TODAY-RULE-05 | MATCH | `HomeTodayStatus.challengesLine` → `TodayChallengesLine`, drawn by `TodayChallengesLineText` (13.5 / 700, number 800 primary; all done ✓ green); `headerSubtitle` (v1.3, D25 / D26) |
| TODAY-RULE-06 | MATCH | `HomeTodayStatus` steps-tile rule; streak spans 4 |
| TODAY-RULE-07 | MATCH | `HomeTodayStatus` stats-strip rule; reps item hidden at 0 |
| TODAY-RULE-08 | MATCH | `HomeTodayStatus.emptyNote` (D10 order) under the lone Start tile |
| TODAY-RULE-09 | MATCH | `ChallengeCardAccent.homeForIndex` |
| TODAY-EDGE-01 | MATCH | `line` null without `today`; `reserveStatus` only when a tile has one |
| TODAY-EDGE-02 | MATCH | null for unknown unit / missing numbers / left ≤ 0 not met / Multi none open |
| TODAY-API-01 | MATCH | `ChallengeFilterRequestDto.includeToday`, set for ACTIVE in `HomeRepositoryImpl.loadChallenges`; `HomeTodayDataTest` (MockWebServer) |
| TODAY-API-02 | MATCH | `ChallengeResponseDto.today` → `toCard` → `ChallengeToday` |
| TODAY-COPY-01 | MATCH | "My Activities" header (v1.3); the line + "See all", shown only with challenges (v1.3) |
| TODAY-COPY-02 | MATCH | `multiLeft` (`EliminationUnits.of`) / `singleLeft` / `noun` |
| TODAY-COPY-03 | MATCH | `HomeTodayStatus.standardLine` (+ `{n} steps today` for a Multi's steps pick, v1.3) |
| TODAY-COPY-04 | MATCH | `HomeTodayStatus.emptyNote` |
| TODAY-COPY-05 | MATCH | `HomeTodayStatus.count` (Locale.US) |
| TODAY-COPY-06 | MATCH | `HomeTodayStatus` challenge / run / single / streak / steps labels |

## Notes
- v1.2 (2026-11-30, the user's review, D17–D20): `SpreadEvenly` arrangement on the strip's `FlowRow`; `RailTile(centered
  = true)` for the Start tile; tile constants in `TodayChallengeRail.kt` (136 / 10 / 18, figure 44 / 34, name 13.5,
  status 11.5, day 11.5, chat 16 in 26, check 22); Full Body figure through `ChallengeWorkoutIcon` (routine icon).
  Tests `TodayLayoutTest`; checked on the emulator (strip, Start tile, wider tiles with "Nothing yet today" in full).
- Status lines need the backend's `includeToday` / `today` (today-bento-backend-prompt.md); until it ships every running tile shows `Day X` only (TODAY-EDGE-01).
- Built and unit-tested; not yet checked on a device against the prototype (test-matrix.md).
