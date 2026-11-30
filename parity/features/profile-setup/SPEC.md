---
feature: profile-setup
title: Profile setup meter ("Finish setting up")
version: 2
last_updated: 2026-11-24
owners: [ios, android]
design_ref: https://claude.ai/artifact/FpBh5bjMpXPd96NPQ41AMy   # chosen set H1 · S1 · P1 · L1
---

# Profile setup meter — SPEC (canonical contract)

An 8-step setup meter that nudges a user to finish setting up (photo, step goal, step tracking, first AI workout,
a challenge, a friend, notifications). One shared progress, shown quietly in three places — a slim row on Home, a
row in Settings and a line inside the own-Profile stats card — each opening the same checklist sheet. Frontend
only; no backend change. Research and rationale: iOS repo `docs/PROFILE_PICTURE_ADOPTION.md` §7.

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| SETUP-DATA-01 | Exactly 8 steps, in this fixed order: account, photo, stepGoal, stepTracking, firstWorkout, joinChallenge, followFriend, notifications | yes |
| SETUP-RULE-01 | Each step's "done" rule (table below) | yes |
| SETUP-RULE-02 | percent = round(done / 8 × 100); "next" = first undone step in order; complete = 8 of 8 | yes |
| SETUP-RULE-03 | Never shown on someone else's profile or for the official account | yes |
| SETUP-RULE-04 | One shared progress per signed-in account; every surface shows the same count | yes |
| SETUP-STATE-01 | Nothing is drawn until the progress is known (no placeholder); a failed refresh keeps the last value | yes |
| SETUP-EDGE-01 | Device permissions (step tracking, notifications) are re-read when the app returns to the foreground | yes |
| SETUP-UI-01 | Home: slim "Finish setting up" row (MODIFIED in v2) | yes |
| SETUP-UI-02 | Settings: "Your profile" group with one "Complete your profile" row (MODIFIED in v2) | yes |
| SETUP-UI-03 | Own Profile: setup line inside the stats card, under Edit profile (MODIFIED in v2) | yes |
| SETUP-UI-04 | Checklist sheet: steps left first with an action button each; done steps folded into chips (MODIFIED in v2) | yes |
| SETUP-UI-05 | Running a step opens that step's existing flow (table below) | platform |
| SETUP-COPY-01 | Step titles, short titles, subtitles and action labels (table below) | yes |
| SETUP-COPY-02 | Surface strings and pluralisation (below) | yes |

## Details

### SETUP-RULE-01
| Step | Done when |
|---|---|
| account | always |
| photo | own `profileUrl` non-blank |
| stepGoal | the Home "Get started" rule: local `stepGoalChosen`, or the server step goal is set and ≠ 5000 |
| stepTracking | iOS: Health read status granted (or Health unavailable on the device); Android: activity-recognition permission granted (or not needed on this API level) |
| firstWorkout | the Home rule: local first-workout latch (with its one-time 14-day backfill) or a workout today |
| joinChallenge | server `challenges > 0`, or the active-challenges rail non-empty, or the account latch `challengeJoined` (set whenever Home sees the rule true) |
| followFriend | server `followings ≥ 1` |
| notifications | OS push permission enabled |

### SETUP-UI-01 — Home row (design H1)
- One row in a card, in the old Get started position: ring showing `<done>/8`, title **"Finish setting up"**,
  subtitle **"Next: <step title>"** (one line, truncates), chevron, and a small ✕.
- Tap the row → run the next step. Tap the ring → open the checklist sheet. ✕ → hidden on **Home only**
  (existing `getStartedDismissed`); the meter stays in Profile and Settings.
- Shown until 8 of 8 (or dismissed). Hidden for the official account.

### SETUP-UI-02 — Settings row (design S1)
- The orange header is unchanged (no meter inside it).
- A section **"YOUR PROFILE"**, placed after the update card (when shown) and before "Fitness goals", with one row:
  small ring with `<done>/8`, title **"Complete your profile"**, subtitle **"<N> step(s) left · <next short title>"**,
  chevron. Tap → checklist sheet.
- Hidden at 8 of 8, for the official account, and while the Settings profile is loading.

### SETUP-UI-03 — Own Profile line (design P1)
- Inside the stats card, below the Edit profile / Share row, separated by a hairline: an 8-segment bar
  (done segments filled) and the line **"Profile <done> of 8 · Next: <next short title>"** + chevron.
  Tap → checklist sheet. No separate card, no second filled button.
- At 8 of 8: the line reads **"Profile complete"** with a check, shown once (account flag `setupAllSetShown`), then
  the line is gone for good.
- Own profile only; not when blocked or for the official/brand profile.

### SETUP-UI-04 — Checklist sheet (design L1)
- Header: ring with the percent; title **"<N> step(s) to go"**; subtitle **"<done> of 8 done"**.
- Steps left, in order, each: empty circle, title, subtitle, and an action button with the step's action label
  (the first one is visually "next"). Tapping the button (or the row) closes the sheet, then runs the step.
- Below: **"Done (<done>)"** and the done steps as small green chips (check + short title). Not tappable.

### SETUP-UI-05 — Running a step
| Step | Flow |
|---|---|
| photo | photo library → existing profile-image upload → own-profile-changed signal |
| stepGoal | existing step-goal dialog → existing save (records the goal as the user's choice) |
| stepTracking | never asked → system prompt; denied → Health app (iOS) / app settings (Android) |
| notifications | never asked → system prompt; denied → app notification settings |
| followFriend | people search |
| firstWorkout | AI workout flow (tab shell) |
| joinChallenge | Discover tab (tab shell) |
A host that is a full-screen cover closes first, so the shell can present.

### SETUP-COPY-01
| Step | Title | Short title | Subtitle | Action |
|---|---|---|---|---|
| account | Create your account | Account | — | — |
| photo | Add a profile photo | Photo | Help friends recognize you | Add |
| stepGoal | Set your daily step goal | Step goal | Pick a target you'll actually hit | Set |
| stepTracking | Turn on step tracking | Step tracking | Your steps count toward challenges | Turn on |
| firstWorkout | Do your first AI workout | First AI workout | A quick session, counted by your camera | Start |
| joinChallenge | Join a challenge | Challenge | Compete with friends | Browse |
| followFriend | Follow a friend | Friend | See their activity on Home | Find |
| notifications | Turn on notifications | Notifications | Challenge updates and reminders | Turn on |

### SETUP-COPY-02
- Home: "Finish setting up" · "Next: <title>".
- Settings: section "YOUR PROFILE" · "Complete your profile" · "1 step left · <short>" / "<N> steps left · <short>".
- Profile: "Profile <done> of 8 · Next: <short>" · at 100% "Profile complete".
- Sheet: "1 step to go" / "<N> steps to go" · "<done> of 8 done" · "Done (<done>)".

## Out of scope / deferred
- Analytics events (`profile_strength_*`, `setup_item_completed`) — not wired yet.
- Server-side flags for cross-device consistency (custom step goal, workout count, joined challenges).

## Changelog
- v2 (2026-11-24): restyled to the chosen design set H1 · S1 · P1 · L1 — Home slim row, Settings list row,
  Profile line in the stats card, sheet with steps left first and done chips. Behaviour unchanged.
- v1 (2026-11-24): initial — Home card with "Next" button, Profile card, Settings header bar, full checklist.
