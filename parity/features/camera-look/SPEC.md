---
feature: camera-look
title: Camera look — None · Blur · Remove on the workout cameras
version: 3
last_updated: 2026-12-15
owners: [ios, android]
design_ref: docs/screens/workout/camera-look-options.html (option C · strip, with the wand; final 2026-12-14)
---

# Camera look — SPEC (canonical contract)

A **camera look** control on the two pose camera screens: the **AI Workout** camera (rep counting) and the **Full
Body** routine camera. There are three looks:
- **None:** the plain camera. The skeleton is optional and off by default.
- **Blur:** the person and/or the background is blurred. The skeleton is always on.
- **Remove:** the person and/or the background is removed. The skeleton is always on.

The look shows on the live camera, and the saved clip looks exactly the same. It is chosen from a **wand** button on
the camera's tool rail, which opens a **strip** on the camera (None · Blur · Remove, with chips under it). On the set-up
screen the strip starts open. The same setting is also in **Settings → Workout → Camera look**, and the two always agree.
The choice is remembered.

The user asked for it on 2026-12-13. The placement was first picked as option B (popover), then changed to option C
(strip, with the wand) on 2026-12-14 after review. The Settings entry was added the same day. The other decisions are in
`decisions.md`.

**Not touched:**
- the pose model's settings, the landmarks, the rep-counting engine and the counts (LOOK-RULE-07);
- the saving of sets and runs;
- the burned-in rep badge and the Full Body HUD (they are still drawn on top at upload);
- the general post camera (Compose);
- the backend (no new field: the setting is stored only on the phone).

## Requirements

| ID | Requirement | Must-match |
|----|-------------|------------|
| LOOK-DATA-01 | A look is `none` (+ `skeleton` on/off), `blur` (+ `person`, `background` switches) or `remove` (+ `person`, `background` switches) | yes |
| LOOK-DATA-02 | One stored setting per signed-in account on the phone, shared by AI Workout and Full Body. It keeps the mode and each mode's own switches. Not sent to the backend | yes |
| LOOK-DATA-03 | Fixed values (table): blur strength, never-seen blur, removed-background colour, mask widening, edge softening, mask age limits (fresh, late) and the late-mask widening. **MODIFIED v3** | yes |
| LOOK-RULE-01 | A new account (or a missing or unreadable setting) starts on **None, skeleton off** | yes |
| LOOK-RULE-02 | Picking Blur for the first time turns on **Background** only; picking Remove for the first time turns on **Person** only. After that, each mode keeps its own switches | yes |
| LOOK-RULE-03 | In Blur and Remove at least one switch stays on. Turning off the last one is refused (shake + LOOK-COPY-05) | yes |
| LOOK-RULE-04 | Skeleton: in None only when `skeleton` is on; in Blur and Remove always (whenever a pose is tracked) | yes |
| LOOK-RULE-05 | What the person area and the background area show, per look (table) | yes |
| LOOK-RULE-06 | **The saved clip = the screen.** The effect and the skeleton (when shown) are in the recorded frames. Unprocessed frames are never written while the look isn't plain | yes |
| LOOK-RULE-07 | Rep counting reads the untouched camera frames. The pose model's settings, the landmarks and the counts are identical to today in every look | yes |
| LOOK-RULE-08 | A change applies from the next frame, live and in the clip, in any phase. It never pauses the set and never interrupts the recording | yes |
| LOOK-RULE-09 | Rebuilt background (Remove → Person): built in memory from pixels where a FRESH mask says the person isn't; never-seen pixels show a heavy blur; reset on the listed events. **MODIFIED v3** | yes |
| LOOK-RULE-10 | **Fail closed:** with no usable mask (the newest mask found no person, or it is older than the late limit), every hidden area covers the whole frame. A late mask is still used, widened (LOOK-DATA-03). The raw picture never shows in an area that should be hidden. **MODIFIED v3** | yes |
| LOOK-RULE-11 | The Full Body rest card stays solid black over the camera. The HUD and rep badge are burned on top of the processed clip at upload, as today | yes |
| LOOK-RULE-12 | **MODIFIED v2.** The wand shows a dot while the look isn't the default (mode ≠ None, or the skeleton is on) and the strip is closed | yes |
| LOOK-UI-01 | Wand = the last rail item wherever the rail shows: AI setup (flip, music, **wand**); AI counting (help, music, **wand**); Full Body setup (flip, music, **wand**); Full Body exercise (music, **wand**) | yes |
| LOOK-UI-02 | **MODIFIED v2.** The wand opens and closes a **strip** on the camera: a None / Blur / Remove segmented control with the mode's chips under it (LOOK-COPY-03). Set-up screens: the strip sits at the bottom, and the camera hint ("Front camera · double-tap to flip") and **Start anyway** are hidden while it's open; framing advice stays, just above it. Counting (AI) and exercise (Full Body): the strip sits above Finish. Picking a look or a chip never closes it, a tap on the camera doesn't either, and it never pauses anything | yes |
| LOOK-UI-03 | **MODIFIED v2.** The strip closes by itself when the countdown starts, a set or the run finishes, rest starts, or any card or sheet opens (quit card, demo, music, set-up tips). During counting or exercise it also closes 3.5 s after the last tap on it (the wand, a segment or a chip) | yes |
| LOOK-UI-04 | **MODIFIED v2.** The rail doesn't auto-hide while the strip is open; the rail's 3.5 s clock restarts when it closes | yes |
| LOOK-UI-05 | Icons through BZIcon only: `wand`, `ban` (None), `droplet` (Blur), `eraser` (Remove), `user` (Person), `image` (Background), `person-standing` (skeleton). Missing Lucide SVGs are added to both apps | yes |
| LOOK-UI-06 | **ADDED v2.** The strip **opens by itself every time a set-up screen shows** (AI Workout set-up, Full Body set-up), including coming back to set-up for another set. Counting and exercise start with it closed | yes |
| LOOK-COPY-01 | Wand long-press label and accessibility label: "Camera look". The Settings row and page title are "Camera look" too | yes |
| LOOK-COPY-02 | Segments: "None" · "Blur" · "Remove" | yes |
| LOOK-COPY-03 | **MODIFIED v2.** Strip chips: None → "Skeleton"; Blur and Remove → "Person", "Background". Settings switch rows: None → "Show skeleton"; Blur and Remove → "Person", "Background" | yes |
| LOOK-COPY-04 | **MODIFIED v2.** Note line, on the Settings page only (exact strings below). The strip has no note | yes |
| LOOK-COPY-05 | Refusing the last switch shows: "Pick Person or Background" | yes |
| LOOK-COPY-06 | Accessibility labels for the switches (exact strings below) | yes |
| LOOK-COPY-07 | **ADDED v2.** Settings row summary of the current look (exact strings below) | yes |
| LOOK-COPY-08 | **ADDED v2.** Settings page section headers: "LOOK"; then "WHAT TO BLUR" (Blur) or "WHAT TO REMOVE" (Remove); None has no second header | yes |
| LOOK-SET-01 | **ADDED v2.** Settings → **Workout** section, right after "Workout music": a "Camera look" row with the wand icon and the current look as its subtitle (LOOK-COPY-07). A tap opens the Camera look page | yes |
| LOOK-SET-02 | **ADDED v2.** The Camera look page, built from the Settings page patterns (like Workout music): a "LOOK" card with None / Blur / Remove rows (mode icon, label, a check on the current one); under it the current mode's switches in a card (LOOK-COPY-03, LOOK-COPY-08); then the note line (LOOK-COPY-04). The same rules as the camera: first picks (LOOK-RULE-02) and the last switch refused (LOOK-RULE-03: the switch stays on, a light haptic, and the note line shows LOOK-COPY-05 in the danger colour for 1.6 s) | yes |
| LOOK-SET-03 | **ADDED v2.** **One setting, two doors.** The camera and Settings read and write the same stored look (LOOK-DATA-02). A change on the camera shows in the Settings row and page at once (no restart, no pull-to-refresh), and a change in Settings is what the next camera opens with | yes |
| LOOK-EDGE-01 | A lens flip resets the rebuilt background. The effect and skeleton stay lined up with the mirrored or un-mirrored picture on screen and in the clip | yes |
| LOOK-EDGE-02 | Leaving the app and coming back resets the rebuilt background (AI Workout and Full Body resume) | yes |
| LOOK-EDGE-03 | An orientation change resets the rebuilt background and re-maps the mask | yes |
| LOOK-EDGE-04 | A change mid-set changes the clip from that frame on. Earlier frames keep their look | yes |
| LOOK-PERF-01 | Pose detection never waits for the look. Segmentation and compositing run apart from it; when behind, the segmenter takes only the latest frame | yes |
| LOOK-PERF-02 | With the default look (None, skeleton off) no segmenter runs, and the live view and recording cost what they cost today | yes |
| LOOK-PERF-03 | The person mask comes from a person segmenter separate from the pose landmarker (iOS Vision person segmentation, Android MediaPipe ImageSegmenter, selfie model) | platform |
| LOOK-PERF-04 | Masks and the rebuilt background exist in memory only. They are freed when the camera screen closes and never written to disk | yes |

## Details

### LOOK-DATA-02
- iOS: an account-scoped preference (`AccountPreferences`). Android: the account-scoped settings store
  (`SessionScopedStore` pattern).
- Store `{ mode, noneSkeleton, blur: {person, background}?, remove: {person, background}? }`. A missing `blur` or
  `remove` means that mode was never picked (LOOK-RULE-02).
- Signing out or switching account doesn't carry the setting across.

### LOOK-DATA-03
| Value | Number | Notes |
|---|---|---|
| Blur strength | Gaussian σ = **4 %** of the frame's short edge (≈29 px at 720p) | Fixed (DECISION LOOK-D4); faces must not be recognisable |
| Never-seen blur (rebuilt background) | σ = **8 %** of the short edge | Only where the room was never seen uncovered |
| Removed background colour | **#0A0F12** | Near-black, the camera screens' dark |
| Mask widening, when the person is hidden (Blur → Person, Remove → Person) | dilate by **1.5 %** of the short edge | Fast moves must not leak an edge |
| Mask widening, background only | **0** | Keeps the person's outline tight (no room halo) |
| Edge softening | feather **0.5 %** of the short edge | Both cases |
| Mask age: fresh | up to **150 ms** behind the frame being drawn | Used as is (v3) |
| Mask age: late | **150–300 ms** behind | Still used, widened by a further **1.5 %** of the short edge (every look); teaches the rebuilt background nothing (DECISION LOOK-D17, v3) |
| Mask age: too old | over **300 ms**, or the newest mask found no person | Counts as "no mask" (LOOK-RULE-10) |

### LOOK-RULE-05
"Plate" = the rebuilt background (LOOK-RULE-09). "Dark" = the removed-background colour.

| Look | Person area | Background area | Skeleton |
|---|---|---|---|
| None | camera | camera | if `skeleton` |
| Blur · Background | camera | blurred | yes |
| Blur · Person | blurred | camera | yes |
| Blur · both | blurred | blurred | yes |
| Remove · Person | plate | camera | yes |
| Remove · Background | camera | dark | yes |
| Remove · both | dark | dark | yes |

"Plain" (LOOK-RULE-06, LOOK-PERF-02) = None with the skeleton off: the camera exactly as today.

### LOOK-RULE-06
- The picture shown and the picture recorded are the same processed frame. The skeleton in the clip is drawn in the
  clip's own frame, so it lines up with the picture. This also fixes today's slight live-skeleton offset near the
  screen edges on iOS.
- What is drawn on top at upload is unchanged: the AI rep badge and the Full Body HUD.
- A plain look keeps today's path exactly (raw clip, raw preview, skeleton overlay off).

### LOOK-RULE-09
- **Builds:** in every phase while the look is Remove · Person (setup included). A pixel joins the plate when that
  frame's widened mask says it isn't the person, blended in at 20 % per frame so lighting changes catch up. Only a
  fresh mask (LOOK-DATA-03) teaches the plate; a late one doesn't (the person may have moved off it).
- **Never seen:** a pixel the plate has never seen shows the current frame blurred by the never-seen σ.
- **Reset:**
  - a lens flip;
  - an orientation change;
  - coming back from the background;
  - the Full Body resume count-in;
  - switching away from Remove · Person and back. The plate is dropped when you leave it, to free memory.

### LOOK-RULE-10
| Look | With no fresh mask the whole frame shows |
|---|---|
| None | camera (nothing is hidden) |
| Blur (any switch) | blurred |
| Remove · Person | plate (never-seen areas blurred) |
| Remove · Background, Remove · both | dark |

"No fresh mask" here means no usable mask: none at all, older than 300 ms, or the segmenter's newest mask found no
person (an older mask never stands in for an empty newer one). Only a mask that is merely late (150–300 ms) is reused
(DECISION LOOK-D17).

The skeleton is still drawn whenever the pose is tracked. Fail closed applies in every phase, and it is what the clip
records.

### LOOK-COPY-04
- None: "Your video looks the same as your screen."
- Blur and Remove: "Skeleton always on. Your video looks the same as your screen."

### LOOK-COPY-07
| Look | Summary |
|---|---|
| None, skeleton off | "None" |
| None, skeleton on | "None · Skeleton on" |
| Blur · Background | "Blur · Background" |
| Blur · Person | "Blur · Person" |
| Blur · both | "Blur · Person and background" |
| Remove · Person | "Remove · Person" |
| Remove · Background | "Remove · Background" |
| Remove · both | "Remove · Person and background" |

### LOOK-COPY-06
- "Show skeleton"
- "Blur person" / "Blur background"
- "Remove person" / "Remove background"

These are switches, so their on or off state is read out with them.

### LOOK-PERF-01
- Pose detection keeps its own frames, queue and rate.
- The segmenter runs on another queue and model. It aims for at least 15 masks a second and drops frames when
  behind; fail closed covers any gap.
- The compositor draws at the camera's frame rate, using the newest mask at or before each frame's timestamp.
- Rep counting at today's fps on the slowest supported phones (Samsung A56/F55/M55, 3 GB A12 iPhones) is the gate.
  If a look can't hold it, that is a blocker to report, not something to work around silently.

## Out of scope / deferred
- Changing the look after the workout (on Preview), which would need the unprocessed footage kept (DECISION LOOK-D5).
- A user-chosen removed-background colour or image, and a blur strength slider.
- The general post camera (Compose), the avatar mode lab, and the burned-in badge and HUD.
- What to do on a phone that can't hold LOOK-PERF-01. Decide after measuring on devices.

## Changelog
- v1 (2026-12-13): initial spec. Decisions LOOK-D1…D10 from the user's answers and the options page pick (B).
- v3 (2026-12-15): after tester reports (whole-screen blur or dark during reps, the person vanishing for a moment).
  MODIFIED LOOK-DATA-03 and LOOK-RULE-10 (late masks up to 300 ms reused, widened; DECISION LOOK-D17) and LOOK-RULE-09
  (only fresh masks teach the plate). The pose model's own mask was tried the same day (LOOK-D16) and reverted after
  the iOS device test: pose lagged and counting suffered. The separate segmenters stay (LOOK-D9).
- v2 (2026-12-14): the popover becomes the strip (option C, with the wand; LOOK-D14): MODIFIED LOOK-RULE-12, LOOK-UI-02,
  LOOK-UI-03, LOOK-UI-04, LOOK-COPY-01, LOOK-COPY-03, LOOK-COPY-04; ADDED LOOK-UI-06. Settings entry (LOOK-D15): ADDED
  LOOK-SET-01…03, LOOK-COPY-07, LOOK-COPY-08.
