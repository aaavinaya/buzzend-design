---
feature: my-challenges
title: My Challenges lists (See all, Profile Challenges tab, Home rail): counts and paging
version: 3
last_updated: 2026-11-30
owners: [ios, android]
design_ref: docs/screens/home/my-challenges.html, docs/js/screens/my-challenges.js, docs/js/screens/profile.js (challengesTab)
---

# My Challenges lists: SPEC (canonical contract)

The signed-in user's challenges appear on three surfaces:
- the Home "My Challenges" rail;
- its "See all" page ("My Challenges");
- the Profile "Challenges" tab, on your own profile and on others'.

v1 is step 1 of a two-step parity pass. It covers:
- **Counts:** the header stat is the only number left.
- **Loading:** every list loads as you scroll, with no cap.
- **Search:** the See all search box on both apps.
- **Profile tab:** shows Upcoming and Active only.

The card text, look and other differences are step 2 (see "Out of scope"). Decisions: `decisions.md`.

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| MYCH-RULE-01 | The only challenge count in the app is the profile header's "Challenges" stat (unchanged) | yes |
| MYCH-UI-01 | See all top bar: "My Challenges" with no number next to it | yes |
| MYCH-COPY-01 | See all group labels "UPCOMING", "ACTIVE", "COMPLETED": no count | yes |
| MYCH-API-01 | See all reads `POST /v1/challenge/filter-by` (PRIVATE; NON_EXPIRED then COMPLETED), 10 per page | yes |
| MYCH-RULE-02 | See all loads as you scroll: NON_EXPIRED pages until a short page, then COMPLETED pages until a short page; no cap | yes |
| MYCH-RULE-03 | See all groups: Upcoming = NON_EXPIRED with status FUTURE, Active = other NON_EXPIRED, Completed = COMPLETED as the server sends it (MODIFIED v2: no client 60-day filter); server order, no client re-sort | yes |
| MYCH-EDGE-01 | A load that adds no visible row goes straight on to the next page or source (safety stop 50 pages) | yes |
| MYCH-STATE-01 | See all first load: skeleton, then the list, the empty state, or the error state | yes |
| MYCH-STATE-02 | Loading the next page: small spinner under the last row; "Discover more challenges" only after both sources ended | yes |
| MYCH-EDGE-02 | A failed next-page load keeps the list; reaching the end again retries the same page | yes |
| MYCH-RULE-04 | See all search on both apps: filters loaded rows by title; while a query is typed the remaining pages load; "No results" only after everything loaded | yes |
| MYCH-COPY-02 | Search placeholder and no-results copy (below) | yes |
| MYCH-RULE-05 | See all refresh (membership change, or pull where the app has it): reload from page 0, list stays until page 0 arrives; a failure keeps the list | yes |
| MYCH-COPY-03 | Profile tab label is always "Challenges"; the count and the requests that computed it are removed | yes |
| MYCH-RULE-06 | Profile tab shows NON_EXPIRED only (Upcoming, Active), own and others'; no Completed group | yes |
| MYCH-RULE-07 | Profile tab loads as you scroll: 10 per page, next page when the last row comes on screen, spinner meanwhile | yes |
| MYCH-COPY-04 | Profile tab when everything has ended: "Nothing active right now" + own / other line (below) | yes |
| MYCH-RULE-08 | Home rail: running first, then upcoming, newest start first in each; two paged lists (ACTIVE, then FUTURE); next page when swiped to the last card; no client re-sort | yes |
| MYCH-API-02 | `UserResponse.activeChallenges` is not read by either app; backend removes it | yes |
| MYCH-RULE-09 | ~~Settings → App → "Challenges expire after"~~ (REMOVED v3: withdrawn by the backend; replaced by post-expiry "Posts expire after") | — |
| MYCH-API-03 | See all reads COMPLETED with no `completedRange` (90 days), then "ALL" after the tap (ADDED v2, MODIFIED v3) | yes |
| MYCH-UI-02 | "Show older challenges" row at the end of See all's Completed group (ADDED v2, MODIFIED v3: no setting condition) | yes |
| MYCH-API-04 | The challenge detail opens with `?includeExpired=true`; the chat lock keeps the plain call (ADDED v2) | yes |
| MYCH-RULE-10 | "Ended on {date}" past 90 days (was 60) (ADDED v2) | yes |

## Details

### MYCH-RULE-01
`GET /v1/users/{id}` → `challenges`: every challenge the user created or joined, all time, any status (backend
`ChallengeRepository.countParticipatedChallengesByUserIds`). It is shown next to Following / Followers and is NOT
expected to equal what See all lists. See all only covers completed challenges from the last 60 days, because
`GET /challenge/{id}` refuses older ones (decision D1).

### MYCH-API-01
`POST /v1/challenge/filter-by?pageNumber=N` with body
`{accessLevel:"PRIVATE", filterChallengeStatus:"NON_EXPIRED"|"COMPLETED", firebaseId:null}` (other fields null).
Page size 10 (backend `entity-page-size`). Order `startDate DESC, id DESC`.

### MYCH-RULE-02 / MYCH-EDGE-01
- Load NON_EXPIRED page 0 first.
- Each time the last loaded row comes on screen, load the next page.
- A page with fewer than 10 rows ends that source, and the next load starts COMPLETED at page 0.
- A load whose new rows add nothing visible keeps going in the same load: the next page, or the next source when
  this one just ended. "Nothing visible" means an empty page, rows already shown, or rows the 60-day rule hides. So
  paging never stalls, and the empty state never shows while more pages exist.
- Stop after 50 such pages in one load.
- Rows are deduped by id across pages.

### MYCH-RULE-03
Because the server sorts newest start first, every upcoming row comes before every running row within NON_EXPIRED.
So the groups fill top to bottom as pages arrive and nothing jumps. The 60-day guard is the existing
`MyChallengesSections.isCompletedVisible`.

### MYCH-RULE-04 / MYCH-COPY-02
- **Placeholder:** "Search for challenge name".
- **Shown:** once the list has loaded with at least one row.
- **Match:** case-insensitive "contains" on the title, over the rows loaded so far.
- **Typing:** while the trimmed query is non-empty, the remaining pages of both sources load one after another in
  the background. The spinner shows under the results until everything is loaded.
- **No results:** shown only after everything has loaded. Title "No results"; body "No challenges match “{query}”."
- **Clearing:** keeps the rows that are already loaded.
- **Discover card:** "Discover more challenges" is hidden while searching (unchanged).

### MYCH-RULE-06
`POST /v1/challenge/filter-by` with PRIVATE + NON_EXPIRED (+ `firebaseId` = their uid on someone else's profile).
- Upcoming = not started yet; Active = the rest. Each app keeps its current per-row rule; aligning them is step 2.
- COMPLETED page 0 is read only to tell "never joined" from "only finished", when NON_EXPIRED is empty.

### MYCH-COPY-04
Title "Nothing active right now". Own profile: "Your finished challenges are under “See all”." Someone else's:
"This user has no active or upcoming challenges."

### MYCH-RULE-08
`POST /v1/challenge/filter-by` PRIVATE:
- first `filterChallengeStatus = ACTIVE` (`startDate < now < endDate`) pages until a short page;
- then `FUTURE` (`startDate > now`) pages until a short page.

Each is in server order (newest start first). The next page loads when the rail is swiped to its last card. A small
spinner sits at the rail's end while loading. MYCH-EDGE-01 applies.

### MYCH-API-02
Backend prompt: ios-buzzend `docs/PROFILE_ACTIVE_CHALLENGES_COUNT_REMOVAL_BACKEND_PROMPT.md`.

### MYCH-RULE-09 (REMOVED v3)
The "Challenges expire after" setting (v2) was withdrawn on the server on 2026-11-30, before it reached production.
Challenges now always expire 90 days after they end, for everyone.
- `GET` / `PATCH /v1/settings/challenge-expiry` answer 404. The apps no longer call them.
- The Settings row, its sheet, view model, repository, API service and event are deleted on both apps.
- Its place in Settings → App now holds "Posts expire after" (parity spec post-expiry, POSTX-UI-01).

### MYCH-API-03 / MYCH-UI-02 (v2, MODIFIED v3)
See all's chain is:
1. NON_EXPIRED;
2. COMPLETED with **no `completedRange`**: completed challenges that ended within 90 days;
3. only after the user taps **"Show older challenges"**: COMPLETED with `"completedRange": "ALL"`.

The apps never send `"SETTING"` (v3). The server still accepts it as "absent", for staging builds.
- **ALL pages from page 0.** Rows already shown are deduped by id, and MYCH-EDGE-01 skips pages that add nothing new.
  Older rows continue the same COMPLETED group.
- **The row shows** when the COMPLETED source has ended, the ALL source hasn't started, and no search is typed (v3:
  the "setting is not NEVER" condition is gone). It sits after the last completed card and before "Discover more
  challenges".
- **Hidden** while searching, or once older rows start loading. A spinner shows while the next page loads, as for
  any page.
- **Search** reads every source, ALL included (MYCH-RULE-04), whether or not the row was tapped.
- **Empty state:** only once ALL is also empty. Until then a list with nothing in the 90 days shows just "Show older
  challenges" and "Discover more challenges".
- **The profile tab's "only finished" peek** (MYCH-COPY-04) reads COMPLETED page 0 with `"completedRange": "ALL"`.
  That way someone whose challenges all ended long ago gets "Nothing active right now", not "No challenges yet".
- **Other statuses** (NON_EXPIRED, ACTIVE, FUTURE) never send `completedRange`.
- **App enum:** `CompletedRange` has only `ALL` (v3: `SETTING` removed).

### MYCH-API-04 (v2)
`GET /v1/challenge/{id}?includeExpired=true` from the challenge detail screen, from every entry:
- See all;
- the Trophy case;
- Winner cards;
- links and notifications.

A challenge of any age opens, with status EXPIRED past 90 days. A deleted one is still 404.

**Unchanged:** the group chat's challenge check keeps the PLAIN call. Its 404 past 90 days is what makes the chat
read-only; `includeExpired` there would reopen every expired chat.

### MYCH-RULE-10 (v2)
`isLongExpired` (the "Ended on {date}" stat instead of "Ended {n} ago") uses 90 days (iOS
`challengeExpirationGraceDays`, Android `EXPIRATION_GRACE_DAYS`), or `status == EXPIRED`.

## Out of scope / deferred (step 2: the full parity pass on these three screens)
- **Shared:** day numbering (iOS: 24h periods; Android: calendar days).
- **See all:**
  - card text ("Day 4 of 30 · 12 members" vs "12 members · Full · Daily"), plus the iOS bug "1 members";
  - card look: Full badge, sizes, padding, shadow, opacity, chat-button rule;
  - top bar look, the "Discover more" card look, empty / error / skeleton look and copy;
  - Android pull-to-refresh on the loaded list, and reconnect behaviour.
- **Profile tab:**
  - "See all" header visibility and look;
  - card text and look; Upcoming vs Active rule;
  - loading / error states;
  - refresh after join / leave, and Android's pull-to-refresh skeleton.
- **Home rail:**
  - "See all" link rule (Android also requires the full Home layout);
  - card text ("Day 1" on upcoming on iOS);
  - fetch-failure state (iOS shows "No challenges yet");
  - empty-state / header / placeholder look; rewind on refresh; reconnect.

## Changelog
- v3 (2026-11-30): the "Challenges expire after" setting is withdrawn (MYCH-RULE-09 removed). See all's COMPLETED goes
  out with no `completedRange`; "Show older challenges" and search no longer depend on a setting (MYCH-API-03 /
  MYCH-UI-02). Its Settings place goes to "Posts expire after" (parity spec post-expiry). Source:
  `Buzzend Design/post-expiry-setting-app-prompt.md`.
- v2 (2026-11-26): backend challenge expiry 90 days. Adds the "Challenges expire after" setting, See all's
  SETTING then "Show older challenges" (ALL), includeExpired detail and the 90-day "Ended on"; removes the client
  60-day filter. Source: ios/android `docs/CHALLENGE_EXPIRY_90_DAYS_APP_PROMPT.md`.
- v1 (2026-11-25): initial spec: counts removed (header stays), paging on all three lists, search on both, profile
  tab without Completed, rail order running → upcoming.
