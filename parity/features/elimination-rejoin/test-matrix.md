# Rejoin after leaving — shared device test matrix (staging)

| # | Case | Steps | Expected | IDs | iOS | Android |
|---|------|-------|----------|-----|-----|---------|
| 1 | Leave after start | Join, wait until it starts, leave | Out card "You're no longer in this challenge · Since day N" + "You can rejoin while it runs."; enabled **Rejoin** | REJOIN-RULE-01, REJOIN-COPY-01 | | |
| 2 | Rejoin | Tap Rejoin | "You're back in."; ACTIVE, on the board, in My Challenges and chat; earlier total kept | REJOIN-API-02, REJOIN-STATE-01, REJOIN-RULE-05 | | |
| 3 | Last day | Repeat on the last day (joining closed) | A new account can't join; the leaver can rejoin; Trending shows it to the leaver only | REJOIN-RULE-02, REJOIN-UI-02 | | |
| 4 | Approval on | Leave an approval-on challenge, rejoin | Back in at once, no request | REJOIN-RULE-02, REJOIN-API-02 | | |
| 5 | Full private | Fill the private challenge after leaving, rejoin | "This private challenge is full (N members)."; Rejoin stays | REJOIN-EDGE-02 | | |
| 6 | Eliminated then left | Get eliminated, leave, rejoin | Back in | REJOIN-RULE-01 | | |
| 7 | Eliminated, never left | Open the detail | "You're eliminated · great effort!", no Rejoin | REJOIN-RULE-04 | | |
| 8 | After the end | Open as a leaver after the end | Disabled "No longer in this challenge" | REJOIN-RULE-01, REJOIN-API-01 | | |
| 9 | Results pending | Rejoin just after midnight | "Today's results are still coming. Try again in a few minutes."; Rejoin stays | REJOIN-EDGE-01 | | |
| 10 | Leave copy | Tap Leave on a started challenge; confirm | Confirmation and "Left challenge" no longer say "can't rejoin" | REJOIN-COPY-02, REJOIN-COPY-03 | | |
| 11 | Invite link | As a leaver, open the challenge's invite link | No "No longer in" notice, not rejoined automatically; Rejoin shown | REJOIN-UI-01 | | |
| 12 | Discover join | As a leaver, tap Join on the Trending card | Joined like any join; detail opens / card updates | REJOIN-UI-02 | | |
