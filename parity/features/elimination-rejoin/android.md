---
feature: elimination-rejoin
platform: android
spec_version: 2
last_updated: 2026-12-07
---

# Rejoin an Elimination challenge after leaving — Android conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| REJOIN-API-01 | MATCH | `EliminationDtos.kt` `EliminationMyStandingDto.canRejoin: Boolean?` → `EliminationMyStanding.canRejoin`; `showsRejoin` = WITHDRAWN && `canRejoin == true` (absent / false → no rejoin). Test `EliminationRejoinTest` "me canRejoin is read when sent…" |
| REJOIN-API-02 | MATCH | `ChallengeDetailViewModel.rejoin()` → `repository.join(challenge.id)` (POST `/v1/challenge/{id}/members`, no code) whatever the access / approval setting. Test `ChallengeDetailLeaveRejoinTest` (verifies `join("c1", null)`) |
| REJOIN-RULE-01 | MATCH | `EliminationEntities.kt` `EliminationCta.of`: WITHDRAWN + `canRejoin` → `Rejoin` (member or not, after joining closed too); otherwise a WITHDRAWN caller takes the viewer's branch (`viewer = !isMember \|\| left`: Join / Request to Join, "Joining closed", "Challenge ended"); the `NO_LONGER_IN` out pill is gone. `ChallengeDetailScreen.CtaRow` `DetailCta.ELIMINATION_REJOIN` → `PrimaryCta(EliminationCopy.JOIN)` ("Join Challenge"). Tests `EliminationRejoinTest` (button cases), `EliminationTests` `EliminationCtaTest` / `EliminationWithdrawnTest`, `ChallengeDetailBugsTest` "a leaver with no canRejoin (older server) gets a new viewer's button" |
| REJOIN-RULE-02 | MATCH | `EliminationCta.of` decides `Rejoin` before every join gate; `detailCtaOf` maps it ahead of `showsFullCta`; `rejoin()` skips full / approval / code. Test `EliminationRejoinTest` "a leaver the server lets back gets Join Challenge, after joining closed and past every join gate" |
| REJOIN-RULE-03 | MATCH | `EliminationCta.of`: `refusedOut` with no WITHDRAWN status → `Disabled(YOU_ARE_OUT_CTA, out = ELIMINATED)`; a known WITHDRAWN status goes on with the viewer's rules (v2). Tests `EliminationRejoinTest` "a 409 out with a known WITHDRAWN status…", `ChallengeDetailBugsTest` "out-of-challenge 409…" |
| REJOIN-RULE-04 | MATCH | ELIMINATED branches unchanged (`outPill(withChat = true)` for a member; MULTI / FULL_BODY wording in `CtaRow` via `Out.ELIMINATED`). Test `EliminationRejoinTest` "eliminated is unchanged" |
| REJOIN-STATE-01 | MATCH | `rejoin()` success: `loadBoardAndProgress`, `announceMembership(ChallengeJoined)` (store invalidate + `AppRefreshSignal`), `hub.reloadAfterOwnChange()`, then `ShowSuccess(JOINED_TITLE = "You're in!", EliminationCopy.joinedMessage(notStarted = false))` ("You're back in." / `EliminationRejoin.BACK_IN_TITLE` removed). Test `ChallengeDetailLeaveRejoinTest` "a leaver's Join Challenge rejoins…" |
| REJOIN-EDGE-01 | MATCH | Unchanged: `EliminationRejoin.failure` → the server's sentence, `ShowError`, no latch; the button stays Join Challenge |
| REJOIN-EDGE-02 | MATCH | Unchanged: `rejoin()` never calls `noteJoinRefusedFull`; `detailCtaOf` keeps `ELIMINATION_REJOIN` ahead of "Challenge full" |
| REJOIN-EDGE-03 | MATCH | Unchanged: `EliminationRejoin.isEnded` → `refresh = true`; the re-read turns the Join into "Challenge ended" |
| REJOIN-COPY-01 | NA | REMOVED in v2 and removed here: `EliminationTodayCard.make` / `ModeTodayCard.make` return null for WITHDRAWN (single, MULTI, FULL_BODY); `Out.left` / `canRejoin` / `rejoinLine`, `OutCard(rejoinLine)`, `EliminationCopy.NO_LONGER_IN*` / `sinceDay` / `noLongerIn` and `EliminationRejoin.CTA` / `BACK_IN_TITLE` / `CAN_REJOIN_WHILE_RUNS` deleted. Tests `EliminationRejoinTest` "a leaver has no Today card in any mode", `EliminationTodayCardTest`, `TodayHowItsDoneMergeTest` |
| REJOIN-COPY-02 | MATCH | `EliminationCopy.leaveMessage(notStarted = false)` = "You'll leave this challenge. You can join again while it runs." (`EliminationRejoin.JOIN_AGAIN_WHILE_RUNS`). Tests `EliminationRejoinTest` "the copy…", `ChallengeDetailBugsTest`, `EliminationCreateV3Test` |
| REJOIN-COPY-03 | MATCH | `EliminationCopy.leftMessage(title, startedElimination = true)` = "You left “X”. You can join again while it runs." (notice after a public leave, `Left(message)` after a private one) |
| REJOIN-UI-01 | MATCH | Unchanged: `EliminationInviteArrival.LEFT` → no notice, no join; the screen shows Join Challenge (`eliminationCtaOf` lets `Rejoin` through while the invite decides). Test `EliminationInviteArrivalTest` |
| REJOIN-UI-02 | MATCH | `EliminationCardInfo.from`: `isMember` is false for a WITHDRAWN `me`, so the Trending / Discover card reads the new viewer's line; `offersJoin()` (`myCanRejoin \|\| isJoinOpen`) keeps the Join in `DiscoverScreen`; the join is the generic Discover join. Test `EliminationRejoinTest` "a leaver's card is a new viewer's…" |
| REJOIN-UI-03 | MATCH | Same `EliminationCardInfo.from` rule feeds `EliminationCardStatusLine.metaLine` in Search, Profile, My Challenges and Discover: "38 joined · join closes in 5h" / "Day 3/7 · 9 still in"; `myOutLine` is ELIMINATED-only, `statusChip()` null for a leaver. Tests `EliminationRejoinTest`, `EliminationWithdrawnTest` "list cards show the caller who left the new viewer's line" |
| REJOIN-STATE-02 | MATCH | Pure rule `EliminationSummary.leftByCaller()` (RUNNING → WITHDRAWN + `canRejoin`, NOT_STARTED → no `me`, else unchanged); `EliminationHub.noteLeft()` applies it (and drops any read in flight); `ChallengeDetailViewModel.leave()` calls it with the optimistic role drop, before the DELETE; a failed leave calls `hub.reloadAfterOwnChange()` to restore. `EliminationCta.note` also covers `Rejoin` ("Join today and reach N … to stay in.", after joining closed too). Tests `EliminationRejoinTest` "leaving goes straight to Join Challenge…", `ChallengeDetailLeaveRejoinTest` "confirming Leave goes straight to Join Challenge, and a failed leave puts the standing back" |
| REJOIN-RULE-05 | MATCH | Unchanged: no list filtering changed; `EliminationHub.loadMore` replaces a re-listed row in place, and the rejoin's refresh + membership signal re-read boards, rosters and My Challenges |

## Notes
- `EliminationCta.Out` keeps one value (`ELIMINATED`) so `CtaRow` still tells the eliminated pill apart for MULTI / FULL_BODY wording.
- `EliminationHub.noteLeft()` also bumps the hub's read generation, so a summary read already in flight can't land the pre-leave ACTIVE standing again (iOS only replaces the summary).
- Verified 2026-12-07: `testDevDebugUnitTest` targeted (`EliminationRejoinTest`, `EliminationTodayCardTest`, `EliminationWithdrawnTest`, `EliminationCtaTest`, `EliminationCardInfoTest`, `EliminationCreateV3Test`, `ChallengeDetailBugsTest`, `TodayHowItsDoneMergeTest`, `EliminationInviteArrivalTest`, `ChallengeDetailLeaveRejoinTest`, `ChallengeDetailViewModelTest`). Not yet run on a device; test-matrix rows 1–13 are for staging.

## Verification
- v2 (2026-12-07): `:app:testDevDebugUnitTest` on the affected classes only — every `feature.challenges.elimination.Elimination*`
  class (15 classes, 104 tests, incl. `EliminationRejoinTest` 11, `EliminationCtaTest`, `EliminationWithdrawnTest`,
  `EliminationTodayCardTest`, `EliminationCardInfoTest`), `ChallengeDetailBugsTest` (16), `ChallengeDetailViewModelTest`
  (84), `EliminationInviteArrivalTest` (3), `TodayHowItsDoneMergeTest` (7), `ChallengeDetailLeaveRejoinTest` (2): all pass.
  `installDevDebug` + launch on the Buzzend_Phone emulator: OK.
- Not run through the flows on a device yet; test-matrix rows 1–13 are for the developer's phone on staging.
