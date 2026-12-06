---
feature: full-body-results
platform: ios
spec_version: 1
last_updated: 2026-12-06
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

## Notes
- Build: `build-for-testing` (Buzzend Dev, Debug-Dev) succeeded 2026-12-06; SwiftLint clean on the changed files. Not run on a device yet.
