# Prompt (iOS + Android): reinstate an eliminated player, and switch a challenge between Standard and Elimination

Backend: `java-itg-gochall`, 2026-11-30. Contract: `docs/ELIMINATION_CHALLENGE_APP_GUIDE.md`, sections "Reinstating a player" and "Switching the type".

Both features are **creator-only** and new. Older app builds never call them and keep working unchanged. Build them the same way on both apps; each step names the files for each platform.

---

## 1. Reinstate an eliminated player

### Backend
`POST /v1/challenge/{challengeId}/members/{userFirebaseId}/reinstate`, no body. Returns **200** with the member (`eliminationStatus: "ACTIVE"`).

| Answer | When | Message (show it as is) |
|---|---|---|
| 409 | the caller isn't the challenge creator | "Only the challenge creator can reinstate a player." |
| 409 | an ended day's results are still pending (about an hour after each day ends) | "Today's results are still coming. Try again in a few minutes." |
| 400 | the challenge isn't running (not started / ended) | "A player can be reinstated only while the challenge is running." |
| 400 | the player isn't eliminated (they left or were removed: WITHDRAWN) | "Only an eliminated player can be reinstated." |
| 200, nothing changes | the player is already ACTIVE | — |

**What the player gets:**
- ACTIVE again, `eliminatedDay` cleared.
- Judged from **today**: today's target, with today's reps counting.
- The days they were out are skipped, and their total is kept.
- A push: "You're back in “X”! Today: 35 squats." It's a normal challenge push (`type` CHALLENGE, `id` = the challenge, no in-app row); tapping opens the challenge. **No app work is needed for the push.**

### App
1. **Where:** the Eliminated section of an Elimination challenge.
   - iOS: `Features/Challenges/Presentation/Elimination/EliminationHubViews.swift`.
   - Android: `feature/challenges/ui/elimination/EliminationDetailViews.kt`, `EliminationCardComponents.kt`.

   On each `ELIMINATED` player's row, show **Reinstate**, only when:
   - the viewer is the challenge's creator;
   - the challenge is running (summary `phase == RUNNING`).

   Never show it on WITHDRAWN rows, and never to other members.
2. **Confirm first:** "Bring {name} back into “{title}”? They'll be judged on today's target and keep their total so far." Buttons: **Reinstate** / Cancel.
3. **Call** the endpoint, next to the existing leave / remove-member call:
   - iOS: `ChallengesEndpoint.reinstate(challengeId:userId:)` (POST) and `ChallengesRepository.reinstateMember(challengeId:userId:)`.
   - Android: in `ChallengeApiService`, `@POST("v1/challenge/{id}/members/{userId}/reinstate") suspend fun reinstateMember(@Path("id") id: String, @Path("userId") userId: String): ChallengeMemberDto`, plus `ChallengeRepository.reinstate(id, userId)` returning `ApiResult`.
4. **On success:** reload the Elimination summary and the live board. The player moves from Eliminated back to the board, with their total. Show a short confirmation: "{name} is back in."
5. **On 400 / 409:** show the server's message (the existing error alert / `ActionFailed` dialog). For the "results are still coming" 409, keep the button so the creator can try again later.

---

## 2. Switch a challenge between Standard and Elimination

### Backend
`PUT /v1/challenge/{id}/type`. Returns **200** with the challenge, in the same shape as `GET /v1/challenge/{id}`.
- **Allowed:** before the start **and while the challenge runs**, back and forth.
- **Not allowed** after the end: **400** "An ended challenge's type can't be changed."
- **Creator only:** anyone else gets **409** "Only the challenge creator can change its type."
- **The same type:** 200, nothing changes.

**To Elimination**, the body carries the Elimination fields, validated like creating one. Anything invalid is a **400** with a readable message; show it.
```json
{ "challengeType": "ELIMINATION", "eliminationMode": "DYNAMIC", "dailyTarget": 20, "dailyTargetIncrease": 5, "winnerCount": 1 }
```
- **Single workout:** `eliminationMode` STATIC (no increase) or DYNAMIC (`dailyTargetIncrease` ≥ 1); `dailyTarget` ≥ 1.
- **Multi-workout:** STATIC, with `"workoutTargets": [{ "workoutCode": "SQUAT", "dailyTarget": 20 }, …]`, one entry for **each** workout of the challenge (the workouts themselves can't change here).
- **Full Body:** STATIC, no target.
- **`winnerCount`:** 1–3. It can be left out when the challenge already has 1–3.
- **Length:** the challenge must be 2–30 days.

**To Standard:**
```json
{ "challengeType": "STANDARD" }
```

**What happens:**
- **Standard → Elimination while running:**
  - Days already over **aren't judged**: nobody is eliminated for them, and their reps still count in the totals.
  - The target starts **today** (DYNAMIC grows from today).
  - Everyone is in.
  - The days become calendar days: the start moves to 00:00 of its start date.
- **Elimination → Standard:** day results and statuses are removed. **Eliminated players are back in,** and everyone is ranked on all their reps. Players who left are removed.
- **Before the start:** like choosing the type at creation.

### App
1. **Edit screen:** show the type choice when editing too. Show it when the viewer is the creator and the challenge hasn't ended, **including a running challenge**. Today it's hidden:
   - iOS: `CreateChallengeViewModel.canChooseType = !isEditing`.
   - Android: `CreateChallengeState.canChooseType = !isUpdate`, and `CreateChallengeViewModel.setChallengeType` returns early.
2. **Switching to Elimination:** show the same Elimination fields as at creation (mode, daily target(s) per workout, winners 1–3). For a running challenge, explain under the fields: "Days so far won't be judged — everyone's reps still count. Targets start today."
3. **Switching to Standard on a running challenge:** confirm first: "Switch to a normal challenge? Everyone is back in and ranked on all their reps. Elimination days and results are removed."
4. **Saving:** when the type changed, call `PUT /v1/challenge/{id}/type` **first**, with the type and its fields.
   - iOS: a new `ChallengesEndpoint.switchType`.
   - Android: `switchType(@Path id, @Body …)` in `ChallengeApiService`.

   If other fields were edited too (before the start), then call the existing update as today, sending the new `challengeType`. **Never** send a different `challengeType` to the existing update: it still answers 400 "A challenge's type can't be changed".
5. **After a switch:** reload the challenge detail. The screen changes completely (Elimination hub ↔ standard leaderboard).
6. **Errors:** show the server's message (iOS: the existing `CreateChallengeSupport` mapping; Android: the existing `ActionFailed` dialog).

---

## Don't
- **Don't show Reinstate or the type switch to anyone but the creator,** or on an ended challenge.
- **Don't compute targets or judge days in the app.** Re-read the summary / detail after each action.
- **Don't add a notification row type** for the reinstate push: it's push-only.

## Acceptance checks (stage, on both apps)
1. **Reinstate:**
   - The creator taps Reinstate on an eliminated player of a running challenge and confirms. The player appears on the board with their old total, and their phone gets the "You're back in" push.
   - A non-creator sees no Reinstate.
   - Within an hour after a day ended, Reinstate shows "Today's results are still coming…".
2. **Running Standard → Elimination** (DYNAMIC 20 + 5): today's target is 20. Past days show as finished, everyone made it. The totals include the earlier reps.
3. **Running Elimination → Standard:** previously eliminated players are back on the standard leaderboard with all their reps.
4. **Back and forth:** switching again works.
5. **Ended challenge:** no type choice is shown, and the server would answer 400.
6. **Old app builds:** unaffected.
