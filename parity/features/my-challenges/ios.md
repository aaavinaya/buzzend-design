---
feature: my-challenges
platform: ios
spec_version: 3
last_updated: 2026-11-30
---

# My Challenges lists — iOS conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| MYCH-RULE-01 | MATCH | Header stat unchanged: `ProfileComponents.swift` stats cell reads `UserProfile.challengesCount` (`GET /users/{id}` `challenges`) |
| MYCH-UI-01 | MATCH | `MyChallengesView.swift`: `PageHeader(title: "My Challenges", onBack:)` with no trailing count |
| MYCH-COPY-01 | MATCH | `MyChallengesView.section`: `Text(label.uppercased())` |
| MYCH-API-01 | MATCH | `LiveChallengesRepository.myChallenges` → `ChallengesEndpoint.listMine(page:filterStatus:completedRange:)` NON_EXPIRED / COMPLETED |
| MYCH-RULE-02 | MATCH | `MyChallengesViewModel.loadMore` / `loadMoreIfNeeded(current:)` over `ChallengePageChain` (`Core/Challenges/ChallengePageChain.swift`), sources NON_EXPIRED → COMPLETED (no range) → COMPLETED ALL (gated); no cap |
| MYCH-RULE-03 | MATCH | `MyChallengesSections.init(nonExpired:completed:)`: status FUTURE split, Completed as sent (v2: `completedVisibleDays` / `isCompletedVisible` removed), server order |
| MYCH-EDGE-01 | MATCH | `MyChallengesViewModel.fetchVisible(from:readsOlder:)` (until a new visible row, `challengeMaxPagesPerLoad` = 50; dedup by id across sources) |
| MYCH-STATE-01 | MATCH | `MyChallengesView.content`: skeleton → list / empty / error |
| MYCH-STATE-02 | MATCH | `MyChallengesView.list`: `ProgressView` while `isLoadingMore`; `browseCard` only when `reachedEnd && !isSearching` (`reachedEnd` = every source ended, or only an unopened ALL is left) |
| MYCH-EDGE-02 | MATCH | `loadMore`: a thrown page isn't recorded, the next trigger asks for it again |
| MYCH-RULE-04 | MATCH | `MyChallengesViewModel.searchChanged` + `loadMore` loop while searching (ALL included via `MyChallengesSections.readsOlder`); `noResults` requires `reachedEnd` |
| MYCH-COPY-02 | MATCH | `MyChallengesView` search bar + `noResultsState` (copy unchanged) |
| MYCH-RULE-05 | MATCH | `MyChallengesViewModel.refresh` (first page fetched off-screen, then replaces; failure keeps list) |
| MYCH-COPY-03 | MATCH | `ProfileTabBar` uses `tab.title`; `activeChallengeCount` removed from `ProfileViewModel` / `ProfileRepository` |
| MYCH-RULE-06 | MATCH | `ProfileViewModel.loadChallenges` (NON_EXPIRED; COMPLETED page 0 only when empty → `hasFinishedChallenges`) |
| MYCH-RULE-07 | MATCH | `ProfileViewModel.loadMoreChallengesIfNeeded` + `ProfileChallengesTab` `LazyVStack` rows + spinner (lazy paging to confirm on device) |
| MYCH-COPY-04 | MATCH | `ProfileChallengesTab.nothingActive` (copy unchanged) |
| MYCH-RULE-08 | MATCH | `HomeEndpoint.userChallenges(list:page:)` ACTIVE / FUTURE; `LiveHomeRepository.firstChallengesScreen`; `ChallengesRailViewModel` (in `ChallengesSection.swift`); no client re-sort |
| MYCH-API-02 | MATCH | Field never decoded on iOS; backend prompt `docs/PROFILE_ACTIVE_CHALLENGES_COUNT_REMOVAL_BACKEND_PROMPT.md` |
| MYCH-RULE-09 | NA | Removed v3: the setting, `ChallengeExpirySheet`, `Core/Challenges/ChallengeExpiry.swift` and `ChallengeExpirySettingsRepository.swift` are gone; its Settings place holds "Posts expire after" (post-expiry `ios.md`) |
| MYCH-API-03 | MATCH | `MyChallengesViewModel.ListSource` (`.completed` → no `completedRange`, `.older` → ALL) → `ChallengesRepository.myChallenges(page:completed:completedRange:)` → `ChallengesEndpoint.listMine(…completedRange:)` (key omitted when nil, COMPLETED only); `Core/Challenges/CompletedRange.swift` has only `.all`; profile peek `LiveProfileRepository.challenges(completed: true)` → `ProfileEndpoint.userChallenges(…completedRange: .all)`; no setting read |
| MYCH-UI-02 | MATCH | `MyChallengesView.showOlderRow` (after Completed, before `browseCard`) shown by `MyChallengesSections.showsOlderRow(completedEnded:olderOpened:isSearching:)` (no setting condition, v3); `readsOlder(opened:isSearching:)`; tap → `MyChallengesViewModel.showOlder()` (ALL from page 0, dedup, same group, spinner) |
| MYCH-API-04 | MATCH | `ChallengeDetailViewModel.performLoad` / `fetchRefresh` → `challengeDetail(id:includeExpired: true)` → `ChallengesEndpoint.detail(id:includeExpired:)` `?includeExpired=true`; `LiveChallengeChatAccessChecker.access` keeps the plain `challengeDetail(id:)` |
| MYCH-RULE-10 | MATCH | `challengeExpirationGraceDays` = 90 (`ChallengeDetailEntities.swift`) → `ChallengeDetail.isLongExpired` (or status EXPIRED) |

## Notes
- v3 (2026-11-30): no setting. COMPLETED goes out without `completedRange`; "Show older challenges" shows for everyone
  at the end of the 90 days; a search always reads ALL. A refresh (membership signal, pull) starts again from page 0
  with the row closed. Tests: `HomeSeeAllTests` (chain, row, search, refresh, `ListSource.completedRange`),
  `ChallengeExpiryTests` (requests, profile peek, includeExpired vs chat lock, 90-day `isLongExpired`).
- Nothing within the 90 days (2026-11-27, aligned with Android): See all shows just "Show older challenges" and
  "Discover more challenges"; "No challenges yet" appears only once ALL has also come back empty
  (`MyChallengesView.content`: `isEmpty && reachedEnd && !showsOlderRow`; Android `MyChallengesUiState.showsEmpty`).
- iOS build-for-testing only (team rule: no simulator). The profile tab's lazy paging inside the profile's ScrollView follows the Posts grid's `LazyVGrid` pattern; confirm on device (test-matrix #10).
