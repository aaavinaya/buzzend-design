# Home "Today" section: shared device test matrix

Run each case on BOTH iOS and Android, light and dark, and record pass or fail. Compare with
`today-section.html?only=D&state=<state>`. Status lines need a backend with `includeToday`; without it, case 12 applies.

| # | Case | Steps | Expected | IDs | iOS | Android |
|---|------|-------|----------|-----|-----|---------|
| 1 | Layout | Open Home | AI workout · Top activities · Today · Get started · Community; no old Streak / My Activities / My Challenges | TODAY-UI-01, TODAY-UI-02 | | |
| 2 | Progress | Active streak, some steps, a Full Body run + singles, Elimination (some left / one done), Standard, Multi, upcoming | Matches `state=progress`; header `My Activities`; Standard tiles with a count show the ✓ | TODAY-KEEP-01..09, TODAY-RULE-02..05, TODAY-COPY-01 | | |
| 3 | All done | Step goal met, every Elimination target met | Green check + bar; every Elimination tile ✓ `Done`; Standard keeps its count and shows the ✓ | TODAY-KEEP-04, TODAY-RULE-02, TODAY-RULE-03 | | |
| 4 | Nothing today | Active streak, nothing logged | `Xh left to keep it` pill; Start tile only + `No workout logged yet today.`; Elimination shows full amounts left; Standard `Nothing yet today` | TODAY-KEEP-02, TODAY-RULE-08, TODAY-COPY-03, TODAY-COPY-04 | | |
| 5 | Broken streak | Miss days | `0`, Broken pill, red flame with the ✕ badge and no line over it; tile opens the streak page (restore) | TODAY-KEEP-01 | | |
| 6 | Steps off | Deny step permission | `Steps are off` + Enable step tracking (opens the enable flow); step-off note | TODAY-KEEP-05, TODAY-COPY-04 | | |
| 7 | New user | Fresh account | Inactive streak over 4 columns; no Steps tile, no stats; Add activity + note; `Your day at a glance`; No challenges yet + Browse | TODAY-RULE-06, TODAY-RULE-07, TODAY-KEEP-10, TODAY-RULE-05 | | |
| 8 | Taps | Tap each: streak, steps, ✎, run tile, single tile, Start, share, challenge, chat, See all, Browse | Each opens what it opened before | TODAY-KEEP-01..10 | | |
| 9 | Paging | 15+ running/upcoming challenges; swipe the rail to the end | Spinner tile, next page; running before upcoming | TODAY-KEEP-08 | | |
| 10 | Multi | Multi Elimination with one open workout, then two | `15 sit-ups left`, then `2 workouts left` | TODAY-COPY-02 | | |
| 11 | Out | Get eliminated (or withdraw) in a running Elimination | `You're out`, no ✓; not counted in the summary | TODAY-RULE-02, TODAY-RULE-05 | | |
| 12 | Old backend | Backend without `today` | Tiles show `Day X` only, no status, no ✓, no summary; nothing breaks | TODAY-EDGE-01 | | |
| 13 | Font scale XL | Largest text size | Nothing clips; rails grow; names truncate | TODAY-UI-03 | | |
| 14 | Screen reader | VoiceOver / TalkBack over the tiles | One stop per tile with the full label | TODAY-UI-04, TODAY-COPY-06 | | |
| 15 | Standard ✓ | A Standard single, Multi and Full Body challenge: log nothing, then 1 rep (Multi: only steps) | `Nothing yet today`, no ✓ → `1 rep today` ✓ (Multi `{n} steps today` ✓); Elimination unchanged | TODAY-RULE-03, TODAY-COPY-03 | | |
| 16 | Card + line | Open Home in light and dark; swipe both rails | The section sits on one white card (border, shadow, radius 22); tiles have no shadow; rails scroll to the card's edge and are cut there; the line reads `2 challenges left today` (orange number), ✓ green `All challenges done today` when every tile has its ✓, `1 challenge starting soon` with only an upcoming one, nothing with no challenges | TODAY-UI-02, TODAY-RULE-05, TODAY-COPY-01 | | |
