---
feature: home-today
platform: android
spec_version: 1.9
last_updated: 2026-12-06
---

# Home "Today" section (Bento) — Android conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| TODAY-UI-01 | MATCH | `HomeScreen.kt`: items ai-pulse · top-activities · `today` · checklist · community; `communityHeaderIndex` updated; old three sections deleted |
| TODAY-UI-02 | MATCH | `ui/sections/today/TodaySection.kt`, `TodayGridTiles.kt`, `TodayWorkoutRail.kt`, `TodayChallengeRail.kt`; one card `Modifier.todaySectionCard()` (`TodayCardPadding` 12 / `TodayCardShape` 22, v1.3 D24), `todayTile` without shadow, rails `fullBleed(TodayCardPadding)`; Home gutter 18dp (D15); `SkeletonRail` keeps the loading rows at full width, cut by the card (v1.4 fix) |
| TODAY-UI-03 | MATCH | `BuzzendTheme.colors` + light/dark inks; text in sp; names single-line ellipsis. Not yet observed on device |
| TODAY-UI-04 | MATCH | One merged clickable per tile with contentDescription; ✎ and chat 48dp corner targets |
| TODAY-KEEP-01 | MATCH | Streak tile (TodayGridTiles): `Momentum.state`, `{n} day streak` on one row (number via `ShrinkToFitText`, v1.4 D27), red flame + ✓/✕/dash badge, no crack (v1.3, D23); tap → `onOpenStreak` |
| TODAY-KEEP-02 | MATCH | `HomeTodayStatus.streakRisk` → `Ends in {N}h` (v1.7 D37); `Momentum.hoursLeft` + `loggedToday` (D14: `week[todayIndex]`); `StreakTile` shows the risk `StreakPill` IN PLACE of `StreakStatePill` (one pill, no `FlowRow`), `StreakEmblem(atRisk)` → `TodayInk.riskBadge` + clock; `streakLabel`. Tests `risk pill only for…`, `streak labels` |
| TODAY-KEEP-03 | MATCH | Header share iff `shareAvailable`; `showShare = true` |
| TODAY-KEEP-04 | MATCH | Steps tile: `DailyGoal`, bar (6 above, none under, v1.4 D27), met → success; tap → `onOpenMyStatsToday`; ✎ → `showStepGoal` |
| TODAY-KEEP-05 | MATCH | `StepsOffTile`: `Steps are off` + Enable pill → `rememberEnableStepTracking` (only the pill acts, D11) |
| TODAY-KEEP-06 | MATCH | `TodayWorkoutRail.kt`: `myDay.routines` (→ `openedRun`), singles (→ Stats), Start / Add last |
| TODAY-KEEP-07 | MATCH | `StatsRow` (v1.6 D34): `HomeTodayStatus.statItems` (reps total, `WorkoutMetrics.calories`, `distanceLabel` via `splitUnit`, `activeLabel`) as equal weighted columns with 1-wide dividers; `statsLabel` |
| TODAY-KEEP-08 | MATCH | `ChainedPaginator(ACTIVE, FUTURE)` unchanged; at-end trigger → `loadMoreChallenges`; `LoadingTile` |
| TODAY-KEEP-09 | MATCH | `ChallengeTile`: workout mark (single · Multi +N · Full Body routine icon) with `TileStatus` beside it (v1.5), name, `Day X` / `Upcoming`, compact Elimination mark, tap → `onOpenChallengeCard`, chat → `onOpenChallengeChat` · v1.2: Full Body = the routine icon (D20), tile 136 wide (D19) |
| TODAY-KEEP-10 | MATCH | See all iff challenges non-empty (D16) → My Challenges; `NoChallengesRow` Browse → Discover |
| TODAY-RULE-01 | MATCH | Status only from `HomeChallengeCard.today` via `HomeTodayStatus.tileStatus` |
| TODAY-RULE-02 | MATCH | `HomeTodayStatus.eliminationStatus` (out → met → ring + count, the ring alone at 0 via `NOTHING_YET`; v1.9 D39) |
| TODAY-RULE-03 | MATCH | `HomeTodayStatus.standardStatus` (REPS / STEPS only, D9): ✓ + count from 1 rep or step, Multi steps pick via `stepsPicked` (D21 / D22), else the ring alone (`NOTHING_YET`, no word, D39). Full Body (D38): `todayTileStatus(card, runsToday, todayDate)` (TodayChallengeRail.kt) → `HomeTodayStatus.fullBodyDoneToday(runs, routineId, level)`; `HomeChallengeCard.routineLevel` mapped from `routine.level`; `TodaySection` passes `state.myDay?.routines`. Tests `HomeTodayFullBodyTickTest` |
| TODAY-RULE-04 | MATCH | `HomeTodayStatus.startsWord` (calendar days, device zone): `Today` / `Tomorrow` / `In N days` |
| TODAY-RULE-05 | MATCH | `TodayChallengesHeader`: See all alone at the right, label `See all challenges` (v1.6 D33; `challengesLine` / `TodayChallengesLineText` / `TodaySummaryEntry` removed); `headerSubtitle` (v1.3, D25) |
| TODAY-RULE-06 | MATCH | `HomeTodayStatus` steps-tile rule; streak spans 4 |
| TODAY-RULE-07 | MATCH | `HomeTodayStatus` stats-strip rule; reps item hidden at 0 |
| TODAY-RULE-08 | MATCH | `HomeTodayStatus.emptyNote` (D10 order) beside the Start tile: `TodayWorkoutRail` `EmptyRow` (v1.4, D28) |
| TODAY-RULE-09 | MATCH | `ChallengeCardAccent.homeForIndex` |
| TODAY-RULE-10 | MATCH | `TileStatus` in the figure's row (badge 22 over the word, `StatusGap` 12, `StatusInset` 5 top / end like the chat glyph (D32), `ShrinkToFitText` to 60 %): `DiscBadge` ✓ / ✕ / clock, the bordered ring (v1.5 D31); test `ring tiles are the ones left today` |
| TODAY-EDGE-01 | MATCH | `tileStatus` null without `today`; the status box is kept, invisible, so tiles stay one height |
| TODAY-EDGE-02 | MATCH | Elimination count in an unknown unit → ring, no word; Standard count in an unknown unit / RUNS → null (`todayCount` → `Unworded`) |
| TODAY-API-01 | MATCH | `ChallengeFilterRequestDto.includeToday`, set for ACTIVE in `HomeRepositoryImpl.loadChallenges`; `HomeTodayDataTest` (MockWebServer) |
| TODAY-API-02 | MATCH | `ChallengeResponseDto.today` → `toCard` → `ChallengeToday` |
| TODAY-COPY-01 | MATCH | "My Activities" header (v1.3); "See all" only, shown only with challenges (v1.6) |
| TODAY-COPY-02 | MATCH | `HomeTodayStatus.eliminationStatus` / `todayCount` / `noun`: `Done` · `Out` · `{n} reps|steps|runs` · no word at 0 (D39) |
| TODAY-COPY-03 | MATCH | `HomeTodayStatus.standardStatus` / `todayCount` (+ `{n} steps` for a Multi's steps pick) |
| TODAY-COPY-04 | MATCH | `HomeTodayStatus.emptyNote`, beside the Start tile (v1.4) |
| TODAY-COPY-05 | MATCH | `HomeTodayStatus.count` (Locale.US) |
| TODAY-COPY-06 | MATCH | `HomeTodayStatus.challengeLabel` + `spokenStatus` (v1.5), run / single / streak / steps labels |

## Notes
- v1.2 (2026-11-30, the user's review, D17–D20): `SpreadEvenly` arrangement on the strip's `FlowRow`; `RailTile(centered
  = true)` for the Start tile; tile constants in `TodayChallengeRail.kt` (136 / 10 / 18, figure 44 / 34, name 13.5,
  status 11.5, day 11.5, chat 16 in 26, check 22); Full Body figure through `ChallengeWorkoutIcon` (routine icon).
  Tests `TodayLayoutTest`; checked on the emulator (strip, Start tile, wider tiles with "Nothing yet today" in full).
- Tile statuses need the backend's `includeToday` / `today` (today-bento-backend-prompt.md); without it every running tile shows `Day X` only (TODAY-EDGE-01).
- v1.5 / v1.6 (D31 / D32): the tile is three rows, the name with `NameLeading` 1 above and below; the loading placeholders are 120 tall (`ChallengeRailSkeleton`).
- Built and unit-tested; not yet checked on a device against the prototype (test-matrix.md).
- v1.6 (D35): `TodaySectionGap` 18 between the sections (`TodayRailTopInset` 2 / `TodayRailBottomInset` 4 inside it); `NameLeading` 2; tile placeholders 122.
