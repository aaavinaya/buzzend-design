---
feature: elimination-rejoin
title: Rejoin an Elimination challenge after leaving
version: 2
last_updated: 2026-12-07
owners: [ios, android]
design_ref: no new screen — the existing Elimination detail bottom button, out card and dialogs
---

# Rejoin an Elimination challenge after leaving — SPEC (canonical contract)

A member who LEFT an Elimination challenge after it started (`WITHDRAWN`: left, removed by the creator, or eliminated
and then left) can now join it again while it runs. Since v2 (2026-12-07, the client: "make it look like a new challenge for a
user") a leaver sees the challenge exactly as someone who never joined it: the normal **Join Challenge** button, no
"Rejoin", no "No longer in this challenge", no out card — the only difference is that their Join still works after
joining has closed for new people (the server lets them back in). Backend contract: `java-itg-gochall`
`docs/ELIMINATION_CHALLENGE_APP_GUIDE.md` §3.4a "Rejoining after leaving" (2026-12-03); verified in
`MemberServiceImpl.joinPublicChallenge` → `rejoinElimination`, `EliminationService.rejoin`, `EliminationViewService`.

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| REJOIN-API-01 | Read `me.canRejoin` (Boolean, optional) from `GET /v1/challenge/{id}/elimination`; sent only when `me.status == WITHDRAWN` | yes |
| REJOIN-API-02 | Rejoin calls `POST /v1/challenge/{id}/members` with the challenge's real id and no code | yes |
| REJOIN-RULE-01 | MODIFIED v2 — Bottom button for a WITHDRAWN caller: `canRejoin == true` → the normal enabled **"Join Challenge"** (the same button a new viewer gets; it rejoins, REJOIN-API-02), even after joining closed for new people; otherwise the caller is treated as a new viewer ("Joining closed" / "Challenge ended"). Never "Rejoin" or "No longer in this challenge" | yes |
| REJOIN-RULE-02 | Rejoin skips the app's own join gates (joining-closed, invite code, approval, known-full) | yes |
| REJOIN-RULE-03 | 409 "You're out of this challenge." now means ELIMINATED only: a refused join with no known status shows the eliminated wording | yes |
| REJOIN-RULE-04 | ELIMINATED (never left) is unchanged: "You're eliminated · great effort!", no Rejoin | yes |
| REJOIN-STATE-01 | MODIFIED v2 — Rejoin success: the normal join dialog "You're in!" + "Reach today's target to stay in."; refresh the challenge, its summary and board/members; post the membership signal (My Challenges, Home, Discover, Search refresh) | yes |
| REJOIN-EDGE-01 | 409 "Today's results are still coming. Try again in a few minutes." → the server's message as is; the Join button stays | yes |
| REJOIN-EDGE-02 | 409 "This private challenge is full (N members)." → the server's message as is; the Join button stays (no switch to "Challenge full") | yes |
| REJOIN-EDGE-03 | 400 "This challenge has ended." (it ended since the screen loaded) → the server's message as is, then refresh (the disabled pill) | yes |
| REJOIN-COPY-01 | REMOVED v2 — no out card for a WITHDRAWN caller (it was "You're no longer in this challenge · Since day N" + "You can rejoin while it runs."): the detail shows what a new viewer sees (no Today card) | — |
| REJOIN-COPY-02 | MODIFIED v2 — Leave confirmation once started: "You'll leave this challenge. You can join again while it runs." (not started: unchanged) | yes |
| REJOIN-COPY-03 | MODIFIED v2 — After leaving a started Elimination challenge: "You left “X”. You can join again while it runs." | yes |
| REJOIN-UI-01 | An invite link landing on a challenge the caller left: no "No longer in / can't join again" notice and no automatic join; the screen shows the Join Challenge button | yes |
| REJOIN-UI-02 | MODIFIED v2 — Discover / Trending card of a challenge the caller left: the new viewer's card (no "No longer in this challenge" line; its joined / join-closes line); the Join button — never "Joining closed" — while `canRejoin`; a Join succeeds and is treated like any join | yes |
| REJOIN-UI-03 | ADDED v2 — Every list row's Elimination status line (Search, Profile, My Challenges) shows a WITHDRAWN caller the new viewer's line ("38 joined · join closes in 5h" / "Day 3/7 · 9 still in"), never "No longer in this challenge · since day N" | yes |
| REJOIN-STATE-02 | ADDED v2 — Leaving a running Elimination challenge never shows "Joining closed" (or any other button) in between: from the moment Leave is confirmed the caller is taken as WITHDRAWN with `canRejoin` until the summary reloads, so the button goes straight to Join Challenge | yes |
| REJOIN-RULE-05 | Lists are unchanged: a WITHDRAWN member stays out of boards, rosters, member lists and My Challenges; after a rejoin they are ACTIVE and listed again (after the refresh) | yes |

## Details

### REJOIN-API-01
`me.canRejoin`: `true` while the challenge runs (`now < endDate`), `false` once it has ended, absent for every other
status. Absent or `false` → treat as no rejoin. Additive field; older servers never send it (→ today's disabled pill).

### REJOIN-API-02
`POST /v1/challenge/{realId}/members` (no `code`). The server checks for a rejoin first, before access level, approval
and joining-closed: it works for private and approval-on challenges and after joining closed for new people.
`POST …/join-requests` would also work (answers `APPROVED`), but the apps use the members call on every challenge so
there is one path.

### REJOIN-RULE-01 / REJOIN-COPY-*
| Case (v2) | Bottom button | Today card / out card | Note under the button |
|---|---|---|---|
| WITHDRAWN, `canRejoin == true` | enabled **"Join Challenge"** (rejoins) | none (a new viewer's) | the viewer's "Join today and reach N … to stay in." (single workout) |
| WITHDRAWN, `canRejoin` false/absent | the new viewer's: "🔒 Joining closed" / "Challenge ended" | none | none |
| ELIMINATED | unchanged: "You're eliminated · great effort!" | unchanged | none |

Copy (exact): button **"Join Challenge"** (the normal join button's words; "Rejoin" is gone); success dialog title
**"You're in!"** with **"Reach today's target to stay in."** (`EliminationCopy.joinedMessage`, not started = false);
leave confirmation (started) **"You'll leave this challenge. You can join again while it runs."**; after leaving
(started Elimination) **"You left “X”. You can join again while it runs."** (X = the title, else "the challenge").
Gone: "Rejoin", "You're back in.", "You can rejoin while it runs.", and every "No longer in this challenge" line or
button for the caller themselves.

### REJOIN-EDGE-*
Server messages shown verbatim (stable prefixes): "Today's results are still coming", "This private challenge is full",
"This challenge has ended". A failed Rejoin never changes the button to another state by itself; only the refreshed
summary does.

## Out of scope / deferred
- Any change to boards, rosters, member lists or My Challenges filtering (server-side, REJOIN-RULE-05).
- The creator's Reinstate (unchanged; a WITHDRAWN member gets 400 there and rejoins themselves).

## Changelog
- v1 (2026-12-03): initial — rejoin after leaving (backend 2026-12-03).
- v2 (2026-12-07): a leaver sees a fresh challenge (client report: "Left elimination challenge is shown in discover
  section with a msg 'no longer in this challenge'. Remove that msg and make it look like a new challenge for a user,
  don't keep rejoin button too. After leaving the challenge, do not show joining closed for a millisecond too.").
  MODIFIED RULE-01, STATE-01, EDGE-01/02, COPY-02/03, UI-01, UI-02; REMOVED COPY-01; ADDED UI-03, STATE-02.
