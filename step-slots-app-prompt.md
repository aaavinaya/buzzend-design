# Prompt (iOS + Android): send steps in 15-minute slots, and show when a challenge's day ends

Backend: `java-itg-gochall`, 2026-12-03. Contract: `docs/STEP_SLOTS.md`, plus `docs/HOME_TODAY_STATUS.md` (`today.endsAt`).

## Why
A challenge's day is the creator's calendar day, the same moment for every member. Today the apps send steps as one total per **local date**, with no time, so the server can't tell which challenge day a walk belongs to.

The reported case:
- A walking challenge was created in Nepal, and a member in New York walked at her night of Dec 2.
- In Nepal that was already Dec 3, so the challenge's "today". Her phone filed the walk under Dec 2, so My Activities showed 0 steps and no ✓.
- The creator's walk at the same moment showed at once.
- In an Elimination walking challenge, such steps counted for no day at all.

The fix: the apps also send **when** the steps were walked, in 15-minute slots. They're 15 minutes, not hourly, because Nepal is UTC+5:45 and India UTC+5:30: only quarter hours split every zone's midnight exactly.

**Keep everything you send today.** The day totals (`POST /v1/workouts`, STEPS) stay the amount: the Steps tile, profile, streaks and leaderboards don't change. Slots are sent in addition and only say when. Do the same on both apps; each step names the files for each platform.

---

## 1. Send the slots: `PUT /v1/steps/slots`
```json
{ "days": [
    { "date": "2026-12-02",
      "slots": [ { "start": "2026-12-02T14:00:00Z", "steps": 3000 },
                 { "start": "2026-12-03T02:00:00Z", "steps": 4000 } ] },
    { "date": "2026-12-03", "slots": [ ... ] } ] }
```
- **`date`:** the local date, **exactly the date you send that day's STEPS total under** to `POST /v1/workouts`.
- **`start`:** the slot's start as a UTC ISO instant, always on :00, :15, :30 or :45. Each slot covers 15 minutes.
- **Send whole days:** each day replaces that day's slots on the server, so always send every slot of the day, from local midnight to now. Zero-step slots may be left out.
- **Days to send:** **today and yesterday** on every step sync. Yesterday catches walks synced after midnight and late Apple Watch / Wear data.
- **Response:** 200 with `{ "days": [ { "date", "steps", "slots" } ] }`.
- **Errors:** best-effort, like today's step sync; it must never disrupt Home.
  - On a 400 whose message ends with "please retry", let the next sync send it again.
  - On any other 400, log it and drop it; don't retry in a loop.

### iOS
1. **`Core/Health/HealthStepReader.swift`:** add `stepSlots(days: Int) async -> [StepSlotDay]` (date + `[(start: Date, steps: Int)]`).
   - Use the same `HKStatisticsCollectionQuery` as `dailySteps(days:)`, with `intervalComponents: DateComponents(minute: 15)`, `options: .cumulativeSum` and the same predicate.
   - Anchor at `Calendar.current.startOfDay(for: now)`, which is always on a quarter hour.
   - Range: from the start of `days − 1` days ago to `now`.
   - Each statistic's `startDate` is the slot's start; its local date is `Calendar.current.startOfDay(for: startDate)`, formatted exactly like `WorkoutSyncService.workoutDate`'s day.
   - Skip zero slots. Return `[]` when Health is unavailable or not granted.
2. **`Core/Health/WorkoutSyncService.swift`, `syncSteps()`:** after the totals were sent successfully, send `PUT /v1/steps/slots` with `stepReader.stepSlots(days: 2)`.
   - Same guards as today: the official account, `isSyncing`, best-effort `do/catch`.
   - Add `StepSlotsEndpoint.save(days)` next to `WorkoutSyncEndpoint`.

### Android
1. **`feature/activity/data/StepRecordingClient.kt`:** add `readStepSlots(startMillis, endMillis): List<StepSlot>?`.
   - Use the same `LocalDataReadRequest` as `readSteps`, with `.bucketByTime(15, TimeUnit.MINUTES)` instead of 1 day.
   - Each bucket's start (`getStartTime(TimeUnit.SECONDS)`) is the slot's start; its steps are the bucket's `TYPE_STEP_COUNT_DELTA` sum.
   - Range: local midnight of yesterday (`ZoneId.systemDefault()`, always a quarter hour) to now.
2. **`feature/activity/data/StepSyncManager.kt`, `fetchAndSaveWeeklyStepCount`:** after `workoutRepository.saveSteps(records)` succeeds, PUT today's and yesterday's slots.
   - Group the slots by local date in `ZoneId.systemDefault()`, the same dates `StepWeekWindow` stamps the totals with.
   - Add `@PUT("v1/steps/slots") suspend fun saveStepSlots(@Body body: StepSlotsDto): StepSlotsResponseDto` to the workouts/steps API service, with a repository method returning `ApiResult`.
3. **Without Play Services Fitness** (the `DeviceStepSource` sensor fallback): send no slots. The server keeps counting that member's steps by date, as before.

---

## 2. Show when the challenge's day ends: `today.endsAt`
`POST /v1/challenge/filter-by` with `includeToday` now also returns `today.endsAt`: when today's challenge day ends (UTC instant).
- **The moment:** the creator's next midnight, or the challenge's end if sooner.
- **Absent when the member is out.**
- **Usually nothing to show:** for a member in the challenge's own zone it is simply their midnight.

**On the My Activities challenge tile:** when `endsAt` is **not** the viewer's next local midnight, add a small line under the status: **"Ends 1:15 PM"** (the viewer's time format, using `endsAt` in the device zone). Prefix the weekday when it isn't today: "Ends Tue 1:15 PM".
- This tells a far-away member why the tile restarts in their afternoon.
- Don't show it when `endsAt` is the local midnight.
- Files:
  - iOS: `Features/Feed/Domain/HomeTodayStatus.swift` (decode `endsAt`), `Features/.../Sections/Today/TodayChallengeRail.swift`;
  - Android: `feature/home/domain/HomeTodayStatus.kt`, `feature/home/ui/sections/today/TodayChallengeRail.kt`.

---

## Don't
- **Don't stop sending the daily STEPS totals,** or change how they're computed.
- **Don't send slots for one part of a day:** each day sent replaces that day.
- **Don't compute challenge days, targets or ✓ in the app.** The server's `today.done` / `met` already use the slots.
- **Don't add a permission:** the slots come from the same Health / Recording API reads you already have.

## Acceptance checks (stage, both apps)
1. **The reported case:** a walking challenge created on a phone in Asia/Kathmandu, and a member whose phone is in America/New_York.
   - The member walks in the evening after Nepal's midnight (after 1:15 PM New York) and the app syncs. Their My Activities tile shows those steps and the green ✓, with "Ends 1:15 PM".
   - Before this change it showed 0.
2. **Same zone as the creator:** a member there sees the same numbers as before, and no "Ends …" line.
3. **The member's earlier walk** (before 1:15 PM New York) shows on the challenge's previous day in the challenge detail's member statistics. The challenge total is unchanged.
4. **An Elimination walking challenge:** the New York member's evening walk counts toward the current day's target ("Done" when met).
5. **Resend and correct:** syncing twice gives the same numbers, and a corrected Health total updates them.
6. **Old app builds and Android phones without Play Services:** unchanged (counted by date).
