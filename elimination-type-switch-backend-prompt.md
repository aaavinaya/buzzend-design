# Prompt (backend, `java-itg-gochall`): fixes for switching a running challenge to Elimination

`PUT /v1/challenge/{id}/type` → `ChallengeServiceImpl.switchChallengeType` → `elimination/EliminationTypeSwitch.toElimination`. It moves the start to 00:00, calls `alignEndDate`, sets `from_day` to today's day and makes everyone ACTIVE. `carryDaysAlreadyOver` then freezes each past day: one result per member, with their reps, target 0 and ADVANCED. Paths are relative to `src/main/java/com/itg/gochall/api/`, and lines are from the 2026-12-07 working tree. Tests go in `ChallengeTypeSwitchTest`.

## 1. Member statistics drop the days before the switch
**Problem:** Switched on day 5. A member did 50, 30, 20, 0 and 100 reps on days 1–5, for a total of 200. `GET /v2/challenge/{id}/members/{userId}/statistics` lists only day 5: `activeDays 1`, `avgDayCount 200`.
**Cause:** `EliminationViewService.playerDays` (148) skips the days before `joinedDay` (`EliminationService` 411, from `member.created`). But the switch writes a result for every member on every past day (`EliminationTypeSwitch` 222–237), and `liveTotals` counts them. `MemberServiceImpl.eliminationStatistics` (743–745) builds its summary from the short list.
**Fix:** List a day whenever it has a stored result. Read the stored score first (today it's read after the skip):
```java
Integer score = stored.get(day.getId());
if (day.getStartsAt().isAfter(now) || (joined != null && day.getDayNo() < joined && score == null)) {
    continue;
}
```
Also send `joinedDay = 1` to every member with a day-1 result (one grouped query per board). Everyone who was in at the switch has one, so "Joined day 5" would contradict their days. A real late joiner has no day-1 row.
**Test:** days 1, 2, 3 and 5 are listed: `activeDays 4`, `bestDayCount 100`, `avgDayCount 50`. The board shows `joinedDay 1`.

## 2. The summary shows a target on days nobody was judged
**Problem:** DYNAMIC 20 +5, switched on day 3. `GET /v1/challenge/{id}/elimination` sends days 1–2 with `target: 20`, while `leaderboard?day=1` sends `target: 0`. The apps show "Day 1 · 20 squats".
**Cause:** `EliminationViewService.summary` (79) → `rules.singleTarget`. `ChallengeTarget.targetOn` (60) clamps `max(0, dayNo - fromDay)`. MULTI and Full Body days send no target. Full Body also has no `challenge_target` row, so it has no `from_day`. As a result, a judged Full Body day and an unjudged one look the same.
**Fix:** Add `judged` (boolean, default true) to `EliminationDay`. In every mode, the switch sets it to false on days `1..fromDay-1`. The summary always sends `days[].judged`, and `target: 0` on a SINGLE day that isn't judged. Choose this over exposing `fromDay`: it works for Full Body, and #3 and #8 use it too.
**Test:** switched SINGLE: days 1–2 `judged false, target 0`, day 3 `judged true, target 20`. Switched Full Body: days 1–2 `judged false`.

## 3. MULTI: the frozen board of a pre-switch day contradicts itself
**Problem:** On `leaderboard?day=1` an entry is `targetMet true, ADVANCED`, yet its squats show `target 20, dayScore 12, targetMet false`.
**Cause:** `frozenBoard` (277) → `progress` (361–375) uses `targetOn(dayNo)`.
**Fix:** On a day that isn't judged, each workout is `target 0, targetMet true`. Add `judged` to `EliminationLeaderboardResponse`.
**Test:** on day 1, every workout and the response match the fix.

## 4. The switch adds a whole day
**Problem:** A 7-day classic runs Dec 1 14:00 – Dec 8 14:00 ("Day N/7" in the apps) and becomes 8 days. One that started at 08:00 keeps 7 days and only loses its last 8 hours.
**Cause:** The start moves to 00:00 (93) before `alignEndDate` (`EliminationService` 290–296) rounds 182 h to 8 days. Any start at 12:00 or later gains a day.
**Fix:** Count the days from the original instants, as the apps do (iOS `totalDays`):
```java
int days = (int) Math.max(1, Math.round(Duration.between(origStart, origEnd).toHours() / 24.0));
```
The end is 00:00 on the start date + `days`. Validate before changing the entity. Create keeps `alignEndDate`.
**Test:** classics starting at 08:00 and at 14:00 both get 7 days.

## 5. A 30-day classic created at 12:00 or later can't be switched
**Problem:** Started at 13:00: 733 h → 31 days → 400 "lasts 2 to 30 days". **Cause / Fix:** #4, confirmed. **Test:** it switches and gets 30 days.

## 6. No winners when no day is left to judge
**Problem:** A classic ends Dec 8 at 08:00. Switched on Dec 8 at 06:00, its new end (Dec 8 00:00) has already passed. Every day is frozen, everyone stays ACTIVE, and nobody wins. After #4 this can happen with any start time but midnight.
**Cause:** `switchType` checks the end (70) before the end moves. The finalizer locks only PENDING days (`EliminationDayProcessor` 59), so its winner logic never runs. `ChallengeResultsProcessor.settle` (~66) skips Elimination.
**Fix:** If `!now.isBefore(newEnd)`, return 400 "This challenge has no day left to judge, so it can't become an Elimination challenge." This is better than judging by cumulative: with no judged day, it's a Standard challenge.
**Test:** 400, and nothing changes.

## 7. Reps from before the original start now count
**Problem:** A classic starts at 14:00. After the switch, squats done at 09:00 count for day 1.
**Cause:** The start moves to 00:00 (93).
**Fix:** Accept it, and say so in the guide. A newly created Elimination already counts day 1 from 00:00 (`EliminationService.normalize`, 248). Day 1 is usually carried, so only totals move. A partial day 1 would need its own window in every reader.
**Test:** the 09:00 save is in day 1's `dayScore`.

## 8. A switch just after midnight freezes yesterday at once
**Problem:** After a switch at 00:10, a Health sync for yesterday that arrives at 00:40 is lost. Normal days wait 1 h (`EliminationDayProcessor` 65, `EliminationRules.GRACE`).
**Cause:** `carryDaysAlreadyOver` (208) carries `endsAt <= now`.
**Fix:** Carry only days with `endsAt + GRACE <= now`. The rest stay PENDING with `judged = false`. On such a day, `finalizeDay` must skip `decideDay`, because `rules.storedTarget` (89) would apply the start target and eliminate people. Instead it writes the switch's rows, using a method shared with `carryDaysAlreadyOver`. It sends no result pushes, and it still expires join requests.
**Test:** after `switchType(…, 00:10)`, yesterday is PENDING. At 01:05, `finalizeDay` marks it FINALIZED, everyone ADVANCED at target 0, and no jobs are queued.

## 9. Elimination member totals and winner cards use the wrong numbers
**Problem:** On a 3-day Elimination (Dec 1–3), reps saved Dec 4 raise `/members` `totalCount`. The Winners card shows that total, while the Winner post shows the final `cumulativeScore`.
**Cause:** `ChallengeWindowCounter.timed()` is false for Elimination, so `getRankedMemberResponses` (538–544) and `ChallengeStandingService` (110, 167) use `window()` (74–81). Its BETWEEN range ends on the end's local date, which is the day after the last day. It also counts reps after a member is out. Winners: `eliminationWinners` (319–324) → `leaderboardTotals` (327).
**Fix:** For Elimination, take `/members` totals from the live board's `cumulativeScore`, as statistics does. Take winners' `totalCount` from the last day's stored `cumulativeScore`. The minimum fix is to make the last date `endDate − 1 ns` for Elimination.
**Test:** Dec 4 reps change nothing, and each winner's `totalCount` equals their final cumulative.

## 10. Switching back to Standard doesn't restore the classic
**Problem:** A 14:00 classic with RANDOM_WINNER and three prizes goes to Elimination (1 winner) and back. It now starts at 00:00, with NORMAL_WINNER and DAILY, and has lost its 2nd and 3rd prizes.
**Cause:** `toElimination` overwrites these fields (93–94, 123–131). `toStandard` (250–278) restores none of them.
**Fix:** On the first switch to Elimination, save the start, end, `winnerType`, `frequency`, `winnerCount` and prizes in `challenge.standard_original` (JSON, nullable). Restore and clear them when switching back. After #4, the restored end is never earlier than the Elimination end.
**Test:** the round trip restores every field.

## 11. Members aren't told about the switch
**Problem:** Members see Standard until they refresh, and nobody learns that a daily target now applies.
**Cause:** `switchChallengeType` (308–316) publishes nothing.
**Fix:** When the type changes, publish `new ChallengeUpdatedEvent(id, null, true, false)`. The existing `CHALLENGE_UPDATED` job (`NotificationJobExecutor` 139–167) pushes `data = {type: "challenge", id}` to active members except the creator. The apps already route it.
**Test:** one job per switch; none for the same type.

## Also found
- **Members on old apps** lose the challenge (`util/SupportedWorkouts.showsChallenge`, 90), but they stay ACTIVE and can be eliminated. Product call: warn the creator, or document it.
- **Join requests** never expire if day N−1 was carried. The processor expires them on `joinClosingDayNo` (152), and the carry doesn't.
- **Full Body:** carried days count runs at the level or harder (`ChallengeStandingService.countedLevels`, 92). Standard counted only the exact level, so totals can jump.
- **`dailyTarget`** is now the target on the switch day, but `EliminationSummaryResponse` (30) still says "Day 1's target". The iOS fallback `dailyTarget + increase × (day − 1)` (`EliminationEntities.swift` 124) is then wrong for DYNAMIC.

## Contract changes the apps rely on
- **Summary:** `days[].judged`, always sent. SINGLE days that aren't judged have `target: 0`.
- **`leaderboard?day=N`:** `judged`; MULTI `workouts[]` as in #3.
- **Statistics:** carried days are listed. `joinedDay` is 1 for everyone who was in at the switch.
- **`/members` and winners:** Elimination `totalCount` = `cumulativeScore`.
- **`PUT …/type`:** keeps the day count; returns 400 when no day is left.
- **Push:** `{type: "challenge", id}`.

## Doc
`docs/ELIMINATION_CHALLENGE_APP_GUIDE.md`, "Switching the type": the day count, the late-switch 400, day 1 from 00:00, the grace hour, `judged`, what switching back restores, the push and old-app members.

## Migrations (before deploying)
`db-manual-migrations/2026-12-xx__elimination_day_judged.sql`:
```sql
ALTER TABLE `challenge_elimination_day` ADD COLUMN `judged` BOOLEAN NOT NULL DEFAULT TRUE;
UPDATE `challenge_elimination_day` d JOIN `challenge_target` t ON t.challenge_id = d.challenge_id
   SET d.judged = FALSE WHERE d.day_no < t.from_day;
```
Full Body challenges switched before this have no `from_day`. Their carried days should share one `finalized_at`, since the processor stamps each day separately. Find them that way and check them by hand (UNVERIFIED against real data). #10 adds `challenge.standard_original JSON NULL`.

## Priority
1. #1 (user-reported).
2. #2, #3 and #8 (one column).
3. #4, #5 and #6 (one change in `toElimination`).
4. #9.
5. #11.
6. #10.
7. #7 (guide only).
