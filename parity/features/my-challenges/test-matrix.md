# My Challenges lists: shared device test matrix

Run each case on BOTH iOS and Android, and record pass or fail. Several cases need an account in more than 10 challenges.

| # | Case | Steps | Expected | IDs | iOS | Android |
|---|------|-------|----------|-----|-----|---------|
| 1 | Header count | Open own profile | "Challenges" stat next to Followers shows the all-time number, unchanged | MYCH-RULE-01 | | |
| 2 | No counts on See all | Home → My Challenges → See all | Title "My Challenges" with no number; groups read UPCOMING / ACTIVE / COMPLETED | MYCH-UI-01, MYCH-COPY-01 | | |
| 3 | Scroll paging | See all with 25+ challenges; scroll down slowly | 10 at first; a spinner under the last card; 10 more each time; Upcoming → Active → Completed fill in order, nothing jumps | MYCH-RULE-02, MYCH-RULE-03, MYCH-STATE-02 | | |
| 4 | Reaches the end | Keep scrolling | Every challenge in the window appears once; "Discover more challenges" shows only at the very end | MYCH-RULE-02, MYCH-STATE-02 | | |
| 5 | Exactly 10 non-expired | Account with exactly 10 upcoming + running | After the 10th card, Completed still loads (no stall) | MYCH-EDGE-01 | | |
| 6 | Offline next page | Turn off the network, scroll to the end | List stays; spinner goes; back online + scroll to the end loads the page | MYCH-EDGE-02 | | |
| 7 | Search loads the rest | Type a name of a challenge not loaded yet | Rest loads in the background; the match appears; "No results" only for a name that truly isn't there | MYCH-RULE-04, MYCH-COPY-02 | | |
| 8 | Refresh after leave | Open a challenge from See all, leave, go back | List reloads without it; no blank flash | MYCH-RULE-05 | | |
| 9 | Profile tab label | Open own and someone else's profile | Tab reads "Challenges" (no number) | MYCH-COPY-03 | | |
| 10 | Profile tab content | Challenges tab on a profile with 15+ upcoming/running | Upcoming then Active only, no Completed; loads 10 more as you scroll to the bottom | MYCH-RULE-06, MYCH-RULE-07 | | |
| 11 | Only finished | Profile whose challenges all ended | "Nothing active right now" + own / other line | MYCH-COPY-04 | | |
| 12 | Home rail paging | Home with 15+ running/upcoming; swipe the rail to its end | Running cards first, then upcoming; 10 more load at the end with a spinner | MYCH-RULE-08 | | |
| 13 | Posts setting (v3) | Settings → App | "Posts expire after · 90 days" for a new user and no "Challenges expire after"; choose Never, relaunch: still Never. Full cases: post-expiry test-matrix | POSTX-UI-01, POSTX-API-01 (post-expiry) | | |
| 14 | Completed window (v3) | See all, scroll to Completed | Completed lists challenges that ended within 90 days; no request carries `completedRange` until "Show older challenges" | MYCH-API-03 | | |
| 15 | Show older | Scroll to the end of Completed; tap "Show older challenges"; also search for an old one | Older completed challenges continue the group, paging as you scroll; search finds older ones | MYCH-UI-02 | | |
| 16 | Open an old challenge | Open a challenge that ended 100+ days ago (Show older, Trophy case, Winner card) | Detail opens with "Ended on {date}"; leaderboard and winners load | MYCH-API-04, MYCH-RULE-10 | | |
| 17 | Chat stays locked | Group chat of a challenge that ended 100+ days ago | Read-only ("This challenge has ended. The chat is read-only."); a 30-day-old one still takes messages | MYCH-API-04 | | |
