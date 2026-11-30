# Prompt (iOS + Android): replace "Challenges expire after" with "Posts expire after"

Backend: `java-itg-gochall`, 2026-11-30. Contracts:
- `docs/POST_LIFETIME.md`, section "The setting";
- `docs/CHALLENGE_EXPIRY.md`.

**What changed on the server:**
- **The "Challenges expire after" setting is withdrawn.** It never reached production. Challenges always expire **90 days after they end**, for everyone.
- **New: Settings → "Posts expire after"** (90 days / 6 months / Never). It decides how long **the user's own posts** stay visible **to everyone**.

Do both parts in one release, the same way on both apps. Each step names the files for each platform.

---

## 1. Remove "Challenges expire after"

### Backend
- `GET` / `PATCH /v1/settings/challenge-expiry` now answer **404**.
- `POST /v1/challenge/filter-by` with `"completedRange": "SETTING"` is still accepted and means the same as sending no `completedRange`: completed challenges that **ended within 90 days**.
- `"completedRange": "ALL"` is unchanged: every completed challenge, however old.
- Unchanged: `GET /v1/challenge/{id}?includeExpired=true`, the chat's plain call, and the 90-day "Ended on" rule.

Builds already on staging degrade safely: the row reads the 404 and hides, `SETTING` gets 90 days, and "Show older challenges" still works. Still, remove the code.

### App
1. **Settings: delete the row and everything behind it.**
   - iOS:
     - `SettingsLayout.sections` (`.challengeExpiry`);
     - `SettingsView.rowView(.challengeExpiry)`;
     - `Components/ChallengeExpirySheet.swift`;
     - `SettingsViewModel.loadChallengeExpiry` / `setChallengeExpiry` / `onChallengeExpiryChanged`;
     - `Core/Challenges/ChallengeExpiry.swift`;
     - `Core/Challenges/ChallengeExpirySettingsRepository.swift`.
   - Android:
     - `feature/settings/ui/ChallengeExpiryRow.kt` (row + `ChallengeExpirySheet`);
     - `ChallengeExpiryViewModel.kt`;
     - the `ChallengeExpiry` entry in `SettingsSections.kt` / `SettingsScreen.kt`;
     - `feature/challenges/domain/ChallengeExpiry.kt`;
     - `ChallengeExpiryRepositoryImpl.kt`;
     - `ChallengeExpiryApiService.kt`;
     - their bindings in `ChallengeModule.kt`;
     - `DomainEvent.ChallengeExpiryChanged`.
   - Section 2 adds the new row **in the same place**. Its code has the same shape, so you can rename this code into it instead of deleting and rewriting.
2. **My Challenges → See all:**
   - **The COMPLETED source sends no `completedRange`** (drop `SETTING`):
     - iOS: `MyChallengesViewModel.ListSource.completed`;
     - Android: `ChallengeFilter.mine(COMPLETED, CompletedRange.SETTING)`.

     Remove `CompletedRange.SETTING` / `.setting` from the app's enum. `ALL` stays.
   - **Stop reading the setting:** remove `readExpiry()` on both apps.
   - **"Show older challenges" shows when** the COMPLETED source has ended, the ALL source hasn't started, and the user isn't searching. Drop the `expiry != NEVER` condition:
     - iOS: `MyChallengesSections.showsOlderRow`;
     - Android: `MyChallengesSections.showsOlderRow` / `readsOlder`.
   - **Search reads ALL**, as it does today for non-NEVER users. The NEVER exception goes.
   - **Unchanged:**
     - tapping the row loads ALL from page 0, deduped, in the same group;
     - the empty state appears only once ALL is also empty;
     - the profile tab's peek (`ALL`, page 0);
     - `includeExpired=true` on the detail;
     - `isLongExpired` at 90 days.
3. **Tests:**
   - Delete the setting's tests:
     - iOS: `ChallengeExpiryTests` (setting parts);
     - Android: `ChallengeExpiryTest`, `ChallengeExpiryRepositoryImplTest`, `ChallengeExpiryViewModelTest`.
   - Update the See all and settings tests:
     - iOS: `HomeSeeAllTests`, `SettingsAutoPostTests`, `RetryOfflineTests`;
     - Android: `MyChallengesViewModelTest`, `MyChallengesSectionsTest`, `MyChallengesFilterByTest`, `SettingsSectionsTest`, `ProfileViewModelTest`.

     COMPLETED goes out with no `completedRange`, the row ignores any setting, and there's no NEVER case.
4. **Parity docs** (`Buzzend Design/parity/features/my-challenges/`):
   - `SPEC.md`:
     - mark MYCH-RULE-09 removed;
     - MYCH-API-03 becomes "COMPLETED (no `completedRange`), then ALL after the tap";
     - add a v3 changelog line.
   - `ios.md` / `android.md`: the matching rows and notes.
   - `test-matrix.md` #13: becomes the Posts row of section 2.

---

## 2. Add "Posts expire after"

### Backend
`GET /v1/settings/post-expiry`
```json
{ "postExpiry": "DAYS_90" }
```
`PATCH /v1/settings/post-expiry`
```json
{ "postExpiry": "NEVER" }
```
- **Values:**
  - `DAYS_90`: "90 days", the default, also for users who never chose;
  - `DAYS_180`: "6 months";
  - `NEVER`: "Never".
- **PATCH** returns the saved value, in the same shape as the GET. A missing or unknown value is a **400**.
- **What it does** (decided on the server; the app only shows and saves it):
  - It's the **author's** choice, for **everyone**: it sets how long *my* posts stay visible to every viewer, everywhere. That covers the Community feed, profiles, a challenge's Posts tab, links, likes, views and sharing.
  - It applies to General and Beat-It posts (from posting), challenge posts (from the challenge's end) and Winner cards.
  - **Activity cards always stay 90 days.**
  - It applies to **old posts too**. Expired posts are only hidden, never deleted:
    - switching to Never brings back posts that already disappeared;
    - switching back to 90 days hides them again.
  - What a viewer chooses never changes what they see of other people's posts.

### App
1. **The row:** Settings, where "Challenges expire after" was (App section, after Units).
   - Title "Posts expire after"; the current value on the right.
   - Tapping opens a picker: **"90 days"**, **"6 months"**, **"Never"**.
   - Under the options: "How long your posts stay visible to everyone. Challenge posts count from the day the challenge ends. Activity cards always stay 90 days."
2. **Reading and saving:** like the removed challenge-expiry row (and the audience settings).
   - Read with the GET when Settings opens.
   - Save with the PATCH: show the new value at once, and revert it with the generic error if the save fails.
   - An unknown value reads as `DAYS_90`. A **404** (older backend) hides the row.
   - Files:
     - iOS: `Core/Posts/PostExpirySetting.swift` (type, `init(wire:)`) and `PostExpirySettingsRepository.swift`; `SettingsLayout` / `SettingsView` / `SettingsViewModel`; a `PostExpirySheet`.
     - Android: a `PostExpirySetting` type (`fromWire`), `PostExpiryApiService` (`@GET` / `@PATCH("v1/settings/post-expiry")`), a repository returning `ApiResult`, `PostExpiryViewModel`, and `PostExpiryRow` + sheet in `SettingsSections` / `SettingsScreen`.
   - Name the type **`PostExpirySetting`**, not `PostExpiry`: step 4 deletes the old `PostExpiry` helper, and the name would be confusing.
3. **After a successful change:** refresh the signed-in user's own profile Posts grid, so older posts appear or disappear. Use the existing posts refresh signal or event. Feeds catch up on their next refresh.
4. **Remove the apps' own post-expiry filter on profile Posts grids** (issue #14).
   - **Why:** the server applies each author's rule to every profile, **the owner's own included** (since 2026-11-26). The apps' fixed 60-day check on `expirationTime` would hide every 6-month and Never post after about 90 days.
   - iOS:
     - `PostListViewModel.isHidden` (the `.user` expiry guard) and the hidden-page skipping that only it needs (`maxHiddenPagesPerLoad`);
     - `Features/Feed/Domain/PostExpiry.swift`;
     - `Post.latestTagExpiry` / `isExpired` in `PostEntities.swift`;
     - the mapping in `PostDTOs.swift`;
     - `BuzzendTests/Feed/PostExpiryTests.swift`.
   - Android:
     - `ProfileViewModel`'s `keep = { !it.isExpired() }` (keep the generic `keep` parameter of `Paginator`, default keep-all);
     - `feature/feed/domain/PostExpiry.kt`;
     - `Post.latestTagExpiryMs` / `isExpired()`;
     - the mapping in `FeedMappers.kt`;
     - their tests.
   - Keep `expirationTime` in the DTOs if anything else reads it. Never use it to hide a post.

---

## Don't
- **Don't compute post or challenge visibility in the app.** Show what the server sends.
- **Don't send `"completedRange": "SETTING"`,** and don't call `/v1/settings/challenge-expiry`.
- **Don't add the setting anywhere but Settings,** and don't show it for other users. It's only ever the signed-in user's own.

## Acceptance checks (stage, on both apps)
1. **Settings:**
   - Shows "Posts expire after · 90 days" for a new user. There's no "Challenges expire after".
   - Choose Never and relaunch: it still shows Never.
   - Against an older backend: no Posts row.
2. **An account with a General post older than 90 days:**
   - On 90 days: the post is missing from your own profile and from another user's view of it.
   - Switch to **6 months** (post under 180 days old) or **Never**: it appears on both, and opening its link works.
   - Switch back to 90 days: gone again.
3. **The setting covers the author's posts only:**
   - User B chooses Never: user A's 100-day-old post stays hidden for B.
   - A's Activity card older than 90 days stays gone even when A chooses Never.
4. **My Challenges → See all:**
   - Completed shows challenges that ended within 90 days.
   - "Show older challenges" appears at the end and loads older ones.
   - Search finds older ones.
   - Opening an old one works (`includeExpired`); its chat stays read-only.
5. **Old app builds:** unaffected. They never send the setting, so their users keep 90 days.
