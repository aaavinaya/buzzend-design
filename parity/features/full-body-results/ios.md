---
feature: full-body-results
platform: ios
spec_version: 1.1
last_updated: 2026-12-07
---

# Full Body results — iOS conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| FBR-RULE-01 | MATCH | `Features/FullBody/Domain/FullBodyScoring.swift`: `FullBodyScoring.earnsStars(_:)` (false for `.ended` only) and `resultHero(_:status:)` → `FullBodyResultHero`; `FullBodySessionViewModel.resultHero`. Tests `FullBodyIncompleteTests` |
| FBR-RULE-02 | MATCH | Unchanged session rule: only `FullBodySession.exit` sets `ended`. ✕ pauses first (`pauseForExitConfirm` → `pause` ends a final-count hold), so ✕ in the last set's hold finishes with `ended == false`. Test `leavingDuringTheLastSetsFinalHoldIsNotEnded` |
| FBR-UI-01 | MATCH | `FullBodyResultsView`: `.incomplete` → `routineLine` + `incompleteCard`; the card is the shared `neutralCard(ink:circle:title:hint:)` the 0-rep card uses (alert 26 in a 56 circle, title 22 black, hint 14 semibold, 24/22/18 padding, surface + border + card shadow); ink `#66747E`, circle `#78909C` at 16 % |
| FBR-COPY-01 | MATCH | `FullBodyIncompleteCopy.title` / `.hint` (Domain); the closing line is still `FullBodyResultsView.cheer(.ended)`. Test `incompleteCopy` |
| FBR-EDGE-01 | MATCH | `resultHero` checks `hasNoReps` first. Test `noRepsWinsOverIncomplete` |
| FBR-RULE-03 | MATCH | Tiles, rows, cheer, the action bar, `RoutineSaveBuilder` (`ended:`), `saysRoutineComplete` and analytics untouched |
| FBR-RULE-04 | MATCH | No change needed: `DayCard.groups` filters `.ended`; the server leaves ENDED runs out of My day / the feed; no screen opens an ENDED run's detail |
| FBR-SHARE-01 | MATCH | `FullBodyResultsView` action bar: `FullBodyPrimaryButton("Share")` shown `if coordinator.canShare`, no disabled / opacity / spinner (`isAwaitingClip` and the 4.5 s poll removed from `FullBodyCoordinator`) |
| FBR-SHARE-02 | MATCH | `proceedToShare()` → `.clipPreview` at once. `WorkoutPreviewView` gained a `clipWaiting` slot (the AI workout's default stays `WorkoutClipSpinner`); `FullBodyFlowView` passes `FullBodyClipWaitView` (`Presentation/Components/`) driven by `coordinator.clipWait`: 250 card, `#17171C`, radius 22, white-10 % border, 22/18/20 padding, routine icon 28 in a 54 radius-16 primary-18 % square, line 18 black, meta 13 bold 62 %, `SlidingBar` 4 high 1.2 s (still under Reduce Motion), "Preparing…" 12.5 heavy 75 %. Post ▾ / Edit video / Save copy already `.disabled(editAsset == nil)`; back unchanged |
| FBR-SHARE-03 | MATCH | `FullBodyCoordinator.clipRecorded` sets `editAsset` whenever the clip lands (clears `clipFailed`); the Preview's `.task(id: editAsset?.id)` seeds the music and the stage plays it |
| FBR-SHARE-04 | MATCH | `clipFailed`: set on a nil clip (`clipRecorded`), by `FullBodySessionViewModel.finishRoutine` at once when `!controller.isRecordingWithFrames` (no callback would come), or by the `clipGiveUp` (30 s) backstop from `sessionDidFinish`. `FullBodyClipWaitView` `.failed`: alert 26 in a 56 circle `#FFB4A8` on `#FF7864` 14 %, title, hint, white 44 button ← "Back to results" → `backToResults()` (`step = .results`) |
| FBR-COPY-02 | MATCH | `Features/FullBody/Domain/FullBodyClipWait.swift`: `FullBodyClipWaitCopy` (+ `meta(reps:time:)`, "1 rep"). Tests `FullBodyClipWaitTests` |
| FBR-SHARE-05 | MATCH | The AI workout calls `WorkoutPreviewView(coordinator:)` (spinner default, unchanged); `clipTail`, `CameraController` and the run's save untouched |

## Notes
- Build: `build-for-testing` (Buzzend Dev, Debug-Dev) succeeded 2026-12-06; SwiftLint clean on the changed files. Not run on a device yet.
- v1.1 (Share always on): `build-for-testing` succeeded 2026-12-07; SwiftLint clean on the changed files. Not run on a device yet.
