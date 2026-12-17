---
feature: home-today
platform: ios
spec_version: 1.9
last_updated: 2026-12-06
---

# Home "Today" section (Bento) — iOS conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| TODAY-UI-01 | MATCH | `HomeView.swift`: AI CTA · `TopActivitiesSection` · `TodaySection` · `HomeSetupSection` · community; old three sections deleted |
| TODAY-UI-02 | MATCH | `Sections/Today/TodaySection.swift` (header, grid, rails), `TodayGridTiles.swift`, `TodayWorkoutRail.swift`, `TodayChallengeRail.swift`; one card `todaySectionCard` (`TodayCard` 12 / 22, v1.3 D24), `todayTile` without shadow, rails bleed `TodayCard.padding`; Home gutter 18 (D15); `TodaySectionSkeleton.rail` keeps the loading rows inside the card (v1.4 fix) |
| TODAY-UI-03 | MATCH | Theme tokens + `TodayInk` light/dark inks; fonts `theme.fonts.choice.font(…relativeTo:)`; names `lineLimit(1)`. Not yet observed on device |
| TODAY-UI-04 | MATCH | One `Button` per tile with `accessibilityLabel`; ✎ and chat are overlay buttons with `todayHitArea(44)`; See all 44 tall |
| TODAY-KEEP-01 | MATCH | `TodayStreakTile` (TodayGridTiles): `StreakInfo.state`, `{n} day streak` on one row (`countLine`, v1.4 D27), red flame + ✓/✕/dash badge, no crack (v1.3, D23); tap → `showStreak` |
| TODAY-KEEP-02 | MATCH | `HomeTodayStatus.showsStreakRisk` (D14: last `week` cell not active) / `streakRiskText` → `Ends in {N}h` (v1.7 D37); `TodayStreakTile` shows `riskPill` IN PLACE of `statePill` (one pill, `TodayFlowLayout` removed) and the badge as `TodayInk.riskBadge` + clock; label via `streakAccessibilityLabel`. Tests `streakRiskPill`, `accessibilityLabels` |
| TODAY-KEEP-03 | MATCH | `TodaySection` header share button iff `snapshot.canShareDay`; action `shareDailyGoal` |
| TODAY-KEEP-04 | MATCH | `TodayStepsTile`: `DailyGoal` steps / goal, bar (6 above, none under, v1.4 D27), met → green; tap → `openProfile(uid, .day)`; ✎ → `stepGoalPresented` |
| TODAY-KEEP-05 | MATCH | `TodayStepsOffTile`: `Steps are off` + Enable pill → settings URL (only the pill acts, D11) |
| TODAY-KEEP-06 | MATCH | `TodayWorkoutRail`: `MyDay.routines` (→ `openedRun`), singles (→ Stats), Start / Add last |
| TODAY-KEEP-07 | MATCH | `TodayGrid.statsRow` (v1.6 D34): `HomeTodayStatus.statItems` (`repsTotal`, `ActivityStats` kcal, `MeasurementSettings` distance via `splitUnit`, `activeLabel`) as equal columns with 1-wide dividers; `statsAccessibilityLabel` |
| TODAY-KEEP-08 | MATCH | `ChallengesRailViewModel` (moved unchanged); `onAppear` of last tile → `loadMoreIfNeeded`; `TodayChallengeLoadingTile` |
| TODAY-KEEP-09 | MATCH | `TodayChallengeTile`: `TodayChallengeFigure` (single · Multi +N · Full Body routine icon) with `TodayTileStatusView` beside it (v1.5), name, `Day X` / `Upcoming`, `TodayEliminationMark`, tap → `onOpenChallenge`, chat → `ChallengeRoute` · v1.2: Full Body = the routine icon (D20), tile 136 wide (D19) |
| TODAY-KEEP-10 | MATCH | `TodayChallengeRail` header See all iff challenges non-empty → `showMyChallenges`; `TodayNoChallengesRow` Browse → `onBrowseChallenges` |
| TODAY-RULE-01 | MATCH | Status only from `HomeChallenge.today` via `HomeTodayStatus.tileStatus` |
| TODAY-RULE-02 | MATCH | `HomeTodayStatus.eliminationStatus` (out → met → ring + `count`, the ring alone at 0 via `nothingYet`; v1.9 D39) |
| TODAY-RULE-03 | MATCH | `HomeTodayStatus.standardStatus` (REPS / STEPS only, D9): ✓ + count from 1 rep or step, Multi steps pick via `stepsPicked` (D21 / D22), else the ring alone (`nothingYet`, no word, D39). Full Body (D38): `tileStatus(for:runsToday:)` → `fullBodyDoneToday(runs:routine:)` (a COMPLETED run of the routine at its level, any level without one); not done → ring + count. `TodaySection` passes `snapshot.myDay?.routines` through `TodayChallengeRail` to `TodayChallengeTile`. Tests `HomeTodayFullBodyTickTests` |
| TODAY-RULE-04 | MATCH | `HomeTodayStatus.startsWord` (calendar days, `Calendar.current`): `Today` / `Tomorrow` / `In N days` |
| TODAY-RULE-05 | MATCH | `TodayChallengeRail.header`: See all alone at the right, label `See all challenges` (v1.6 D33; `challengesLine` / `TodayChallengesLineView` removed); `headerSubtitle` (v1.3, D25) |
| TODAY-RULE-06 | MATCH | `HomeTodayStatus.showsStepsTile`; streak `wide` spans 4 |
| TODAY-RULE-07 | MATCH | `HomeTodayStatus.showsStatsStrip`; reps item hidden at 0 |
| TODAY-RULE-08 | MATCH | `HomeTodayStatus.emptyNote` (D10 order) beside the Start tile: `TodayWorkoutRail.emptyRow` (v1.4, D28) |
| TODAY-RULE-09 | MATCH | `ChallengeCardAccent.homeColor(at:)` |
| TODAY-RULE-10 | MATCH | `TodayTileStatusView` in the figure's row (badge 22 over the word, `statusGap` 12, `statusInset` 5 top / right like the chat glyph (D32), shrinks to 60 %): `TodayCheckBadge` / `TodayOpenBadge` / `TodayOutBadge` / `TodayUpcomingBadge` (v1.5 D31); test `ringTilesAreTheOnesLeft` |
| TODAY-EDGE-01 | MATCH | `tileStatus` returns nil without `today`; the status box is kept, empty, so tiles stay one height |
| TODAY-EDGE-02 | MATCH | Elimination count in an unknown unit → ring, no word; Standard count in an unknown unit / RUNS → nil (`count(_:units:)` → `.unworded`) |
| TODAY-API-01 | MATCH | `HomeEndpoints.swift` body `includeToday: true` for `.running` only; `HomeEndpointTests` |
| TODAY-API-02 | MATCH | `ChallengeResponseDTO.today` (lenient decode) → `ChallengeTodayMapper` → `ChallengeToday` |
| TODAY-COPY-01 | MATCH | `TodaySection` "My Activities" (v1.3); `TodayChallengeRail` "See all" only, shown only with challenges (v1.6) |
| TODAY-COPY-02 | MATCH | `HomeTodayStatus.eliminationStatus` / `count` / `unitNoun`: `Done` · `Out` · `{n} reps|steps|runs` · no word at 0 (D39) |
| TODAY-COPY-03 | MATCH | `HomeTodayStatus.standardStatus` / `count` (+ `{n} steps` for a Multi's steps pick) |
| TODAY-COPY-04 | MATCH | `HomeTodayStatus.emptyNote`, beside the Start tile (v1.4) |
| TODAY-COPY-05 | MATCH | `HomeTodayStatus.grouped` (en_US) |
| TODAY-COPY-06 | MATCH | `HomeTodayStatus.challengeAccessibilityLabel` + `spokenStatus` (v1.5), `runAccessibilityLabel`, `singleAccessibilityLabel`, `streakAccessibilityLabel`, `stepsAccessibilityLabel` |

## Notes
- v1.2 (2026-11-30, the user's review, D17–D20): `TodayFlowLayout(spreadsRows: true)` + `evenGap(free:count:minimum:)`
  spread the stats strip; the Start tile is centred (`TodayWorkoutRail.startTile`); `TodayChallengeMetrics` (136 / 10 /
  18, figure 44 / 34, name 13.5, status 11.5, day 11.5, chat 16 in 26, check 22); Full Body figure through
  `ChallengeWorkoutGlyph` (routine icon). Tests `TodayLayoutTests`. Build-for-testing only.
- Tile statuses need the backend's `includeToday` / `today` (today-bento-backend-prompt.md); without it every running tile shows `Day X` only (TODAY-EDGE-01).
- v1.5 / v1.6 (D31 / D32): the tile is three rows, the name with `nameLeading` 1 above and below; the loading placeholders are 120 tall (`TodaySectionSkeleton`).
- Built and unit-tested; not yet checked on a device against the prototype (test-matrix.md).
- v1.6 (D35): `TodayCard.sectionGap` 18 between the sections (`railTopInset` 2 / `railBottomInset` 4 inside it); `nameLeading` 2; tile placeholders 122.
