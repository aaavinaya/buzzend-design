---
feature: post-expiry
title: Settings → "Posts expire after", and no app-side post expiry
version: 2
last_updated: 2026-12-01
owners: [ios, android]
design_ref: none (the prototype has no screen for it; same sheet shape as the Theme picker, decision PX-D1)
---

# "Posts expire after": SPEC (canonical contract)

A per-user setting in Settings → App: **90 days** (default) / **6 months** / **Never**. It decides how long the user's
**own** posts stay visible to **everyone**. The server applies it; the apps only show and save it. It replaces the
withdrawn "Challenges expire after" setting (my-challenges v3) in the same place.

The apps' own post-expiry check on profile Posts grids goes with it: the server now applies each author's rule on
every profile, the owner's own included.

Source: `Buzzend Design/post-expiry-setting-app-prompt.md`. Backend contract: `java-itg-gochall`
`docs/POST_LIFETIME.md` § "The setting" (2026-11-30).

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| POSTX-UI-01 | Settings → App, right after Units: row "Posts expire after" with the current value on the right | yes |
| POSTX-UI-02 | Tapping the row opens a picker: "90 days", "6 months", "Never", the current one ticked, and a caption under the options | yes |
| POSTX-UI-03 | ADDED v2. The note under the Posts grid shows only on the signed-in user's own profile, with their value: "Posts expire after 90 days" / "Posts expire after 6 months"; none for Never, none until read, none on someone else's profile | yes |
| POSTX-UI-04 | ADDED v2. The composer's "My Profile" destination line follows the same value: "Post expires after 90 days" / "Post expires after 6 months"; none for Never or until read | yes |
| POSTX-COPY-01 | Exact strings (below) | yes |
| POSTX-API-01 | `GET /v1/settings/post-expiry` when Settings opens; `PATCH` to save (below) | yes |
| POSTX-EDGE-01 | Unknown / missing value → `DAYS_90`. A 404 (older backend) hides the row. Any other read failure keeps the row with no value | yes |
| POSTX-RULE-01 | Save is optimistic: the new value shows at once; a failed save puts the old value back with the generic error | yes |
| POSTX-RULE-02 | After a successful save, the signed-in user's own profile Posts grid refreshes (the posts visibility signal / event) | yes |
| POSTX-RULE-03 | No app-side post expiry: profile Posts grids (own and others') show exactly what the server sends; `expirationTime` never hides a post | yes |
| POSTX-RULE-04 | MODIFIED v2. The setting is changed only in Settings and is only ever the signed-in user's own. POSTX-UI-03 / -04 display it read-only | yes |

## Details

### POSTX-UI-01
- In the **App** section, in the place "Challenges expire after" had: Theme, Units, **Posts expire after**,
  Notifications.
- Same row look as Theme: the Clock icon on amber, label, the value on the right.
- Until the value is read (or when the read failed), the row shows just the chevron, never a guessed value.

### POSTX-UI-02 / POSTX-COPY-01
- Sheet title and row label: **"Posts expire after"**.
- Options, in this order: **"90 days"** (`DAYS_90`), **"6 months"** (`DAYS_180`), **"Never"** (`NEVER`). A check on
  the current one.
- Caption under the options, secondary text:
  **"How long your posts stay visible to everyone. Challenge posts count from the day the challenge ends. Activity
  cards always stay 90 days."**
- Choosing an option saves it (POSTX-RULE-01) and closes the sheet. Choosing the current one only closes it.

### POSTX-UI-03 / POSTX-UI-04 (ADDED v2, 2026-12-01)
- **Why:** both lines were fixed at "90 days". After switching to 6 months, the profile still said
  "Posts expire after 90 days" (the user's report).
- **Own profile only:** the app can't know another user's setting (the backend only returns your own), so their
  grids show no note. This replaces the earlier "under every grid, your own included" note (tester, 2026-11-17).
- **Wording:**
  - grid note: **"Posts expire after 90 days"** / **"Posts expire after 6 months"**;
  - composer "My Profile" line: **"Post expires after 90 days"** / **"Post expires after 6 months"**.
- **Hidden** for Never (the user's call), and until the value is read. Never show a guessed value.
- **Source:** the same `GET /v1/settings/post-expiry`. A 404 (an older backend) reads as 90 days, that backend's
  fixed rule. Any other failed read keeps the last value shown, or none.
- **Refresh:** read when the own profile opens (the composer: on reaching its Post step), and read again after a
  save in Settings. The trigger is the same signal as POSTX-RULE-02: iOS `FeedVisibilitySignal`, Android
  `DomainEvent.PostExpiryChanged`.

### POSTX-API-01
`GET /v1/settings/post-expiry` → `{ "postExpiry": "DAYS_90" }`. `DAYS_90` is the default, also for a user who never
chose.

`PATCH /v1/settings/post-expiry`, body `{ "postExpiry": "NEVER" }` → the saved value, in the same shape as the GET.
A missing or unknown value is a 400 (the apps never send one).

Wire values are case-sensitive: `DAYS_90`, `DAYS_180`, `NEVER`.

### POSTX-RULE-01
- The row shows the picked value at once.
- On failure, the previous value comes back with the app's generic error: the same presentation the removed
  challenge-expiry row and the activity-audience row use on each platform.

### POSTX-RULE-02
- After a successful save, the signed-in user's own profile Posts grid re-reads page 0, so older posts appear or
  disappear. Someone else's profile is not refreshed: the setting doesn't change what you see of others.
- iOS: `FeedVisibilitySignal`. Android: `DomainEvent.PostExpiryChanged` (a POSTS event).
- Feeds that already listen to these refresh as for any visibility change; otherwise they catch up on their next
  refresh.

### POSTX-RULE-03
- **Before:** the apps hid a post on a profile grid once every tag's `expirationTime` was more than 60 days past
  (issue #14; iOS `PostExpiry.graceDays`, Android `PostExpiry.GRACE_DAYS`). That would hide every 6-month and Never
  post after about 90 days.
- **Now:** both apps show every post the server sends, on every list. Removed:
  - `PostExpiry`;
  - `Post.latestTagExpiry` / `latestTagExpiryMs` and `isExpired`, and their mapping;
  - the profile grid's expiry guard.
- iOS also drops the hidden-page skipping that only the guard needed.
- Android keeps `Paginator`'s generic `keep` parameter (default keep-all). The profile grid no longer passes it.
- The tag DTOs' `expirationTime` is dropped where nothing else reads it.

### POSTX-RULE-04
- No control for the setting on other users' profiles, the composer or anywhere else. The own profile's grid note
  and the composer line only display the signed-in user's value (POSTX-UI-03 / -04).
- The apps never compute post or challenge visibility themselves.

## Out of scope / deferred
- Showing a post's own expiry date anywhere.
- Explaining the 545-day feed scan floor (`feedScanFloor`) to the user.

## Changelog
- v2 (2026-12-01):
  - ADDED POSTX-UI-03 (own grid note follows the setting; hidden on others' profiles and for Never).
  - ADDED POSTX-UI-04 (the composer line follows it).
  - MODIFIED POSTX-RULE-04 (those two lines display the value).
- v1 (2026-11-30): initial spec. Replaces my-challenges MYCH-RULE-09 ("Challenges expire after", withdrawn before
  production).
