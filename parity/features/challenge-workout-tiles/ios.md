---
feature: challenge-workout-tiles
platform: ios
spec_version: 2
last_updated: 2026-12-17
---

# Challenge detail — workouts as mini tiles — iOS conformance

## Conformance

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| CWT-SCOPE-01 | MATCH | Tiles only in `EliminationTodayCardView` `.multiToday` (EliminationHubViews.swift) and `ChallengeWorkoutsHeader` `.multi` / `.fullBody` (ChallengeWorkoutsDetailComponents.swift). `.single` stays `EmptyView()`; the single Elimination `.today` / `.out` / `.pending` cases are untouched. |
| CWT-SCOPE-02 | MATCH | `ChallengeDetailViewModel.showsHowItsDone` untouched; ChallengeDetailView.swift only lost its demo `.sheet`, moved as-is into `.challengeDemoSheet` for CWT-RULE-03. Today card: `workoutsHeader`, `statusPill`, `footer`, `livesFooter`, green `container(tint:)` unchanged; How it's done: `card(sub:)` header + sub and the Full Body `repsInSession` footer unchanged. Full Body Today card, `FullBodyMyCardView`, out card, steps-deadline hint untouched. |
| CWT-UI-01 | MATCH | `ChallengeWorkoutTileRail` (ChallengeWorkoutTile.swift): `ScrollView(.horizontal)`, `HStack(spacing: 8)`, `.safeAreaPadding(.horizontal, inset)` + `.padding(.horizontal, -inset)` so it runs to the card's edges with the card padding (15 Today / 14 How) as content inset. Order = `lines` (pick order) / `workoutSetup.workouts` / `routine.steps`. Fixed-height tiles, so the card doesn't grow with the count. |
| CWT-UI-02 | MATCH | `ChallengeWorkoutTile`: 92 × 106, radius 14, 1 border (`theme.colors.border`), surface; icon `BZIconView` 42 with no background (a template fallback glyph at 26 in tertiary, as `.ukn`); ▶ = the existing `ChallengeDemoPlayBadge`; name 12 heavy primary, 2 lines; value 11 bold secondary, 2 lines; no numbers. Sizes in `ChallengeWorkoutTileMetrics`. |
| CWT-STATE-01 | MATCH | `EliminationChecklistLine.valueText` → "14 / 20" / "3,200 / 5,000" (unit dropped); `EliminationTodayCardView.todayTile`: `progress` → 3-high bottom bar inside the border (primary, `EliminationPalette.safeBase` once met); met → safeBase 6 % fill, 35 % border, `.done` corner (18 green circle, white check). |
| CWT-STATE-02 | MATCH | `todayTile` Steps: corner `.auto` (9.5 black tertiary on surfaceAlt) while not met, `.done` once met, `.syncing` (`ProgressView`, mini) while `isSyncingSteps`. A met Steps tile also shows the spinner while its sync runs, as the row's trailing did. |
| CWT-STATE-03 | MATCH | `trailing == .none`: no corner, `action` nil (no Button), fallback `.dumbbell` drawn at 26 tertiary; ▶ only if `demoAction(code)` returns one (nil for a code without a demo). |
| CWT-STATE-04 | MATCH | `ChallengeWorkoutTileValue.howItsDone(_:isElimination:)` (Multi: Standard nil / Steps "Auto", Elimination `perDayText`) and `howItsDone(fullBodyReps:)` ("30 reps", nil without a level), Domain/ChallengeWorkoutTiles.swift. Tests: ChallengeWorkoutTilesTests. |
| CWT-RULE-01 | MATCH | `todayTile`: `.start` → `onStartWorkout(code)` (= `viewModel.startWorkout(code:)`, same call as Start); Steps → `onStepsTapped` (= `viewModel.stepsTapped()`, Health prompt via `StepsTapAction`); met → no action (D4); icon → `demoAction(code)` as a 44 overlay button, a sibling of the tile's button. |
| CWT-RULE-02 | MATCH | `ChallengeWorkoutsHeader.tile(...)`: icon → demo (`viewModel.demoAction(code:)` / `openDemo(_:)`); the rest → `startTapped(viewModel.howItsDoneStart(...))` (workout / routine, no transition for the routine) while the CTA is Record / Start, else the demo. Steps tile: no tap, see Notes. |
| CWT-RULE-03 | MATCH | `ChallengeDetailViewModel.demoStart(for:)` (ChallengeDetailViewModel+DemoStart.swift) = the tile's `howItsDoneStart(workoutCode:)` for the challenge's code of that exercise (MULTI: that workout, only if recordable; FULL_BODY: `.routine` for any step; nil unless `primaryCTA == .record`, so nil for a non-member, Upcoming, eliminated, ended — D7). `.challengeDemoSheet(viewModel:)` (ChallengeDemoSheet.swift, moved out of ChallengeDetailView.swift) passes it to `WorkoutDemoSheet` as `startAction` (a full-width primary button, "Got it" look, portrait and landscape). Tap: `pendingStart` is set once (a second tap is ignored) and the sheet closes; its `onDismiss` runs `startFromHowItsDone` (no transition for the routine, as the tile). Every demo the page opens goes through it: How it's done tiles / ▶, Today tiles' ▶. The camera's demo (`WorkoutViewfinderView`, `startAction` nil) and Streak (`ExerciseDemoView`) are untouched. Tests: ChallengeDemoStartTests. |
| CWT-EDGE-01 | MATCH | `ChallengeWorkoutTile.demo == nil` → no badge, no icon button; the tile does only what its own `action` says (`tile(...)`: no start and no demo → no action). |
| CWT-COPY-01 | MATCH | Multi Standard Steps tile value = `ChallengeWorkoutsCopy.stepsAuto` ("Auto", D1). v2: the demo's button = `ChallengeWorkoutsCopy.demoStartWorkout` ("Start workout", Domain/ChallengeWorkoutTiles.swift), the same on Multi and Full Body. `stepsCountedAutomatically` (the old sub line) and `stepsProgress` ("… steps") removed as unused. Every other string unchanged. |
| CWT-UI-03 | MATCH | `ChallengeWorkoutTile.body`: `.accessibilityElement(children: .ignore)`, label "Squats, 14 of 20" (`ChallengeWorkoutsCopy.tileSpokenProgress`) / "Squats, 20 a day", value "target reached" / "Syncing", hint `ChallengeWorkoutTileHint` ("Starts the workout" / "Syncs your steps from Apple Health" / "Shows how to do it"), demo as `.accessibilityActions { Button("Watch {name} demo") }`. Icon tap target 44 (`demoButton`). |
| CWT-UI-04 | MATCH | `ChallengeWorkoutTileRail`: `ScrollView(.horizontal, showsIndicators: false)`, `.scrollTargetLayout()` + `.scrollTargetBehavior(.viewAligned(limitBehavior: .never))` (app target iOS 17.6), `.scrollBounceBehavior(.basedOnSize)`. |

## Notes
- **CWT-RULE-02, Steps tile: open question for the spec owner.** The spec says "today's Steps-row tap (sync now)", but
  today's "How it's done" Steps row has no tap. It was made untappable on 2026-12-11 (iOS 9e662dc, the user's call:
  "there's no demo to watch"), and Android `ChallengeWorkoutsDetail.kt` has no tap either. iOS keeps it that way (no
  tap, no ▶), which matches the spec's "everything a tap does stays as it is". If sync is wanted, it's a two-line change
  in `ChallengeWorkoutsHeader.multiTile`: `action: viewModel.stepsTapped`, `corner: viewModel.isSyncingSteps ? .syncing : .none`.
  The Today Steps tile does sync (CWT-RULE-01).
- The ▶ badge is the existing `ChallengeDemoPlayBadge` (16, play 9, offset 4/4), "as today". It is not the design
  page's 17 badge with a 2 px surface ring.
- VoiceOver: a Full Body tile used to read "Start Penta, Medium" (`recordAccessibilityLabel`). It now reads
  "Squats, 30 reps" with the hint "Starts the workout", per CWT-UI-03.
- Nunito's default line height is taller than the design's 1.15 / 1.2. If a tile ever had a 2-line name and a 2-line
  value, the text would truncate inside the 106 tile rather than overflow. No current name/value pair does that.
- CWT-RULE-03 tests: Multi / Full Body / not a member / requested / Upcoming / ended / can't record go through the view model. Eliminated / left is covered by the pure Elimination CTA rule (never Record), since the detail's hub can't be faked without a network; `demoStart` is nil whenever the CTA isn't Record.
- Verified by `build-for-testing` only (team rule). Behaviour, light/dark and VoiceOver were not observed on a device.
