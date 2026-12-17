---
feature: challenge-workout-tiles
platform: android
spec_version: 2
last_updated: 2026-12-17
---

# Challenge detail — workouts as mini tiles — Android conformance

## Conformance

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| CWT-SCOPE-01 | MATCH | Tiles only in `ModeTodayCardView`'s `Checklist` branch (EliminationDetailViews.kt → `ChecklistTiles`, ModeTodayTiles.kt) and `ChallengeWorkoutsHeader` (ChallengeWorkoutsDetail.kt, MULTI / FULL_BODY only). `EliminationTodayCardView` (single-workout Elimination) and the single-workout detail are untouched. |
| CWT-SCOPE-02 | MATCH | `showsHowItsDone` and ChallengeDetailScreen.kt untouched (same callbacks). Today card: header, status pill, `Footer(card.footer)`, the green `ok` card, `livesLine` and `StepsDeadlineHint` unchanged. How it's done: header + sub and the Full Body "N reps in one full session" footer unchanged. Full Body Today states / strip, `FullBodyMyCard`, `OutCard` untouched. |
| CWT-UI-01 | MATCH | `WorkoutTileRail` (ui/detail/ChallengeWorkoutTile.kt): `LazyRow`, `spacedBy(8.dp)`, items in list order (`card.lines` pick order / `challenge.workouts` / `routine.steps`). `Modifier.bleedHorizontally(inset)` widens it over the card's padding and gives that back as `contentPadding` (15 Today / 14 How), so the next tile peeks out. Fixed 92 × 106 tiles: the card's height no longer depends on the count. |
| CWT-UI-02 | MATCH | `ChallengeWorkoutTile`: 92 × 106, `RoundedCornerShape(14)`, 1 dp `colors.border`, `colors.surface`; `WorkoutGlyphForCode` at 42 with no background (the fallback glyph at 26 in `textTertiary`, as `.ukn`); ▶ = the existing `DemoPlayBadge`; name 12 sp ExtraBold `textPrimary`, 2 lines; value 11 sp Bold `textSecondary`, 2 lines; no numbers. |
| CWT-STATE-01 | MATCH | `ChallengeWorkoutTiles.todayValue` ("14 / 20", "3,200 / 5,000", no unit); `progress = line.progress` → 3 dp bottom bar inside the border, `colors.primary`, `EliminationTint.OkBase` once met; met → OkBase 6 % fill, 35 % border, `Corner.DONE` (18 green circle, white 11 check). |
| CWT-STATE-02 | MATCH | `ChallengeWorkoutTiles.todayCorner`: Steps not met → `AUTO` (9.5 sp Black `textTertiary` on `surfaceAlt` chip), met → `DONE`, its sync running → `SYNCING` (14 dp `CircularProgressIndicator`), also when met, as the old row's trailing did. |
| CWT-STATE-03 | MATCH | `ChecklistTiles`: `recordable = WorkoutType.fromCode(code)?.toExercise() != null` → `todayTap` = `NONE` (no clickable), `todayCorner` = `NONE`, fallback glyph, no ▶ (`todayRowDemo` is null). |
| CWT-STATE-04 | MATCH | `ChallengeWorkoutTiles.howItsDoneMulti(workout, isElimination)` (Standard null / Steps "Auto"; Elimination "20 a day" / "5,000 steps / day") and `howItsDoneFullBody(reps)` ("30 reps"; null without a level), domain/ChallengeWorkouts.kt. Tests: `ChallengeWorkoutTilesTest`. |
| CWT-RULE-01 | MATCH | `ChallengeWorkoutTiles.todayTap` + `ChecklistTiles`: `START` → `onStartWorkout(code)` (same callback the Start pill called, now behind `dropUnlessResumed`); Steps → `onStepsTap` (sync, permission prompt first); met → no click (D4); the icon → `onOpenDemo(code)` as its own 44 dp clickable inside the tile. |
| CWT-RULE-02 | MATCH | `ChallengeWorkoutsHeader`: with a start (`howItsDoneStart`, CTA is Record / Start) the icon opens the demo and the tile runs `onStartExercise` / `onStartRoutine` (`dropUnlessResumed`, as before); without one the whole tile opens the demo. Steps tile: no tap (no exercise → no demo, no start), as today's row (2026-12-11); the spec's "sync now" for it was a mistake, confirmed by the coordinator on 2026-12-16. |
| CWT-RULE-03 | MATCH | `ChallengeDemoOverlay` (ChallengeWorkoutsDetail.kt) is the one demo host for both "How it's done" tiles and a Today tile's ▶ (`instructionsFor` in ChallengeDetailScreen.kt). `challengeDemoStart(state, eliminationCtaOf(...), exercise)` = the tile's own `howItsDoneStart` under `detailCtaOf(...).isRecord`: MULTI that workout, FULL_BODY the routine; null (✕ only) when not a member, upcoming, eliminated, ended, or a workout the app can't record. A met Today tile's demo still shows it while the main button is Record. Tap: `WorkoutDemoSheet(start = DemoStartAction(...))` pauses the video and fires once (`started`), the overlay closes the demo, then `howItsDoneStartAction` runs the tile's call (`onRecordExercise` / `onRecord`, behind `dropUnlessResumed`). `WorkoutDemoSheet` draws it as a primary `FinishPill` in portrait and landscape; the camera's and Streak's demos pass no start. Tests: `ChallengeDemoStartTest`. |
| CWT-EDGE-01 | MATCH | `showsDemoBadge = exercise.hasDemo()`; the icon gets its own clickable only with a demo (`onIconClick` null otherwise), so the icon is just part of the tile. |
| CWT-COPY-01 | MATCH | The Multi Standard Steps tile's value is `ChallengeSteps.AUTO` ("Auto", D1). `ChallengeSteps.COUNTED_AUTOMATICALLY` (the old sub line) removed as unused. The demo's button is `ChallengeWorkoutsCopy.START_WORKOUT` ("Start workout", v2; the same words on Multi and Full Body). Every other string on both cards unchanged. |
| CWT-UI-03 | MATCH | `ChallengeWorkoutTile`: one merged semantics node per tile (`clickable` or `semantics(mergeDescendants = true)`, texts `clearAndSetSemantics {}`), `contentDescription` = `todayLabel` ("Squats, 14 of 20" + ", target reached" / ", Syncing") or `howItsDoneLabel` ("Squats, 20 a day"); `onClickLabel` = "start the workout" / "sync your steps" / "show how to do it" (Full Body start: "Start Penta, Easy"). The demo is a separate focusable icon ("Squats demo", "show how to do it"), 44 dp target laid out as the 42 icon. |
| CWT-UI-04 | MATCH | `WorkoutTileRail`: `LazyRow` (no scroll indicator) with `rememberSnapFlingBehavior(state, SnapPosition.Start)`: a fling settles with a tile's leading edge on the content inset. |

## Notes
- Steps hint: Android counts steps with the phone's own step sensor (no Health Connect), so the click label is "sync
  your steps" without naming an app (the old sub line said "from your phone"). iOS: "Syncs your steps from Apple Health".
- Full Body start's click label stays the routine's ("Start Penta, Easy", `fullBodyStartLabel`), the label the old row
  read, because a tap on any step starts the whole routine. iOS reads "Starts the workout" there.
- The ▶ badge is the existing `DemoPlayBadge` (16, play 9, offset 4/4), "as today", not the design page's 17 badge with a
  2 px surface ring.
- Gap between the status pill and the rail = the design page's 12 (the pill's own 4 + 8); the in-place prototype's
  `.mw-status` margin makes it 16 there.
- `ModeTodayCard.Checklist.Line.value` ("3,200 / 5,000 steps") and `ChallengeSteps.progress` are no longer used by any
  screen (tests still pin them). They live in ChallengeModes.kt, which is over 800 lines, so they were left for the
  split that file needs, not edited here.
- Verified: compile, the related JVM tests, `assembleDevDebug` + install + relaunch on the emulator. Seen on the emulator
  (light, and dark for "How it's done"): the Multi Elimination Today tiles ("Jumping Jack" / "Squats", "0 / 5", ▶; the
  icon opened the demo) and Full Body Standard "How it's done" as a non-member ("20 reps" tiles, footer; the tile opened
  the demo). Not observed: met / Steps / syncing tiles, a start from a tile, a scrolling rail (no test challenge with 4+
  workouts), TalkBack.
- Verified v2 (CWT-RULE-03, 2026-12-17): `ChallengeDemoStartTest` + the related tile tests, `assembleDevDebug`, install
  (md5 match), relaunch. Seen on the emulator (light): "7-Day High Knees & Burpees" (Multi Elimination, running, still
  in) — the High Knee Today tile's ▶ demo shows "Start workout"; a fast double tap opened one High Knee camera, and its
  ✕ returned to the challenge page with the demo closed. "7-Day Jumping Jacks & Squats" (upcoming, creator) — the
  "How it's done" tile opened the demo with the ✕ only. Not observed: Full Body's routine start from a demo, an
  eliminated / ended / non-member demo, the landscape sit-up layout, dark mode.
