---
feature: home-today
platform: ios
spec_version: 1.3
last_updated: 2026-11-30
---

# Home "Today" section (Bento) — iOS conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| TODAY-UI-01 | MATCH | `HomeView.swift`: AI CTA · `TopActivitiesSection` · `TodaySection` · `HomeSetupSection` · community; old three sections deleted |
| TODAY-UI-02 | MATCH | `Sections/Today/TodaySection.swift` (header, grid, rails), `TodayGridTiles.swift`, `TodayWorkoutRail.swift`, `TodayChallengeRail.swift`; one card `todaySectionCard` (`TodayCard` 12 / 22, v1.3 D24), `todayTile` without shadow, rails bleed `TodayCard.padding`; Home gutter 18 (D15) |
| TODAY-UI-03 | MATCH | Theme tokens + `TodayInk` light/dark inks; fonts `theme.fonts.choice.font(…relativeTo:)`; names `lineLimit(1)`. Not yet observed on device |
| TODAY-UI-04 | MATCH | One `Button` per tile with `accessibilityLabel`; ✎ and chat are overlay buttons with `todayHitArea(44)`; See all 44 tall |
| TODAY-KEEP-01 | MATCH | `TodayStreakTile` (TodayGridTiles): `StreakInfo.state`, red flame + ✓/✕/dash badge, no crack (v1.3, D23); tap → `showStreak` |
| TODAY-KEEP-02 | MATCH | `HomeTodayStatus.showsStreakRisk` / `streakRiskText` (D14: last `week` cell not active) |
| TODAY-KEEP-03 | MATCH | `TodaySection` header share button iff `snapshot.canShareDay`; action `shareDailyGoal` |
| TODAY-KEEP-04 | MATCH | `TodayStepsTile`: `DailyGoal` steps / goal, bar, met → green; tap → `openProfile(uid, .day)`; ✎ → `stepGoalPresented` |
| TODAY-KEEP-05 | MATCH | `TodayStepsOffTile`: `Steps are off` + Enable pill → settings URL (only the pill acts, D11) |
| TODAY-KEEP-06 | MATCH | `TodayWorkoutRail`: `MyDay.routines` (→ `openedRun`), singles (→ Stats), Start / Add last |
| TODAY-KEEP-07 | MATCH | `TodayStatsStrip`: `repsTotal`, `ActivityStats` kcal, `MeasurementSettings` distance, `activeLabel` |
| TODAY-KEEP-08 | MATCH | `ChallengesRailViewModel` (moved unchanged); `onAppear` of last tile → `loadMoreIfNeeded`; `TodayChallengeLoadingTile` |
| TODAY-KEEP-09 | MATCH | `TodayChallengeTile`: `TodayChallengeFigure` (single · Multi +N · Full Body routine icon), name, `Day X` / `Upcoming`, `TodayEliminationMark`, tap → `onOpenChallenge`, chat → `ChallengeRoute` · v1.2: Full Body = the routine icon (D20), tile 136 wide (D19) |
| TODAY-KEEP-10 | MATCH | `TodayChallengeRail` header See all iff challenges non-empty → `showMyChallenges`; `TodayNoChallengesRow` Browse → `onBrowseChallenges` |
| TODAY-RULE-01 | MATCH | Status only from `HomeChallenge.today` via `HomeTodayStatus.line` |
| TODAY-RULE-02 | MATCH | `HomeTodayStatus.eliminationLine` / `leftText` (out → met → left; D7, D8) |
| TODAY-RULE-03 | MATCH | `HomeTodayStatus.standardLine` (REPS / STEPS only, D9); `showsCheck` from 1 rep or step, Multi steps pick via `stepsPicked` (v1.3, D21 / D22) |
| TODAY-RULE-04 | MATCH | `HomeTodayStatus.startsText` (calendar days, `Calendar.current`) |
| TODAY-RULE-05 | MATCH | `HomeTodayStatus.challengesLine` → `TodayChallengesLine`, drawn by `TodayChallengesLineView` (13.5 / 700, number 800 primary; all done ✓ green); `headerSubtitle` (v1.3, D25 / D26) |
| TODAY-RULE-06 | MATCH | `HomeTodayStatus.showsStepsTile`; streak `wide` spans 4 |
| TODAY-RULE-07 | MATCH | `HomeTodayStatus.showsStatsStrip`; reps item hidden at 0 |
| TODAY-RULE-08 | MATCH | `HomeTodayStatus.emptyNote` (D10 order) under the lone Start tile |
| TODAY-RULE-09 | MATCH | `ChallengeCardAccent.homeColor(at:)` |
| TODAY-EDGE-01 | MATCH | `line` returns nil without `today`; status row reserved only when a tile has one |
| TODAY-EDGE-02 | MATCH | nil for unknown unit / missing numbers / left ≤ 0 not met / Multi none open |
| TODAY-API-01 | MATCH | `HomeEndpoints.swift` body `includeToday: true` for `.running` only; `HomeEndpointTests` |
| TODAY-API-02 | MATCH | `ChallengeResponseDTO.today` (lenient decode) → `ChallengeTodayMapper` → `ChallengeToday` |
| TODAY-COPY-01 | MATCH | `TodaySection` "My Activities" (v1.3); `TodayChallengeRail` the line + "See all", shown only with challenges (v1.3) |
| TODAY-COPY-02 | MATCH | `HomeTodayStatus.leftText` / `workoutNoun(count:)` / `unitNoun` |
| TODAY-COPY-03 | MATCH | `HomeTodayStatus.standardLine` (+ `{n} steps today` for a Multi's steps pick, v1.3) |
| TODAY-COPY-04 | MATCH | `HomeTodayStatus.emptyNote` |
| TODAY-COPY-05 | MATCH | `HomeTodayStatus.grouped` (en_US) |
| TODAY-COPY-06 | MATCH | `HomeTodayStatus.challengeAccessibilityLabel`, `runAccessibilityLabel`, `singleAccessibilityLabel`, `streakAccessibilityLabel`, `stepsAccessibilityLabel` |

## Notes
- v1.2 (2026-11-30, the user's review, D17–D20): `TodayFlowLayout(spreadsRows: true)` + `evenGap(free:count:minimum:)`
  spread the stats strip; the Start tile is centred (`TodayWorkoutRail.startTile`); `TodayChallengeMetrics` (136 / 10 /
  18, figure 44 / 34, name 13.5, status 11.5, day 11.5, chat 16 in 26, check 22); Full Body figure through
  `ChallengeWorkoutGlyph` (routine icon). Tests `TodayLayoutTests`. Build-for-testing only.
- Status lines need the backend's `includeToday` / `today` (today-bento-backend-prompt.md); until it ships every running tile shows `Day X` only (TODAY-EDGE-01).
- Built and unit-tested; not yet checked on a device against the prototype (test-matrix.md).
