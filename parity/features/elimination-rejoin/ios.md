---
feature: elimination-rejoin
platform: ios
spec_version: 1
last_updated: 2026-12-03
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
| REJOIN-RULE-01 | MATCH | `ChallengeDetailViewModel.withdrawnCTA` (member and non-member branches of `eliminationCTA`): `.rejoin` / `.disabled(EliminationCopy.noLongerInCTA)`; `ChallengeDetailView.ctaRow` `.rejoin` → enabled `primaryButton("Rejoin")`. Tests `leaverGetsRejoin…`, `leaverWithoutTheFlag…`, `endedChallengeNeverOffersRejoin` |
| REJOIN-RULE-02 | MATCH | The WITHDRAWN check runs before the joining-closed / full / approval rules (`eliminationCTA` decides first); `rejoin()` skips `isFull` / approval / code. Test `rejoinBeatsJoiningClosed` |
| REJOIN-RULE-03 | MATCH | `eliminationCTA(refusedOut:)` → `.disabled(EliminationCopy.outCTA)`; `EliminationServerMessage.isOutOfChallenge` doc updated. Tests `outRefusalWithNoKnownStatusShowsTheEliminatedPill`, `ChallengeDetailBugsTests.noRejoinRefusalIsMatchedAndShowsTheOutPill` |
| REJOIN-RULE-04 | MATCH | ELIMINATED branches unchanged (`.waiting/.disabled(EliminationCopy.outCTA)`, MULTI / FULL_BODY wording via `eliminationCTA(_:mode:)`). Test `eliminatedIsUnchanged` |
| REJOIN-STATE-01 | MATCH | `rejoin()` success: `announceMembershipChange()` (drops the cached summary, posts `ChallengeMembershipSignal`) → `showJoinedLocally()` → `refresh()` → `elimination?.reloadAfterOwnChange()` → dialog "You're back in." + `EliminationCopy.joinedMessage(notStarted: false)`; analytics `challengeJoined(source: .detail)` |
| REJOIN-EDGE-01 | MATCH | 409 ITG0006 → `ChallengeJoinError.joiningClosed(server text)` (prefix "Today's results are still coming" in `EliminationServerMessage.prefixes`); `rejoin()` shows `errorText` and never latches a state. Test `rejoinRefusalsShowTheServersWords` |
| REJOIN-EDGE-02 | MATCH | `ChallengeJoinError.full(m)` message shown; `rejoin()` does not call `noteJoinRefusedFull`, so the button stays Rejoin |
| REJOIN-EDGE-03 | MATCH | 400 ITG0003 "This challenge has ended." → `LiveChallengesRepository.joinError` now returns `.joiningClosed(server text)` (was "Already joined"); `rejoinEnded` → refresh + `reloadAfterOwnChange`. Test `aRejoinThatCameTooLateRefreshes` |
| REJOIN-COPY-01 | MATCH | `EliminationTodayCard.withdrawn(sinceDay:mode:canRejoin:)`; `EliminationHubViews.outCard(note:)` third line `EliminationCopy.canRejoinWhileRuns`. Test `EliminationWithdrawnTests.withdrawnCardInEveryMode` |
| REJOIN-COPY-02 | MATCH | `EliminationCopy.leaveMessage(notStarted: false)` = "You'll leave this challenge. You can rejoin while it runs." |
| REJOIN-COPY-03 | MATCH | `EliminationCopy.leftMessage(title:startedElimination:)`; `leave()` passes `leavesStartedElimination`. Test `EliminationFollowUpTests.leaveCopyDependsOnTheStart` |
| REJOIN-UI-01 | MATCH | `inviteAlreadyInCopy(.withdrawn)` → nil (no notice); `maybeAutoJoin` (both the "joining now" and the normal load path get `summaryLoad`) waits for the summary and stops for WITHDRAWN without joining. Test `inviteLinkForAnEliminationChallengeYouLeftShowsNoNotice` |
| REJOIN-UI-02 | MATCH | `DiscoverViewModel.join(_:)` generic success path (membership signal, card removed, detail opens) — no change needed; refusals show the server's words via `DiscoverFormatting` |
| REJOIN-RULE-05 | MATCH | No server list filtering changed; the rejoin's refresh + `ChallengeMembershipSignal` re-read boards, rosters and My Challenges. `EliminationHubViewModel.noteLive`: a live page that lists someone again takes them out of `withdrawnUserIds` (it used to only grow), so past-day boards show a rejoined member. Test `EliminationRejoinBoardTests.aRejoinedMemberIsNoLongerHiddenFromPastDays` |

## Verification
- `xcodebuild … build-for-testing` (Buzzend Dev, Debug-Dev, generic iOS Simulator): TEST BUILD SUCCEEDED.
- `swiftlint lint --baseline` on the changed files: no new violations (only the existing file-length warnings).
- Not run on a device yet; test-matrix rows 1–12 are for the developer's phone on staging.
