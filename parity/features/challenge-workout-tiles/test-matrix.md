# Challenge workout tiles: test matrix

Both developers run the same cases on a phone, light and dark. Design: `docs/screens/home/challenge-workouts-carousel-options.html`.

| # | Case | Expect | IDs |
|---|------|--------|-----|
| 1 | Multi Elimination, member, running, 3 workouts, nothing done | Today card: 3 tiles "0 / 20" etc., empty bars, "3 workouts left"; no "How it's done" below | CWT-UI-01, CWT-UI-02, CWT-STATE-01, CWT-SCOPE-02 |
| 2 | Same, one workout met | That tile green, corner ✓, full green bar; tapping it does nothing; its ▶ icon opens the demo | CWT-STATE-01, CWT-RULE-01 |
| 3 | Same, tap a not-met tile (not its icon) | That workout's recording starts, as Start did | CWT-RULE-01 |
| 4 | Same, tap a tile's ▶ icon | The demo opens; the workout doesn't start | CWT-RULE-01, CWT-UI-03 |
| 5 | All met | Card turns green, "Safe for today", every tile ✓, footer "Come back tomorrow — same targets." | CWT-SCOPE-02, CWT-STATE-01 |
| 6 | Multi Elimination with Steps, not met | Steps tile "3,200 / 5,000", corner "Auto", no ▶; tap → sync (Health prompt first without access), spinner in the corner while it runs | CWT-STATE-02, CWT-RULE-01 |
| 7 | 5 workouts | Card height same as with 3; the rail scrolls sideways and settles on a tile | CWT-UI-01, CWT-UI-04 |
| 8 | A workout the app can't record | Fallback icon, value + bar, empty corner, tapping does nothing | CWT-STATE-03, CWT-EDGE-01 |
| 9 | Multi Elimination before the start / out / watching | "How it's done" tiles with "20 a day" / "5,000 steps / day"; icon → demo | CWT-STATE-04, CWT-RULE-02 |
| 10 | Multi Standard, member, running | "How it's done" tiles with names only; Steps tile "Auto" and not tappable; a rep tile → starts that workout; icon → demo | CWT-STATE-04, CWT-RULE-02, CWT-COPY-01 |
| 11 | Multi Standard, not a member | Tile → the demo | CWT-RULE-02 |
| 12 | Full Body Standard, member, running | My card as before; "How it's done" tiles "30 reps" …, footer "135 reps in one full session"; tile → starts the routine | CWT-STATE-04, CWT-RULE-02, CWT-SCOPE-02 |
| 13 | Full Body Elimination, not finished / stopped / done | Today card unchanged; "How it's done" tiles below it | CWT-SCOPE-02 |
| 14 | Full Body challenge without a level | Tiles with names only, sub "Penta" | CWT-STATE-04 |
| 15 | An exercise without a demo (sit-ups) | No ▶ badge on its tile | CWT-EDGE-01 |
| 16 | A single-workout challenge (classic and Elimination) | Exactly as before | CWT-SCOPE-01 |
| 17 | VoiceOver / TalkBack on a tile | Reads "Squats, 14 of 20" (+ state), the demo is a separate action / element | CWT-UI-03 |
| 18 | Multi Standard, member, running: tap a tile's ▶ icon | Demo opens with "Start workout"; tap it → the demo closes and that workout's camera opens | CWT-RULE-03, CWT-COPY-01 |
| 19 | Full Body, member, running: open any step's demo | "Start workout" → the routine starts (from its first step) | CWT-RULE-03 |
| 20 | Member of an upcoming challenge (your screenshot), an eliminated member, an ended challenge, a non-member | Demo shows ✕ only, no "Start workout"; tile opens the demo | CWT-RULE-03 |
| 21 | Multi Elimination, running, still in: a Today tile's ▶ icon | Demo with "Start workout" → that workout's camera | CWT-RULE-03 |
| 22 | Tap "Start workout" twice fast | One camera opens | CWT-RULE-03 |
