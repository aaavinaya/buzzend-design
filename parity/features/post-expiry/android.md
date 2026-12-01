---
feature: post-expiry
platform: android
spec_version: 2
last_updated: 2026-12-01
---

# "Posts expire after" — Android conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| POSTX-UI-01 | MATCH | `SettingsSections.kt` `settingsSections(…, postExpiry)` → App: Appearance, Units, `SettingsRowId.PostExpiry`, Notifications (left out when `PostExpiryRowState.available` is false); `PostExpiryRow.kt` `PostExpiryRow` (`BuzzendIcons.Clock`, `Tint.Amber`, `Value(label)` on the right, just the chevron while `setting` is null); `SettingsSectionsTest` |
| POSTX-UI-02 | MATCH | `PostExpiryRow.kt` `PostExpirySheet` (Theme's `ModalBottomSheet`): title, `PostExpirySetting.entries` as `OptionRow`s with the check on the current one, then the caption (13sp SemiBold `textSecondary`, padding start/end 12dp, top 8dp), then the 12dp spacer. A tap closes and calls `PostExpiryViewModel.choose`, which returns at once for the current value (saves nothing) |
| POSTX-UI-03 | MATCH | `PostExpiryCopy.gridNote(setting, isOwnProfile)`; `feature/settings/ui/OwnPostExpiryViewModel.kt` (reads on init and on `DomainEvent.PostExpiryChanged`; 404 → `DAYS_90`, other failures keep the value); `ProfileScreen` obtains it only when `isOwnProfile` and passes `expiryNote` down to `postsSection` → `PostsExpiryNote(text)`; `OwnPostExpiryViewModelTest`, `PostExpirySettingTest` |
| POSTX-UI-04 | MATCH | `PostExpiryCopy.composeNote(setting)`; `ComposeShareScreen` (`ownPostExpiry: OwnPostExpiryViewModel = hiltViewModel()`) → `ProfileDestination(expiryNote)` |
| POSTX-COPY-01 | MATCH | `feature/settings/domain/PostExpirySetting.kt`: labels "90 days" / "6 months" / "Never"; `PostExpiryCopy.ROW_TITLE` "Posts expire after", `PostExpiryCopy.CAPTION`; `PostExpirySettingTest` |
| POSTX-API-01 | MATCH | `feature/settings/data/remote/PostExpiryApiService.kt` `@GET` / `@PATCH("v1/settings/post-expiry")` with `PostExpiryDto(postExpiry)` (`data/remote/dto/SettingsDtos.kt`); `PostExpiryRepositoryImpl` (no cache; a PATCH answer without the field keeps the sent value), bound in `SettingsModule.kt`; `PostExpiryViewModel` reads on init, i.e. when Settings opens; `PostExpiryRepositoryImplTest` |
| POSTX-EDGE-01 | MATCH | `PostExpirySetting.fromWire` (exact, case-sensitive match; null / unknown → `DAYS_90`); `PostExpiryViewModel.load`: 404 (`isNotFound`) → `available = false`, any other failure keeps the row with no value; `PostExpirySettingTest`, `PostExpiryViewModelTest` |
| POSTX-RULE-01 | MATCH | `PostExpiryViewModel.choose`: optimistic, `saveToken` so only the latest save may revert and a read never overwrites a pick in flight; failure → previous value + `AppNotices.post(GENERIC_ERROR_MESSAGE)` (the activity-audience row's presentation); `PostExpiryViewModelTest` |
| POSTX-RULE-02 | MATCH | On a successful save `DomainEvent.PostExpiryChanged` (POSTS). `ProfileViewModel` (POSTS branch): `is DomainEvent.PostExpiryChanged` re-reads the Posts paginator from page 0 only when `isOwnProfile`; someone else's profile ignores it. Home's POSTS `else` refreshes the active feed (unchanged); an open Beat-It `LeaderboardViewModel` reloads on any POSTS event, as for `ActivityAudienceChanged`; `ProfileViewModelTest` |
| POSTX-RULE-03 | MATCH | `ProfileViewModel.load` builds the posts `Paginator` without `keep`; `feature/feed/domain/PostExpiry.kt`, `Post.latestTagExpiryMs` / `isExpired()`, the `FeedMappers.kt` mapping, `FeedPostMapDto.expirationTime` (nothing else read it, PX-D5) and `PostExpiryTest` deleted. `Paginator`'s generic `keep` stays (default keep-all, no caller); `ProfileViewModelTest` "the grid shows every post the server sends" |
| POSTX-RULE-04 | MATCH | Only `SettingsScreen` composes `PostExpiryRow`; the repository has no user id (the server answers for the signed-in user); the own profile's note and the composer line only display it (`OwnPostExpiryViewModel`) |

## Notes
- The code is the removed "Challenges expire after" row renamed into the settings feature (PX-D1):
  `ChallengeExpiry*` (row, sheet, view model, repository, API service, DTO, `ChallengeModule` bindings,
  `DomainEvent.ChallengeExpiryChanged`) are gone.
- `PATCH v1/settings/post-expiry` is classified `allowed` for the official/support account in
  `OfficialAccountWriteRulesTest` (it replaces the challenge-expiry line there): a hand-picked setting on its own
  posts that produces no activity.
