---
feature: full-body-results
title: Full Body results — stars only for a workout done start to end
version: 1
last_updated: 2026-12-06
owners: [ios, android]
design_ref: docs/screens/workout/full-body-incomplete-options.html (option 3 "Neutral card", picked 2026-12-06)
---

# Full Body results: SPEC (canonical contract)

A Full Body workout earns stars only when it ran **start to end**: every exercise played out, each ending on its
target or when its time ran out. Missing reps is fine. A workout left mid-way with ✕ earns **no stars and no
verdict**; its results read **"Incomplete"** on a neutral card.

**Why:** a workout left after 4 jumping jacks showed "Ended early · ★ 1 Star · Good start" (the user's report,
2026-12-06). Stars are for finishing.

Scope: this delta covers only the results screen's hero. Everything else on Full Body results is unchanged.
Backend contract (unchanged): `java-itg-gochall` `docs/FULL_BODY_ROUTINES_API.md` §1 "Score and status".

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| FBR-RULE-01 | Stars and the verdict show only for a run that went start to end: status `COMPLETED` or `PARTIAL`. A run left with ✕ (`ENDED`) earns none | yes |
| FBR-RULE-02 | "Start to end" = the session finished by itself (the last exercise ended on its target or its time). Only a confirmed ✕ ends a run early; there is no skip | yes |
| FBR-UI-01 | An `ENDED` run with reps: the routine line ("Trio · Easy") above a neutral card in the hero's place: ⚠ icon in a grey circle, title, hint. No coloured hero, no status badge, no stars, no verdict | yes |
| FBR-COPY-01 | Exact strings (below) | yes |
| FBR-EDGE-01 | 0 reps wins: a run with no reps (ended or not) keeps the "No reps counted" card, as today | yes |
| FBR-RULE-03 | Unchanged around it: the tiles, the per-exercise rows, the closing line, Home · Retry · Share, the save (`status: ENDED`, its reps count), unlocking, the completion voice line, analytics | yes |
| FBR-RULE-04 | A saved `ENDED` run is never shown with stars. Today none of the screens showing a saved run's stars (run detail, Share your day, the feed's day card) receives one: the server and `DayCard.groups` leave them out. A future screen listing them (history) follows FBR-RULE-01 | yes |

## Details

### FBR-RULE-01 / FBR-RULE-02
- One Domain rule per app, tested: `FullBodyScoring.earnsStars(status)` → `false` for `ENDED` only.
- The results screen picks its hero from one Domain function: **no reps** (FBR-EDGE-01) → **incomplete** (`ENDED`) →
  **stars** (`COMPLETED` / `PARTIAL`).
- A ✕ tapped while the last set holds its final count already finishes the routine normally (the pause ends the
  hold first), so that run is `COMPLETED` / `PARTIAL`, not `ENDED`. No change needed.

### FBR-UI-01
- Same shape as the "No reps counted" card: surface, 1 pt border, large radius, card shadow; 24 top / 22 bottom /
  18 side padding; centred.
- Icon: ⚠ (`alert`) 26 pt in a 56 pt circle. Grey, the ended hero's colour family: icon ink `#66747E`, circle
  `#78909C` at 16 %. The same in light and dark.
- Title 22 pt black, text primary, 14 pt below the circle. Hint 14 pt semibold, text secondary, 6 pt below the title,
  centred, wraps.
- The routine line stays above it, 12 pt gap, as on the stars hero.

### FBR-COPY-01
- Title: **"Incomplete"**
- Hint: **"You ended this workout early. Finish it start to end to earn stars."**
- The closing line stays: "Something came up — no worries. The work you did still counts. 👍"

## Test matrix
| # | Case | Expected |
|---|------|----------|
| 1 | ✕ after a few reps (the report) | Routine line + Incomplete card; no badge, stars or verdict; tiles, row, closing line, Share as today |
| 2 | All exercises played out, some reps missed | Partially completed · ★ stars · verdict (unchanged) |
| 3 | All targets met | Completed · ★ stars · verdict (unchanged) |
| 4 | ✕ before any rep | "No reps counted" card (unchanged) |
| 5 | Light and dark | Card readable in both |
