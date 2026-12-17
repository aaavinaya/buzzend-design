---
feature: post-expiry
platform: ios
spec_version: 2
last_updated: 2026-12-01
---

# "Posts expire after" — iOS conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| POSTX-UI-01 | MATCH | `SettingsLayout.sections(…, showsPostExpiry:)` (App: `.appearance`, `.units`, `.postExpiry`, `.notifications`); `SettingsView.rowView(.postExpiry)`: `SettingsNavRow(icon: .clock, tint: amber, label: PostExpiryCopy.settingTitle, accessory: value or .chevron)` |
| POSTX-UI-02 | MATCH | `Settings/Presentation/Components/PostExpirySheet.swift`: title, `PostExpirySetting.allCases` rows with a check on the current one, caption under the options (13 semibold, textSecondary, 12 pt inset, 8 pt below the options); a pick calls `onSelect` and dismisses |
| POSTX-UI-03 | MATCH | `PostExpiryCopy.gridNote(_:isOwnProfile:)` (Domain); `Core/Posts/OwnPostExpiry.swift` (`refresh()`: 404 → `.days90`, other failures keep the value); `ProfileView` holds it, reads it on open (`.task(id: isMe)`) and on `FeedVisibilitySignal`, and passes `expiryNote` to `ProfilePostsGrid` |
| POSTX-UI-04 | MATCH | `PostExpiryCopy.composeNote(_:)`; `ComposerViewModel.postExpiry` (an `OwnPostExpiry`, refreshed in `toPost()`); `ComposePostView.profileRow` |
| POSTX-COPY-01 | MATCH | `Core/Posts/PostExpirySetting.swift`: `PostExpirySetting.title` ("90 days" / "6 months" / "Never"), `PostExpiryCopy.settingTitle` / `.caption` |
| POSTX-API-01 | MATCH | `Core/Posts/PostExpirySettingsRepository.swift`: `PostExpirySettingsEndpoint` GET / PATCH `/v1/settings/post-expiry`, body `{"postExpiry": …}`, `PostExpirySettingDTO`; `SettingsViewModel.load()` reads it alongside the profile and audience |
| POSTX-EDGE-01 | MATCH | `PostExpirySetting(wire:)` (unknown / missing → `.days90`); `LivePostExpirySettingsRepository.postExpiry()` 404 → nil → `isPostExpiryUnsupported` hides the row; other failures throw → `loadPostExpiry` keeps `postExpiry == nil` (chevron only) |
| POSTX-RULE-01 | MATCH | `SettingsViewModel.setPostExpiry`: optimistic, single-flight (`isSavingPostExpiry`), revert + `dialog = .error(ServerErrorCopy.generic)` on failure; a read never overwrites a save in flight |
| POSTX-RULE-02 | MATCH | On success `onPostExpiryChanged` = `FeedVisibilitySignal.shared.changed()`. `ProfileView` observes it → `ProfileViewModel.postVisibilityChanged()` (own profile + a loaded grid only → `postsVM.reload()`); Home reloads its feeds on the same signal |
| POSTX-RULE-03 | MATCH | `PostListViewModel` is back to plain paging (no `isHidden` / `hiddenIds` / `maxHiddenPagesPerLoad`); `Features/Feed/Domain/PostExpiry.swift`, `Post.latestTagExpiry` / `isExpired`, `PostMapResponseDTO.expirationTime` and its mapping removed |
| POSTX-RULE-04 | MATCH | Only `SettingsView` changes it; the profile note and the composer line only display it; the repository has no user parameter (always the signed-in user) |

## Notes
- Tests: `BuzzendTests/Settings/PostExpirySettingTests.swift` (wire / labels / copy, lenient decode, endpoint shapes,
  live repo + 404, Settings row: place, read, hidden, failed read, optimistic save + signal, revert) and
  `BuzzendTests/Feed/ProfilePostsServerVisibilityTests.swift` (a post whose tags expired long ago still shows;
  plain paging). `PostExpiryTests.swift` deleted.
- `ProfileViewModel.isMe` comes from Firebase Auth, so the own-profile reload (`postVisibilityChanged`) is
  build-checked only; verify on device (post-expiry test-matrix #8).
- v2 tests: `OwnPostExpiryNoteTests` in `PostExpirySettingTests.swift` (grid note / composer note per value and
  per profile, read + re-read after a save, 404 → 90 days, a failed read keeps the last value).
- iOS build-for-testing only (team rule: no simulator).
