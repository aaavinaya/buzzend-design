---
feature: elimination-rejoin
title: Rejoin an Elimination challenge after leaving
version: 1
last_updated: 2026-12-03
owners: [ios, android]
design_ref: no new screen — the existing Elimination detail bottom button, out card and dialogs
---

# Rejoin an Elimination challenge after leaving — SPEC (canonical contract)

A member who LEFT an Elimination challenge after it started (`WITHDRAWN`: left, removed by the creator, or eliminated
and then left) can now join it again while it runs. The detail screen's bottom button becomes an enabled **Rejoin**
for them, and the copy that said "can't rejoin" changes. Backend contract: `java-itg-gochall`
`docs/ELIMINATION_CHALLENGE_APP_GUIDE.md` §3.4a "Rejoining after leaving" (2026-12-03); verified in
`MemberServiceImpl.joinPublicChallenge` → `rejoinElimination`, `EliminationService.rejoin`, `EliminationViewService`.

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| REJOIN-API-01 | Read `me.canRejoin` (Boolean, optional) from `GET /v1/challenge/{id}/elimination`; sent only when `me.status == WITHDRAWN` | yes |
| REJOIN-API-02 | Rejoin calls `POST /v1/challenge/{id}/members` with the challenge's real id and no code | yes |
| REJOIN-RULE-01 | Bottom button for a WITHDRAWN caller: `canRejoin == true` → enabled "Rejoin"; otherwise the disabled "No longer in this challenge" | yes |
| REJOIN-RULE-02 | Rejoin skips the app's own join gates (joining-closed, invite code, approval, known-full) | yes |
| REJOIN-RULE-03 | 409 "You're out of this challenge." now means ELIMINATED only: a refused join with no known status shows the eliminated wording | yes |
| REJOIN-RULE-04 | ELIMINATED (never left) is unchanged: "You're eliminated · great effort!", no Rejoin | yes |
| REJOIN-STATE-01 | Rejoin success: dialog "You're back in."; refresh the challenge, its summary and board/members; post the membership signal (My Challenges, Home, Discover, Search refresh) | yes |
| REJOIN-EDGE-01 | 409 "Today's results are still coming. Try again in a few minutes." → the server's message as is; Rejoin stays | yes |
| REJOIN-EDGE-02 | 409 "This private challenge is full (N members)." → the server's message as is; Rejoin stays (no switch to "Challenge full") | yes |
| REJOIN-EDGE-03 | 400 "This challenge has ended." (it ended since the screen loaded) → the server's message as is, then refresh (the disabled pill) | yes |
| REJOIN-COPY-01 | Out card for WITHDRAWN with `canRejoin == true` adds the line "You can rejoin while it runs." | yes |
| REJOIN-COPY-02 | Leave confirmation once started: "You'll leave this challenge. You can rejoin while it runs." (not started: unchanged) | yes |
| REJOIN-COPY-03 | After leaving a started Elimination challenge: "You left “X”. You can rejoin while it runs." | yes |
| REJOIN-UI-01 | An invite link landing on a challenge the caller left: no "No longer in / can't join again" notice and no automatic join; the screen shows Rejoin | yes |
| REJOIN-UI-02 | Discover / Trending: a Join on a challenge the caller left now succeeds and is treated like any join (joined state, refresh) | yes |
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
| Case | Bottom button | Out card |
|---|---|---|
| WITHDRAWN, `canRejoin == true` | enabled **"Rejoin"** | "You're no longer in this challenge" · "Since day N" · **"You can rejoin while it runs."** |
| WITHDRAWN, `canRejoin` false/absent | disabled "No longer in this challenge" | "You're no longer in this challenge" · "Since day N" |
| ELIMINATED | unchanged: "You're eliminated · great effort!" | unchanged |

Copy (exact): button **"Rejoin"**; success dialog title **"You're back in."** with the existing running-day line
**"Reach today's target to stay in."** (`EliminationCopy.joinedMessage`, not started = false) as its message; out-card line **"You can rejoin while it
runs."**; leave confirmation (started) **"You'll leave this challenge. You can rejoin while it runs."**; after leaving
(started Elimination) **"You left “X”. You can rejoin while it runs."** (X = the title, else "the challenge").

### REJOIN-EDGE-*
Server messages shown verbatim (stable prefixes): "Today's results are still coming", "This private challenge is full",
"This challenge has ended". A failed Rejoin never changes the button to another state by itself; only the refreshed
summary does.

## Out of scope / deferred
- Any change to boards, rosters, member lists or My Challenges filtering (server-side, REJOIN-RULE-05).
- The creator's Reinstate (unchanged; a WITHDRAWN member gets 400 there and rejoins themselves).

## Changelog
- v1 (2026-12-03): initial — rejoin after leaving (backend 2026-12-03).
