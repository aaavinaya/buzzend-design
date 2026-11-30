# Prompt (backend, `java-itg-gochall`): today's status on the Home challenge list

The apps are replacing three Home sections (Streak, My Activities, My Challenges) with one "Today" section. Its challenge rail now shows **today's status** on every challenge tile:
- **Elimination:** a green ✓ when today's target is met, otherwise what's left (`18 reps left`, `15 sit-ups left`, `1 run left`), or `You're out`.
- **Standard:** no daily target, so the member's own count for today (`50 reps today`, `4,210 steps today`).

The Home rail reads `POST /v1/challenge/filter-by`, which returns challenge metadata only and nothing about the member. **Add an optional `today` block** to each running challenge in that response for the signed-in member, computed with the **same counting rules the boards already use**. Nothing else in the response changes.

**Context:**
- App prompt: `/Users/avinayaacharya/Development/Buzzend Design/today-bento-app-prompt.md`.
- Design: `Buzzend Design/docs/screens/home/today-section.html?only=D`.

## 1. Request: an opt-in flag

Add `includeToday` (Boolean, default false) to `ChallengeFilterRequest`. Compute `today` **only** when all of these hold:
- `includeToday == true`;
- the list is the **signed-in member's own** list: `firebaseId` empty or equal to the current user, `accessLevel = PRIVATE` (the My Challenges binding, `ChallengeServiceHelper.bindPrivateFilter`);
- the challenge is **running** now (started, not ended);
- the member is a **live member** of it.

Every other list (Discover, profiles, Completed, Upcoming) never pays the cost and never gets the field. Upcoming challenges get no `today`. The Home rail sends `filterChallengeStatus = ACTIVE` with the flag, then FUTURE without it.

## 2. Response: `ChallengeResponse.today` (null and omitted when not computed)

```jsonc
"today": {
  "dayNo": 3,                  // the challenge day "today" belongs to (the app's "Day 3")
  "hasTarget": true,           // ELIMINATION → true · STANDARD → false
  "unit": "REPS",              // REPS | STEPS | RUNS
  "target": 40,                // ELIMINATION SINGLE: today's target · FULL_BODY: 1 · MULTI: null (see workouts) · STANDARD: null
  "done": 22,                  // the member's amount today, in `unit` (MULTI: combined reps of the rep workouts)
  "met": false,                // ELIMINATION only: today's target reached (MULTI: every workout's) · STANDARD: null
  "out": false,                // ELIMINATION only: the member is ELIMINATED or WITHDRAWN; target/done/met are then null
  "workouts": [                // MULTI only, in the creator's order
    { "workoutCode": "SITUP", "unit": "REPS", "target": 20, "done": 5 }
  ]
}
```

- **Builder class:** add a nested `TodayStatus` and a `WorkoutToday` to `ChallengeResponse`, with `@JsonInclude(NON_NULL)`, like `ChallengeWorkoutResponse`.
- **Older apps** ignore the unknown field, so this is fully backward-compatible.
- **Workout codes** are the existing ones: `SQUAT`, `PUSHP`, `SITUP`, `JJACK`, `WLS`, `BURPE`, `HKNEE`, … (`WorkoutType`).
- **`unit` per workout:** `STEPS` for `WLS`, `REPS` for every other code.
- **No minutes:** there is no timed workout type, so no `MINUTES` unit.

## 3. How each value is computed: reuse, don't re-implement

### ELIMINATION
Reuse the summary's own path (`EliminationViewService.myStanding` / `EliminationScorer`):
1. **Day:** `dayNo = eliminationService.currentDayNo(challenge, now)`, only while the phase is RUNNING. Otherwise (not started, finished, or between days) there's no `today`.
2. **Out:** if the member's `eliminationStatus` is `ELIMINATED` or `WITHDRAWN`, send `{ dayNo, hasTarget: true, out: true }` and nothing else.
3. **Score:** if the member is `ACTIVE`, call `scorer.day(rulesOf(challenge), runningDay, [memberId])` and get `DayResult(score, met, perWorkout, bestRun)`.
   - **SINGLE:**
     - `unit` from the target's workout (`STEPS` or `REPS`);
     - `target = rules.singleTarget(dayNo)`;
     - `done = score`;
     - `met = met`.
   - **MULTI:**
     - `unit = REPS`;
     - `done = score`: the combined reps of the rep workouts, as the board shows; steps are never added in;
     - `met = met`;
     - `workouts[]` has one entry per `ChallengeTarget` in creator order, with:
       - `target = targetOn(dayNo)`;
       - `done = perWorkout.get(type)`, or 0;
       - `unit` per its type, so a steps pick is `STEPS`.
   - **FULL_BODY:**
     - `unit = RUNS`;
     - `target = 1`;
     - `done = met ? 1 : 0`, where `met` means a run finished at the picked level or harder that day (`RoutineLevels.finished`, as the scorer judges it).
4. **Day boundaries** are the scorer's: the day is the `EliminationDay` window `[startsAt, endsAt)`, with timed saves counted by their moment and date-only rows by date. Exactly what the board and the finalizer see, so the tile and the board always agree.

### STANDARD
There's no daily target, so only `done` is sent.
1. **Today** is the challenge's current day: `dayNo = floor((now − startDate) / 24h) + 1`, which matches the app's "Day X". The window is `[startDate + (dayNo − 1)·24h, min(startDate + dayNo·24h, endDate))`, in the challenge's zone: `ChallengeWindowCounter.Window(from, to, challenge zone)`.
2. **Count** the member's amount in that window **the same way the challenge's board counts**:
   - **Timed** challenge (`ChallengeWindowCounter.timed(challenge)`): `counter.totals([memberId], types, todayWindow)`.
   - **Pre-release** challenge (ended before `timed-counting-from`): today's date-based count, like its board.
   - **SINGLE:** `done` = that workout's total; `unit` = `STEPS` for `WLS`, otherwise `REPS`.
   - **MULTI:**
     - `unit = REPS`;
     - `done` = the sum of the rep workouts only, as the Standard score (steps excluded);
     - `workouts[]` per pick with `target: null`, `done`, `unit`.
   - **FULL_BODY:**
     - `unit = REPS`;
     - `done` = the reps of today's routine runs at the counted levels (`ChallengeStandingService.countedLevels`), counted the way the Standard Full Body board counts them (by the day's date, as Full Body reps carry no time).
3. `hasTarget: false`; `target`, `met` and `out` are null.

### Cost
The Home page is small (`entityPageSize`). Per item it's one membership lookup plus one scorer or counter call for **one user**.
- **Batch** where it's cheap: load the member rows for the page's challenge ids in one query, and the running `EliminationDay` rows in one query.
- **Never compute** for challenges outside the page.
- **Target:** under ~50 ms extra for a page of 10 on the staging data. Log a warning above 200 ms.

## 4. Where to put it

- **New service:** `ChallengeTodayService` (`<api>/service`), with one public method:

  ```java
  Map<UUID, ChallengeResponse.TodayStatus> todayFor(User viewer, List<Challenge> challenges, Instant now)
  ```

  It holds the rules above and delegates to `EliminationService`, `EliminationScorer`, `ChallengeWindowCounter` and the routine repository. Copy no counting code.
- **Wire it** in `ChallengeServiceImpl.getAllChallenge` → `prepareChallengeResponse`: when the gate in §1 passes, call `todayFor` once for the page and set `response.setToday(...)` per id.
- **`now`:** one `Instant.now()` per request, passed down, so every item is judged at the same moment.
- **Docs:** add `docs/HOME_TODAY_STATUS.md` (contract + rules + examples), and link it from `ELIMINATION_CHALLENGE_APP_GUIDE.md` and `CHALLENGE_TIME_WINDOW.md`.

## 5. Edge cases

| Case | `today` |
|---|---|
| Upcoming challenge | none |
| Elimination not started / finished / between the last day and results | none |
| Elimination, member eliminated or withdrew | `{ dayNo, hasTarget: true, out: true }` |
| Elimination, member is the WINNER | none (the challenge has ended) |
| Standard, nothing logged today | `done: 0` (the app shows "Nothing yet today") |
| Member left the challenge | not in the list (unchanged) |
| Challenge's last day shorter than 24h (the end isn't a day boundary) | window cut at `endDate` |
| Saves backdated across the day line, or synced late | counted exactly as the board counts them (same rules, same future-dated cut-off) |
| Viewer reads someone else's profile list | none (gate in §1) |
| `includeToday` missing or false | none, and no extra queries |

## 6. Tests

- **Unit** (`ChallengeTodayServiceTest`), one test each:
  - Elimination SINGLE met and not met, with a DYNAMIC target on day 3;
  - MULTI with one open workout and with steps among the picks;
  - FULL_BODY finished at the picked level, at a harder one, and at an easier one (not met);
  - eliminated and withdrawn (`out`);
  - Standard SINGLE reps and steps;
  - Standard MULTI (steps excluded from `done`);
  - Standard FULL_BODY;
  - a last day cut short by `endDate`;
  - a pre-release (date-counted) challenge.
- **Agreement:** for an Elimination challenge, `today.done` / `today.met` equal the Elimination summary's `myStanding.todayScore` / `targetMetToday` at the same instant. For a Standard challenge, the sum of `today.done` over the days equals the member's board total.
- **Controller:** the field is absent without `includeToday`, absent for another user's `firebaseId`, absent for FUTURE items, and present for the member's running items.
- **Performance:** a page of 10 mixed challenges makes no more than the expected number of queries (assert with the existing query-count helper, if there is one).

## Done when

- [ ] `POST /v1/challenge/filter-by` with `includeToday: true` returns `today` on each running challenge in the member's own list, matching §2 and §3.
- [ ] Elimination values match the Elimination summary. Standard values match the board's counting.
- [ ] No other list or older client sees any change, and nothing is computed without the flag.
- [ ] `docs/HOME_TODAY_STATUS.md` is written, and the tests in §6 pass.
