# Home "Today" section: decisions

| # | Date | Decision | Why |
|---|------|----------|-----|
| D1 | 2026-11-30 | Home order: … Top activities · **Today** · Get started · Community (the user's answer) | Today stays one block in the Streak card's old place; the setup checklist follows it |
| D2 | 2026-11-30 | Upcoming copy adds `Starts today` for a challenge that starts later today (prompt lists only tomorrow / in N days) | Same three cases Android's Home mapper already uses; "Starts in 0 days" would be wrong |
| D3 | 2026-11-30 | Decode the backend prompt's fuller `today` shape (`dayNo`, per-workout `unit`), all fields optional | The app prompt's sample is a subset; the backend prompt is what the server will send |
| D4 | 2026-11-30 | Singular forms: `1 rep left`, `1 step left`, `1 run left`, `1 rep today`, `1 of 1 target met` | The prompt's examples are plural; singular avoids "1 reps" |
| D5 | 2026-11-30 | Send `includeToday` now, before the backend ships | `ChallengeFilterRequest` is bound by Spring Boot's default ObjectMapper (unknown fields ignored); the response simply has no `today` until then |
| D6 | 2026-11-30 | `Day X` keeps its existing rule; `today.dayNo` is decoded but unused | No behaviour change to an existing label in this step |
| D7 | 2026-11-30 | A Multi workout with one left is singular: `1 sit-up left`, `1 jumping jack left`, `1 high knee left`, `1 step left` | Same reason as D4; the two builds first disagreed |
| D8 | 2026-11-30 | Not met but nothing left (`done ≥ target`, `met` false) → no status line, never `0 reps left` | The block contradicts itself (TODAY-EDGE-02) |
| D9 | 2026-11-30 | A Standard challenge in any unit but REPS / STEPS shows no line when `done > 0` (`Nothing yet today` at 0) | The backend sends REPS for Standard Full Body; RUNS there would be unexpected |
| D10 | 2026-11-30 | Note priority: step tracking off → new user → none logged | The old sections' order on both apps; it says what to fix |
| D11 | 2026-11-30 | Steps-off tile: only the Enable pill acts, not the whole tile | The prototype's `.t4-off` tile isn't tappable |
| D12 | 2026-11-30 | Run tile hides the stars chip at 0 stars | `★ 0` reads as a rating of zero |
| D13 | 2026-11-30 | ✎ is textSecondary, not the prototype's textTertiary | Keeps the 3:1 contrast Android's `StepGoalEditChipContrastTest` checks |
| D14 | 2026-11-30 | Streak `… to keep it` pill: active, `hoursLeft` present, and today's `recentHistory` mark not COMPLETED (iOS: last cell of `week`; Android: `week[todayIndex]`); no mark → no pill | Same signal on both apps |
| D15 | 2026-11-30 | Side margins stay Home's 18 (prototype 16); rails run edge to edge from 18 | Home's existing gutter on both apps |
| D16 | 2026-11-30 | See all shows whenever the rail has challenges (Android's old rule also needed a full first page) | TODAY-KEEP-10 |
| D17 | 2026-11-30 | Stats strip: a row with room for ≥ 10 between items spreads them evenly (equal gaps, edges included); otherwise packed 10 apart from the leading edge | The user: "161 kcal · 1.3mi · 24m should occupy the full row" |
| D18 | 2026-11-30 | Start tile content centred both ways in the dashed tile | The user: "+ Start workout is not centre-aligned in the dotted box" |
| D19 | 2026-11-30 | Challenge tile 136 wide (was 104), padding 10, radius 18; figure 44 / 34; name 13.5, status 11.5, `Day X` 11.5; chat 16 in 26; check 22 | The user: "the card is way too small; increase its width and fonts". At 104 the status line was cut to "Nothing yet to…" |
| D20 | 2026-11-30 | Full Body challenge tile shows the routine's own icon (primary, 0.8 of the figure), not the target | The user's ask; matches every other challenge card (`ChallengeWorkoutGlyph` / `ChallengeWorkoutIcon`) |
| D21 | 2026-12-01 | Every non-Elimination challenge (Standard single, Multi, Full Body) shows the green ✓ once there's at least 1 rep or step today; Elimination keeps "today's target met" | The user: "for other challenges at least 1 rep or step should be there today, then the green check mark". Backend already sends the counts (`ChallengeTodayService.standard`), so no backend change |
| D22 | 2026-12-01 | A Standard Multi whose rep workouts are at 0 but whose steps pick has steps reads `{n} steps today` (with the ✓), not `Nothing yet today` | The backend's `done` leaves steps out; without this the tile would show the ✓ next to "Nothing yet today" |
| D23 | 2026-12-01 | Broken streak: no crack line over the flame; the red flame and ✕ badge stay | The user: "there is a white line drawn on the fire icon; remove it, only the fire icon is good enough" |
| D24 | 2026-12-01 | The section sits on one card (surface, 1 border, card shadow, radius 22, padding 12); tiles inside keep their border, no shadow; rails scroll to the card's inner edges and are clipped by it | The user: "a background so this section can be distinguished"; picked B "Card" of three samples (soft panel, card, brand tint) |
| D25 | 2026-12-01 | `My Challenges` + `{met} of {n} targets met` become one line: `{n} challenges left today` / ✓ `All challenges done today` / `{n} challenges starting soon`; counted over running challenges with a `today` block you're still in | The user: "I don't want the Challenges wording, e.g. 2 challenges left today"; picked 1 of four samples |
| D26 | 2026-12-01 | That line is 13.5 / 700 (number 800, primary), not the 900 of a title | The user: "a little bit less bold" |
