---
feature: full-body-results
platform: android
spec_version: 1
last_updated: 2026-12-06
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

## Notes
- The older "No reps counted" card still differs from iOS (camera icon, no circle, 22/20 padding). Out of scope here.
