# "Posts expire after": decisions

| # | Date | Decision | Why |
|---|------|----------|-----|
| PX-D1 | 2026-11-30 | The picker is the removed "Challenges expire after" sheet, renamed, plus the caption under the options | The prompt: "the same shape, rename this code into it"; the prototype has no screen for it |
| PX-D2 | 2026-11-30 | The row keeps the old row's Clock icon on amber | Same place and same shape as the row it replaces; no design for a new icon |
| PX-D3 | 2026-11-30 | After a save, iOS posts `FeedVisibilitySignal` (Home's feeds refresh; the own profile's Posts grid reloads when it's open) and Android emits `DomainEvent.PostExpiryChanged` (POSTS: Home's active feed refreshes; the own profile's grid refreshes) | "Use the existing posts refresh signal or event". These are the signals activity-audience changes already use on each app, so both apps refresh the same surfaces |
| PX-D4 | 2026-11-30 | Only the OWN profile's grid refreshes on that signal; another user's profile ignores it | The setting changes only the signed-in user's posts |
| PX-D5 | 2026-11-30 | The tag DTOs' `expirationTime` is removed on both apps | Nothing else reads it (checked 2026-11-30), and the prompt forbids hiding a post with it |
| PX-D6 | 2026-11-30 | The official/support account keeps the row; Android's `OfficialAccountWriteRulesTest` classifies `v1/settings/post-expiry` as allowed | A setting on its own posts that creates no activity; without it the brand's posts stop at 90 days |
| PX-D7 | 2026-11-30 | Android keeps `Paginator.keep` (default keep-all) with no caller now | The prompt asked to keep the generic parameter |
| PX-D8 | 2026-12-01 | The grid note shows only on the own profile, with the user's value. It is hidden on others' profiles, for Never and until read. The composer's "My Profile" line follows the same rule (POSTX-UI-03 / -04) | The user's report and picks: "Hide it" on others' profiles (their setting is unknown to the app) and "Hide the footer" for Never |
| PX-D9 | 2026-12-01 | Both apps read the value through a small own-value holder (iOS `OwnPostExpiry`, Android `OwnPostExpiryViewModel`) instead of the profile view model. A 404 reads as 90 days | Both profile view models are near or over 800 lines; one holder serves the profile and the composer |
