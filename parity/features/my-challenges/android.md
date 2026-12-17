---
feature: my-challenges
platform: android
spec_version: 3
last_updated: 2026-11-30
---

# My Challenges lists — Android conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| MYCH-RULE-01 | MATCH | `ProfileScreen.kt` stats card `PlainStatCell("${profile.challenges}", "Challenges")` (`GET /v1/users/{id}` → `challenges`), unchanged; no other count left in the app |
| MYCH-UI-01 | MATCH | `MyChallengesScreen.kt` `SeeAllTopBar(title = "My Challenges")`, no trailing count |
| MYCH-COPY-01 | MATCH | `MyChallengesScreen.kt` `challengeGroup` → `GroupLabel(label)` (uppercased "UPCOMING" / "ACTIVE" / "COMPLETED"), no "· n"; `MyChallengesSections.total` removed |
| MYCH-API-01 | MATCH | `MyChallengesViewModel.source` → `ChallengeRepository.challenges(page, ChallengeFilter.mine(NON_EXPIRED / COMPLETED))` = `POST v1/challenge/filter-by?pageNumber=N` `{accessLevel: PRIVATE, filterChallengeStatus}`, page size `CHALLENGES_PAGE_SIZE` (10); `MyChallengesFilterByTest` |
| MYCH-RULE-02 | MATCH | `core/paging/ChainedPaginator.kt` (NON_EXPIRED → COMPLETED (no `completedRange`, v3) → COMPLETED ALL (v2, gated), short page ends a source, no cap); `MyChallengesList` `LoadMoreOnScrollToEnd(listState, threshold = 1)` = last row on screen; dedup by id across pages and sources; `ChainedPaginatorTest`, `MyChallengesViewModelTest` |
| MYCH-RULE-03 | MATCH | `MyChallengesSections.of(nonExpired, completed)` (Upcoming = NON_EXPIRED with status FUTURE, Active = the rest, Completed = the 90-day rows + the ALL rows as sent); v2: `COMPLETED_VISIBLE_DAYS` / `isCompletedVisible` and the COMPLETED source's `keep` removed; server order, no re-sort |
| MYCH-EDGE-01 | MATCH | `ChainedPaginator.loadMore` / `refresh` go on while a load adds no visible row (empty page, repeats, e.g. the ALL pages repeating the 90-day rows), to the next page or the next source. Safety stop: 50 loads per call in the chain, and each source's `Paginator` stops after `MAX_HIDDEN_PAGES_PER_LOAD` (50) hidden pages, so the pathological bound is per source rather than one 50-page total |
| MYCH-STATE-01 | MATCH | `MyChallengesScreen`: `MyChallengesSkeleton` → list / `MyChallengesEmpty` (`MyChallengesUiState.showsEmpty`: no rows, nothing more loads, and no "Show older challenges" on offer) / `MyChallengesError` ("Couldn't load your challenges.") |
| MYCH-STATE-02 | MATCH | `MyChallengesList`: `MyChallengesLoadingMore` spinner item while `isLoadingMore`; `DiscoverMoreRow` only when `endReached && !isSearching` (`endReached` = the chain ended or waits at the ALL gate) |
| MYCH-EDGE-02 | MATCH | A failed page doesn't advance (`Paginator`); `MyChallengesUiState.loadMoreFailed` keeps the list and pauses the trigger until the end leaves the screen (`rearmLoadMore`), then the same page is asked again |
| MYCH-RULE-04 | MATCH | `MyChallengesViewModel.onQueryChange` / `loadMore` loop (loads the rest while the trimmed query is non-blank, stops when cleared); `MyChallengesSections.matching` (case-insensitive contains on title); `MyChallengesUiState.noResults` only when `endReached`; search bar only once loaded with ≥1 row |
| MYCH-COPY-02 | MATCH | `MyChallengesSearchBar` placeholder "Search for challenge name"; `MyChallengesNoResults` "No results" / "No challenges match “{trimmed query}”." (icon circle is the Android empty-state `ProfileEmptyIconCircle`, 74dp; look is step 2) |
| MYCH-RULE-05 | MATCH | `MyChallengesViewModel.load(silent = true)` on `AppRefreshSignal` CHALLENGES/ALL: `ChainedPaginator.refresh` keeps the list until page 0 arrives, a failure keeps it; error screen → `retry()` (single-flight, error stays up). No pull-to-refresh on the loaded list (out of scope, step 2) |
| MYCH-COPY-03 | MATCH | `ProfileScreen.kt` `ProfileTabRow` uses `tab.label` ("Challenges"); `challengesTabLabel`, `activeChallengeCount`, `countActiveChallenges`, `loadActiveChallengeCount` and their requests removed from `ProfileViewModel` |
| MYCH-RULE-06 | MATCH | `ProfileViewModel.loadChallenges`: NON_EXPIRED only (PRIVATE, `viewChallengeOfUserFId` = their uid on others'); COMPLETED page 0 read only when NON_EXPIRED is empty (`hasFinishedChallenges`); `challengesSection` has no Completed group |
| MYCH-RULE-07 | MATCH | `ProfileViewModel.loadMoreCurrentChallenges` (10 per page) via the existing `LoadMoreOnScrollToEnd(gridState)` (default threshold 3 grid items, so it asks just before the last row); `ChallengesLoadingMore` spinner meanwhile |
| MYCH-COPY-04 | MATCH | `ProfileScreen.kt` `NothingActiveState`: trophy 26dp, "Nothing active right now", own "Your finished challenges are under “See all”." / other "This user has no active or upcoming challenges."; "No challenges yet" kept for never joined |
| MYCH-RULE-08 | MATCH | `HomeViewModel.challengesPaginator` = `ChainedPaginator(ACTIVE → FUTURE, refreshThroughEndedSources = true)`; `HomeRepository.loadChallenges(status, page, uid)` with no client `sortedBy`; first load reads FUTURE page 0 when ACTIVE page 0 is short (iOS snapshot rule, also `HomeRepositoryImpl.loadFirstChallenges`); `ActiveChallenges.kt` at-end trigger + `ChallengeLoadingCard` unchanged |
| MYCH-API-02 | MATCH | No Android code reads `UserResponse.activeChallenges` (the tab count paged `filter-by` and is now removed); backend removal is the backend prompt's |
| MYCH-RULE-09 | NA | Removed in v3 (the setting was withdrawn by the backend, D12). Deleted: `ChallengeExpiryRow.kt` (row + `ChallengeExpirySheet`), `ChallengeExpiryViewModel`, `feature/challenges/domain/ChallengeExpiry.kt` (+ `ChallengeExpiryCopy`), `ChallengeExpiryRepositoryImpl`, `ChallengeExpiryApiService`, `ChallengeExpiryDto`, their `ChallengeModule` bindings, `DomainEvent.ChallengeExpiryChanged`, `SettingsRowId.ChallengeExpiry`, and `ChallengeExpiryTest` / `ChallengeExpiryRepositoryImplTest` / `ChallengeExpiryViewModelTest`. Its Settings place holds "Posts expire after" (post-expiry `android.md`, POSTX-UI-01) |
| MYCH-API-03 | MATCH | `MyChallengesViewModel.list` sources `ChallengeFilter.mine(COMPLETED)` (no `completedRange`: the 90 days, v3) then `ChallengeFilter.mine(COMPLETED, CompletedRange.ALL)` (gated, `ChainedPaginator(gatedSources)`) → `ChallengeFilter.toDto` (`completedRange` on COMPLETED only) → `ChallengeFilterDto.completedRange`; `CompletedRange` = `{ ALL }` (v3: `SETTING` removed, never sent); no setting read (`readExpiry` / `ChallengeExpiryRepository` removed); ALL read only per `MyChallengesSections.readsOlder(tapped, searching)` = tap or search; profile peek `ProfileViewModel.loadChallenges` COMPLETED page 0 with `CompletedRange.ALL`; `MyChallengesFilterByTest` (no `completedRange` key on the 90-day request), `MyChallengesViewModelTest`, `MyChallengesSectionsTest`, `ProfileViewModelTest` |
| MYCH-UI-02 | MATCH | `ShowOlderChallengesRow.kt` (44dp, centred `SHOW_OLDER_CHALLENGES` "Show older challenges" primary 14sp Bold + `BuzzendIcons.ChevronDown`, one a11y button) after the Completed group, before `DiscoverMoreRow`, shown by `MyChallengesUiState.showsOlderRow` = `MyChallengesSections.showsOlderRow(olderWaiting, searching)` = 90 days ended / ALL not started (`ChainedPagingState.waitingAt`) and not searching (v3: no setting condition); tap → `MyChallengesViewModel.showOlder()` (`ChainedPaginator.open`, ALL from page 0, dedup, same group, spinner); empty state only once ALL is empty too (`showsEmpty` needs `!olderWaiting`); `ChainedPaginatorTest` (gate), `MyChallengesSectionsTest`, `MyChallengesViewModelTest` |
| MYCH-API-04 | MATCH | `ChallengeApiService.getChallenge(id, @Query includeExpired)` ← `ChallengeRepository.challenge(id, includeExpired = false)` (`true` or omitted); `ChallengeDetailViewModel` (load, join re-read, cover refresh) and `NotificationsViewModel.resolveChallenge` pass `true`; `ChatThreadRepositoryImpl.loadHeader` → `ChallengeChatAccess.statusOf` keeps the plain call; `ChallengeRepositoryImplTest` (query sent / left out) |
| MYCH-RULE-10 | MATCH | `ChallengeSchedule.EXPIRATION_GRACE_DAYS` = 90 → `isLongExpired` (or status EXPIRED); `ChallengeEndedLabelsTest` (70 days → "ago", 100 → "Ended on") |

## Notes
- v2 (2026-11-27): the ALL source is a gated `ChainedPaginator` source (`gatedSources`, `open`, `loadMore(throughGates)`,
  `ChainedPagingState.waitingAt`). Any successful refresh (the CHALLENGES event, reconnect) restarts from page 0 with
  the gate closed; a failed one keeps the list and the gate as they were (MYCH-RULE-05).
- v2/v3: with nothing in the 90 days (no NON_EXPIRED, no completed rows without `completedRange`), the list shows only
  "Show older challenges" + "Discover more challenges"; the empty state appears once ALL is empty too.
- v3 (2026-11-30): the "Challenges expire after" setting is gone (D12). The COMPLETED source sends no `completedRange`,
  the row and search no longer depend on a setting (no NEVER case), and the "Show older challenges" string moved from
  the deleted `ChallengeExpiryCopy` to `SHOW_OLDER_CHALLENGES` in `ShowOlderChallengesRow.kt`.
- Implemented 2026-11-25 (step 1). New shared helper `core/paging/ChainedPaginator.kt` (iOS twin `ChallengePageChain`), plus
  `Paginator.reset()` so a chain refresh can rewind the sources after the one it stopped at.
- A chain refresh that passes from an empty (or, on the rail, short) first source to the next one waits out
  `Paginator`'s 350 ms visible-refresh hold first, so that first screen can take up to 350 ms longer than a one-source load.
