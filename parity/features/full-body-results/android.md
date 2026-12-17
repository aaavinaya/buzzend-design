---
feature: full-body-results
platform: android
spec_version: 1.1
last_updated: 2026-12-07
---

# Full Body results — Android conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| FBR-RULE-01 | MATCH | `feature/fullbody/domain/FullBodyScoring.kt`: `FullBodyScoring.earnsStars` (false for `ENDED` only), `resultHero` → `FullBodyResultHero`; `FullBodySessionRunner.resultHero`. Tests `FullBodyIncompleteTest` |
| FBR-RULE-02 | MATCH | Unchanged session rule: ✕ during the last set's final-count hold is already a finish (`FullBodySession.exit`), covered by `FullBodySessionTest` "the last set holds too, then finishes" |
| FBR-UI-01 | MATCH | `FullBodyResultsScreen`: `INCOMPLETE` → `RoutineLine` + `IncompleteCard()` (alert 26 dp in a 56 dp circle, title 22 sp black, hint 14 sp semibold, 24/22/18 padding, `fullBodyCard` surface + border); ink `#66747E`, circle `#78909C` at 16 % |
| FBR-COPY-01 | MATCH | `FullBodyIncompleteCopy.TITLE` / `.HINT` (Domain); the closing line is still `cheer(ENDED)`. Test `FBR-COPY-01 incomplete copy` |
| FBR-EDGE-01 | MATCH | `resultHero` checks `hasNoReps` first (the rule moved from `FullBodyResultsCopy.isNoReps` into Domain; `FullBodyV8Test` updated). Test `FBR-EDGE-01 no reps wins over incomplete` |
| FBR-RULE-03 | MATCH | Tiles, rows, cheer, the bottom bar, the save (`ended = session.ended`), the completion line and analytics untouched |
| FBR-RULE-04 | MATCH | No change needed: `DayCard` / My day / the feed never list ENDED runs (server + app filter); no screen opens an ENDED run's detail |
| FBR-SHARE-01 | MATCH | `FullBodyResultsScreen` bottom bar: `FullBodyPrimaryButton("Share")` shown `if (flow.canShare)`, no `loading` / `enabled` (the `clipFinalizing` spinner, `CLIP_WAIT_MS` and `clipWaitTimedOut` removed) |
| FBR-SHARE-02 | MATCH | `Routes.CLIP_PREVIEW` with no clip yet renders `FullBodyClipWaitContent` (`presentation/components/`) from `state.clipWait` — its own screen with the Preview's chrome (decision FBR-D4): back → the "Discard this video?" confirm, "Preview", `SplitPostButton(enabled = false)`, Edit video · Save copy dimmed. Card: 250 dp, `#17171C`, radius 22, white-10 % border, 22/18/20 padding, `RoutineIcon` 28 in a 54 radius-16 primary-18 % box, line 18 sp black, meta 13 sp bold 62 %, `SlidingBar` 4 dp 1.2 s, "Preparing…" 12.5 sp extra-bold 75 % |
| FBR-SHARE-03 | MATCH | `onClipRecorded(uri)` sets `clipUri`; the route recomposes into the shared `ComposePreviewScreen` (music seed, pre-encode, HUD as before) |
| FBR-SHARE-04 | MATCH | `FullBodyFlowState.clipFailed`: set by `onClipRecorded(null)` (the recorder always answers, `PoseSessionRecorder.stop`) or by the `FullBodyClipWait.GIVE_UP_MS` (30 s) job started in `onClipFinalizing()`. `NoVideo`: alert 26 dp in a 56 dp circle `#FFB4A8` on `#FF7864` 14 %, title, hint, white 44 dp button ← "Back to results" → `nav.popBackStack(Routes.CLIP_PREVIEW, inclusive = true)` to Results (the nav convention's targeted pop) |
| FBR-COPY-02 | MATCH | `feature/fullbody/domain/FullBodyClipWait.kt`: `FullBodyClipWaitCopy` (+ `meta`, "1 rep"). Tests `FullBodyClipWaitTest` |
| FBR-SHARE-05 | MATCH | `ComposePreviewScreen` (shared, 899 lines) untouched; the AI workout flow, the 0.5 s tail, the recorder and the save unchanged |

## Notes
- The older "No reps counted" card still differs from iOS (camera icon, no circle, 22/20 padding). Out of scope here.
- v1.1 (Share always on): `testDevDebugUnitTest` targeted (`FullBodyClipWaitTest`, `FullBodyIncompleteTest`, `FullBodyV13Test`, `FullBodyV10Test`) 34 / 0 failures 2026-12-07. Not installed on the emulator (it is off); not run on a device.
