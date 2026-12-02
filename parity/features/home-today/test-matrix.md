# Home "Today" section: shared device test matrix

Run each case on BOTH iOS and Android, light and dark, and record pass or fail. Compare with
`today-section.html?only=D&state=<state>`. Status lines need a backend with `includeToday`; without it, case 12 applies.

| # | Case | Steps | Expected | IDs | iOS | Android |
|---|------|-------|----------|-----|-----|---------|
| 1 | Layout | Open Home | AI workout · Top activities · Today · Get started · Community; no old Streak / My Activities / My Challenges | TODAY-UI-01, TODAY-UI-02 | | |
| 2 | Progress | Active streak, some steps, a Full Body run + singles, Elimination (some left / one done), Standard, Multi, upcoming | Matches `state=progress`; header `My Activities`; Standard tiles with a count show the ✓ and the count; Elimination not met: the ring and today's count (v1.5) | TODAY-KEEP-01..09, TODAY-RULE-02..05, TODAY-COPY-01 | | |
| 3 | All done | Step goal met, every Elimination target met | Green check + bar; every Elimination tile ✓ `Done`; Standard shows the ✓ and its count | TODAY-KEEP-04, TODAY-RULE-02, TODAY-RULE-03 | | |
| 4 | Nothing today | Active streak, nothing logged | `Xh left to keep it` pill; Start tile only + `No workout logged yet today.`; every running challenge tile: the grey ring and `Pending` (v1.5) | TODAY-KEEP-02, TODAY-RULE-08, TODAY-COPY-03, TODAY-COPY-04 | | |
| 5 | Broken streak | Miss days | `0`, Broken pill, red flame with the ✕ badge and no line over it; tile opens the streak page (restore) | TODAY-KEEP-01 | | |
| 6 | Steps off | Deny step permission | `Steps are off` + Enable step tracking (opens the enable flow); step-off note | TODAY-KEEP-05, TODAY-COPY-04 | | |
| 7 | New user | Fresh account | Inactive streak over 4 columns; no Steps tile, no stats; Add activity + note; `Your day at a glance`; No challenges yet + Browse | TODAY-RULE-06, TODAY-RULE-07, TODAY-KEEP-10, TODAY-RULE-05 | | |
| 8 | Taps | Tap each: streak, steps, ✎, run tile, single tile, Start, share, challenge, chat, See all, Browse | Each opens what it opened before | TODAY-KEEP-01..10 | | |
| 9 | Paging | 15+ running/upcoming challenges; swipe the rail to the end | Spinner tile, next page; running before upcoming | TODAY-KEEP-08 | | |
| 10 | Multi | Multi Elimination: some reps; then only the steps pick walked | The ring and the combined reps (`55 reps`); then `{n} steps` (v1.5) | TODAY-COPY-02 | | |
| 11 | Out | Get eliminated (or withdraw) in a running Elimination | The red ✕ and `Out` (v1.5); not counted in the summary | TODAY-RULE-02, TODAY-RULE-05 | | |
| 12 | Old backend | Backend without `today` | Running tiles show `Day X` only, no badge, no word, no summary; nothing breaks | TODAY-EDGE-01 | | |
| 13 | Font scale XL | Largest text size | Nothing clips; rails grow; names truncate | TODAY-UI-03 | | |
| 14 | Screen reader | VoiceOver / TalkBack over the tiles | One stop per tile with the full label | TODAY-UI-04, TODAY-COPY-06 | | |
| 15 | Standard ✓ | A Standard single, Multi and Full Body challenge: log nothing, then 1 rep (Multi: only steps) | Ring `Pending` → ✓ `1 rep` (Multi: ✓ `{n} steps`); Elimination unchanged (v1.5 words) | TODAY-RULE-03, TODAY-COPY-03 | | |
| 16 | Card + See all | Open Home in light and dark; swipe both rails | The section sits on one white card (border, shadow, radius 22); tiles have no shadow; rails scroll to the card's edge and are cut there; over the challenges only `See all` at the right (no `… challenges left today` line, v1.6); nothing over the No challenges yet row | TODAY-UI-02, TODAY-RULE-05, TODAY-COPY-01 | | |
| 17 | Shorter grid | Open Home with an active streak and some steps; then a 3-digit streak | `1 day streak` on one row with the Active pill under it; the Steps tile is the same height, no empty band under its bar; a long streak's number shrinks, never wraps or hides under the flame | TODAY-KEEP-01, TODAY-KEEP-04 | | |
| 18 | Empty day row | Log nothing today (also: new user, step tracking off) | The Start tile with `No workout logged yet today.` (or the new-user / tracking-off note) to its right, in one row, nothing under it | TODAY-RULE-08, TODAY-COPY-04 | | |
| 19 | Upcoming clock | Be in 3 running challenges with nothing done and 1 upcoming | The upcoming tile shows the grey clock and when it starts, the 3 others the grey ring and `Pending`; no line over the rail (v1.6) | TODAY-RULE-10, TODAY-RULE-04 | | |
| 20 | Loading | Pull to refresh / cold start Home | The loading skeleton fits the screen: header, cards and the My Activities card start at the normal side gaps; its last challenge placeholder is cut at the card's edge | TODAY-UI-02 | | |
| 21 | Status beside the figure | Be in: an Elimination with some reps today, one met, one you're out of; a Standard with reps, a walking one with steps synced, one with nothing; an upcoming one | In each tile's figure row, top-right, the badge as far from the corner as the chat icon (D32): ring `22 reps` · ✓ `Done` · red ✕ `Out` · ✓ `50 reps` · ✓ `4,210 steps` · ring `Pending` · clock `Tomorrow`; no line under the names; all tiles one height | TODAY-RULE-02, TODAY-RULE-03, TODAY-RULE-04, TODAY-RULE-10, TODAY-COPY-02, TODAY-COPY-03 | | |
| 22 | Stats row | Open Home with some steps and a workout today; then with no workout (reps 0); light and dark | Under the streak and steps tiles, no box: `282` over ⚡ `reps` · `200` over 🔥 `kcal` · `3.8` over 📍 `km` · `55m` over 🕒 `active`, equal columns with thin lines between; with 0 reps three columns; TalkBack / VoiceOver read it as one | TODAY-KEEP-07, TODAY-RULE-07 | | |
