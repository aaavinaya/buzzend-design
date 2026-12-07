# Rejoin after leaving — shared device test matrix (staging)

| # | Case | Steps | Expected | IDs | iOS | Android |
|---|------|-------|----------|-----|-----|---------|
| 1 | Leave after start | Join, wait until it starts, leave | No out card, no "No longer in"; the button goes straight to **Join Challenge** (never "Joining closed", not even briefly) | REJOIN-RULE-01, REJOIN-STATE-02 | | |
| 2 | Join again | Tap Join Challenge | "You're in!"; ACTIVE, on the board, in My Challenges and chat; earlier total kept | REJOIN-API-02, REJOIN-STATE-01, REJOIN-RULE-05 | | |
| 3 | Last day | Repeat on the last day (joining closed) | A new account sees "Joining closed"; the leaver sees Join Challenge and gets back in; Trending shows it to the leaver only, with Join | REJOIN-RULE-02, REJOIN-UI-02 | | |
| 4 | Approval on | Leave an approval-on challenge, rejoin | Back in at once, no request | REJOIN-RULE-02, REJOIN-API-02 | | |
| 5 | Full private | Fill the private challenge after leaving, join again | "This private challenge is full (N members)."; Join Challenge stays | REJOIN-EDGE-02 | | |
| 6 | Eliminated then left | Get eliminated, leave, join again | Back in | REJOIN-RULE-01 | | |
| 7 | Eliminated, never left | Open the detail | "You're eliminated · great effort!", no Rejoin | REJOIN-RULE-04 | | |
| 8 | After the end | Open as a leaver after the end | "Challenge ended", as for anyone | REJOIN-RULE-01, REJOIN-API-01 | | |
| 9 | Results pending | Join again just after midnight | "Today's results are still coming. Try again in a few minutes."; Join Challenge stays | REJOIN-EDGE-01 | | |
| 10 | Leave copy | Tap Leave on a started challenge; confirm | "… You can join again while it runs." in both dialogs | REJOIN-COPY-02, REJOIN-COPY-03 | | |
| 11 | Invite link | As a leaver, open the challenge's invite link | No "No longer in" notice, not joined automatically; Join Challenge shown | REJOIN-UI-01 | | |
| 12 | Discover | As a leaver, look at the Trending card, then tap Join | No "No longer in this challenge"; the normal card and Join; joined like any join | REJOIN-UI-02 | | |
| 13 | Search / Profile rows | As a leaver, find the challenge in Search | The viewer's line ("38 joined · join closes in 5h" / "Day 3/7 · 9 still in"), no "No longer in" | REJOIN-UI-03 | | |
