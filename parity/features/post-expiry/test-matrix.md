# "Posts expire after": shared device test matrix

Run each case on BOTH iOS and Android against stage, and record pass or fail.

| # | Case | Steps | Expected | IDs | iOS | Android |
|---|------|-------|----------|-----|-----|---------|
| 1 | Row and default | New user: Settings → App | "Posts expire after · 90 days" after Units; no "Challenges expire after" | POSTX-UI-01, POSTX-API-01 | | |
| 2 | Picker | Tap the row | Title "Posts expire after"; "90 days", "6 months", "Never", the current one ticked; the caption under them | POSTX-UI-02, POSTX-COPY-01 | | |
| 3 | Persists | Choose Never; relaunch; open Settings | Still "Never" | POSTX-API-01, POSTX-RULE-01 | | |
| 4 | Save fails | Airplane mode; choose 6 months | Shows "6 months", then back to the old value with the generic error | POSTX-RULE-01 | | |
| 5 | Older backend | A backend without the endpoint (404) | No Posts row | POSTX-EDGE-01 | | |
| 6 | Old post comes back | Account with a General post older than 90 days. On 90 days: missing on your profile and on another user's view of it. Switch to 6 months (post under 180 days) or Never | It appears on both; its link opens | POSTX-RULE-02, POSTX-RULE-03 | | |
| 7 | Hidden again | Switch back to 90 days | Gone again from both | POSTX-RULE-02, POSTX-RULE-03 | | |
| 8 | Own grid refreshes | Open own profile → Settings → change the value → close Settings | The Posts grid has already re-read (older posts appear or go) | POSTX-RULE-02 | | |
| 9 | Author only | User B chooses Never | User A's 100-day-old post stays hidden for B | POSTX-RULE-04 | | |
| 10 | Activity cards | A chooses Never | A's Activity card older than 90 days stays gone | POSTX-COPY-01 (server rule) | | |
| 11 | Own grid note follows the setting | Own profile → Posts → bottom of the grid. Then Settings → 6 months → back to the profile. Then Never | "Posts expire after 90 days" → "Posts expire after 6 months" without reopening the profile → no note | POSTX-UI-03 | | |
| 12 | No note on others | Open another user's profile → Posts → bottom of the grid | No "Posts expire after" note | POSTX-UI-03 | | |
| 13 | Composer line | New post → Post step, with the setting on 90 days / 6 months / Never | "Post expires after 90 days" / "Post expires after 6 months" / no line under "My Profile" | POSTX-UI-04 | | |
