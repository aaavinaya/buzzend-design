---
feature: elimination-rejoin
platform: ios
spec_version: 2
last_updated: 2026-12-07
---

# Rejoin an Elimination challenge after leaving — iOS conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| REJOIN-API-01 | MATCH | `EliminationDTOs.swift` `MyStandingDTO.canRejoin: Bool?` → `EliminationMyStanding.canRejoin` (`?? false`); `showsRejoin` = WITHDRAWN && canRejoin. Test `EliminationRejoinTests.canRejoinDecodesAndDefaultsToFalse` |
| REJOIN-API-02 | MATCH | `ChallengeDetailViewModel.rejoin()` → `repository.joinChallenge(challengeId: challengeId, code: nil)` (POST `/v1/challenge/{id}/members`), whatever the access / approval setting |
| REJOIN-RULE-01 | MATCH | v2: `ChallengeDetailViewModel.eliminationCTA`: WITHDRAWN + `showsRejoin` → `.rejoin` first (member or not); otherwise the viewer rules (Join / `.joiningClosed`), `withdrawnCTA` and "No longer in" removed. `ChallengeDetailView.ctaRow` `.rejoin` → `primaryButton(viewModel.joinTitle)` ("Join Challenge"). Tests `EliminationRejoinTests.leaverGetsRejoin…`, `leaverWithoutTheFlagIsANewViewer`, `EliminationTests.leaverSeesANewViewersButtonInEveryMode`, `ChallengeDetailBugsTests.noRejoinForSomeoneOut` |
| REJOIN-RULE-02 | MATCH | The WITHDRAWN check runs before the joining-closed / full / approval rules (`eliminationCTA` decides first); `rejoin()` skips `isFull` / approval / code. Test `rejoinBeatsJoiningClosed` |
| REJOIN-RULE-03 | MATCH | `eliminationCTA(refusedOut:)` → `.disabled(EliminationCopy.outCTA)` unless the summary says WITHDRAWN (then the viewer rules). Tests `outRefusalWithNoKnownStatusShowsTheEliminatedPill`, `ChallengeDetailBugsTests.noRejoinRefusalIsMatchedAndShowsTheOutPill` |
| REJOIN-RULE-04 | MATCH | ELIMINATED branches unchanged (`.waiting/.disabled(EliminationCopy.outCTA)`, MULTI / FULL_BODY wording via `eliminationCTA(_:mode:)`). Test `eliminatedIsUnchanged` |
| REJOIN-STATE-01 | MATCH | v2: `rejoin()` success: `announceMembershipChange()` → `showJoinedLocally()` → `refresh()` → `elimination?.reloadAfterOwnChange()` → dialog "You're in!" + `EliminationCopy.joinedMessage(notStarted: false)`; analytics `challengeJoined(source: .detail)` |
| REJOIN-EDGE-01 | MATCH | 409 ITG0006 → `ChallengeJoinError.joiningClosed(server text)`; `rejoin()` shows `errorText` and never latches a state (the Join Challenge button stays). Test `rejoinRefusalsShowTheServersWords` |
| REJOIN-EDGE-02 | MATCH | `ChallengeJoinError.full(m)` message shown; `rejoin()` does not call `noteJoinRefusedFull`, so the Join Challenge button stays |
| REJOIN-EDGE-03 | MATCH | 400 ITG0003 "This challenge has ended." → `LiveChallengesRepository.joinError` now returns `.joiningClosed(server text)` (was "Already joined"); `rejoinEnded` → refresh + `reloadAfterOwnChange`. Test `aRejoinThatCameTooLateRefreshes` |
| REJOIN-COPY-01 | NA | REMOVED in v2: `EliminationTodayCard.make` returns nil for WITHDRAWN (the `.withdrawn` case, its out card and `outCard(note:)` are gone). Test `EliminationTests.aLeaverHasNoCard` |
| REJOIN-COPY-02 | MATCH | v2: `EliminationCopy.leaveMessage(notStarted: false)` = "You'll leave this challenge. You can join again while it runs." (`joinAgainWhileRuns`). Test `ChallengeDetailBugsTests` leave copy |
| REJOIN-COPY-03 | MATCH | v2: `EliminationCopy.leftMessage(title:startedElimination:)` → "You left “X”. You can join again while it runs."; `leave()` passes `leavesStartedElimination` |
| REJOIN-UI-01 | MATCH | `inviteAlreadyInCopy(.withdrawn)` → nil (no notice); `maybeAutoJoin` waits for the summary and stops for WITHDRAWN without joining; the screen shows Join Challenge. Test `inviteLinkForAnEliminationChallengeYouLeftShowsNoNotice` |
| REJOIN-UI-02 | MATCH | v2: `DiscoverTrendingRail` uses `EliminationCardInfo.offersJoin()` (`me.showsRejoin || isJoinOpen`) for Join vs "Joining closed"; the card never showed "No longer in" on iOS. Joins go through `DiscoverViewModel.join(_:)` unchanged. Test `EliminationRejoinTests.trendingCardKeepsJoinForALeaver` |
| REJOIN-RULE-05 | MATCH | No server list filtering changed; the rejoin's refresh + `ChallengeMembershipSignal` re-read boards, rosters and My Challenges. `EliminationHubViewModel.noteLive`: a live page that lists someone again takes them out of `withdrawnUserIds` (it used to only grow), so past-day boards show a rejoined member. Test `EliminationRejoinBoardTests.aRejoinedMemberIsNoLongerHiddenFromPastDays` |
| REJOIN-UI-03 | MATCH | v2: `EliminationCardInfo.metaLine` treats WITHDRAWN as not in it ("Day 3/7 · 9 still in" / the joining line); `noLongerInLine` removed. Used by `EliminationCardStatusLine` (My Challenges, Search, Profile). Test `EliminationTests.listMetaLineShowsALeaverTheViewersLine` |
| REJOIN-STATE-02 | MATCH | v2: `EliminationSummary.leftByCaller()` (running → WITHDRAWN + canRejoin; not started → no standing); `leave()` calls `elimination?.noteLeft()` before the call, and on failure `reloadAfterOwnChange()`. Test `EliminationRejoinTests.leavingGoesStraightToJoinNeverJoiningClosed` |

## Verification
- v2 (2026-12-07): `xcodebuild … build-for-testing` (Buzzend Dev, Debug-Dev, generic iOS Simulator): app and test bundle
  built; `swiftlint lint --baseline` on the changed files: no new violations. Tests compile-checked only (team rule).
- Not run on a device yet; test-matrix rows 1–13 are for the developer's phone on staging.
