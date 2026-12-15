# Camera look: test matrix

Both developers run these on a real phone (the camera, MediaPipe and Vision don't run on the simulator or emulator).
Use the front camera unless a step says otherwise.

| # | Case | Steps | Expected | IDs |
|---|------|-------|----------|-----|
| 1 | First open | New account, then open the AI Workout camera | None and no skeleton; the wand has no dot | LOOK-RULE-01, LOOK-RULE-12 |
| 2 | Skeleton on | Wand, then turn on Show skeleton | Skeleton drawn; the wand has a dot when closed; the clip has the skeleton | LOOK-RULE-04, LOOK-RULE-06 |
| 3 | Blur first pick | Wand, then Blur | Background on, Person off: room blurred, you sharp, skeleton on | LOOK-RULE-02, LOOK-RULE-05 |
| 4 | Last switch | In Blur, turn off Background while Person is off | Refused, shake, "Pick Person or Background" | LOOK-RULE-03, LOOK-COPY-05 |
| 5 | Remove first pick | Wand, then Remove | Person on: you vanish, the room shows through, skeleton on; spots never seen are blurred | LOOK-RULE-02, LOOK-RULE-09 |
| 6 | Remove both | Remove, then turn on Background | Dark frame with only the skeleton | LOOK-RULE-05 |
| 7 | Saved clip | Do 5 reps in each look, Finish, Preview | The clip looks exactly like the screen did; the rep badge is still burned on top | LOOK-RULE-06, LOOK-RULE-11 |
| 8 | Counts unchanged | Same set of 10 squats in None and in Remove · both | Same count; no missed reps | LOOK-RULE-07, LOOK-PERF-01 |
| 9 | Mid-set change | Start in None, switch to Blur after rep 3 | No pause; the clip changes at that moment; the recording isn't cut | LOOK-RULE-08, LOOK-EDGE-04 |
| 10 | Fast moves | Blur · Person, then 10 jumping jacks / burpees | No sharp edge of the body flashes | LOOK-DATA-03, LOOK-RULE-10 |
| 11 | Leave the frame | Remove · Background, then walk out of frame and back | No room flashes while the mask is lost (whole frame dark) | LOOK-RULE-10 |
| 12 | Remembered | Pick Remove · both, close, then open Full Body | Full Body starts in Remove · both | LOOK-DATA-02 |
| 13 | Popover auto-close | Open the popover in setup and let auto-start fire | The popover closes when the countdown starts | LOOK-UI-03 |
| 14 | Rail clock | During a set, open the popover and wait 5 s | The rail stays; it hides 3.5 s after closing | LOOK-UI-04 |
| 15 | Lens flip | Remove · Person, then flip the camera in setup | The plate rebuilds; effect and skeleton line up with the picture | LOOK-EDGE-01 |
| 16 | Background | Full Body in Blur, then home and back | The resume count-in works; the clip keeps the look; the plate is reset | LOOK-EDGE-02 |
| 17 | Landscape | Sit-ups (landscape) in Blur · both | The mask fits the landscape frame; the clip is right | LOOK-EDGE-03 |
| 18 | Low-end phone | Samsung A56 (Android), A12 iPhone, any look | Rep counting fps as in None; the camera doesn't freeze | LOOK-PERF-01 |
| 19 | Default cost | None, skeleton off | Same behaviour as before the feature; no segmenter running (debug log) | LOOK-PERF-02 |
| 20 | Rest | Full Body in Remove · Person, reach a rest | Rest card solid black as before | LOOK-RULE-11 |
| 21 | Samsung freeze quirk (Android) | Galaxy A56/F55/M55, AI Workout in None then Blur, wait in setup 30 s, then GO | Preview and reps never freeze with the always-bound effect and its shared stream | LOOK-RULE-06, LOOK-PERF-02 |
| 22 | Renderer unavailable (Android) | Debug: force `LookGlProcessor` to fail, with Blur stored, then do a set and Finish | Plain live view, no wand, reps count, the summary has no video | LOOK-RULE-10 |
| 23 | Full Body clip join | Full Body in Blur · Background, background the app mid-set, come back, finish | Every joined piece keeps the blur; no raw frame at a join | LOOK-RULE-06, LOOK-EDGE-02 |
| 24 | No flashes during reps | Blur · Background and Remove · Background, 20 high knees and 10 jumping jacks | The picture never blurs or goes dark as a whole while you're in view; at most a thin edge on the fastest moves | LOOK-RULE-10, LOOK-DATA-03 |
| 25 | Walk out | Remove · Background, walk out of the frame quickly | The frame goes dark at once; the room where you stood doesn't flash | LOOK-RULE-10 |
