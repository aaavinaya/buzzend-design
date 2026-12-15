---
feature: camera-look
platform: ios
spec_version: 3
last_updated: 2026-12-15
---

# Camera look — iOS conformance

How this platform implements each SPEC requirement. One row per SPEC ID, same order.

## Conformance

> Status: `MATCH` (per spec) · `DIVERGE` (must have a decisions.md entry) ·
> `TODO` (blocks the commit gate) · `NA` (explain). Keep the columns exactly as below.

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| LOOK-DATA-01 | MATCH | `CameraLook` (Features/AIWorkout/Domain/CameraLook.swift): mode + `noneSkeleton` + `blur` / `remove` `Areas` |
| LOOK-DATA-02 | MATCH | `CameraLookStore` → `AccountPreferences.cameraLook` (JSON; wiped by `clearAll` on sign-out); one `CameraLookModel` per camera screen reads it, both screens share it; never sent |
| LOOK-DATA-03 | MATCH | `CameraLookSpec` (σ 4 % / 8 %, #0A0F12, dilate 1.5 % only when the person is hidden, feather 0.5 %, fresh 150 ms / late 300 ms + 1.5 % late widening, 20 %); `CameraLookSpec.maskUse` (test `aLateMaskIsStillUsedUpTo300msAndNeverPastIt`); used by `CameraLookCompositor.fullFrameMask` (v3) |
| LOOK-RULE-01 | MATCH | `CameraLook.default`; missing / unreadable / damaged JSON → default (`CameraLookStoreTests`) |
| LOOK-RULE-02 | MATCH | `CameraLook.selecting` (`firstBlur` / `firstRemove`); each mode keeps its own `Areas` |
| LOOK-RULE-03 | MATCH | `CameraLook.toggling` → `.refused`; `CameraLookModel.toggle` shakes the switch + `CameraLookRefusalPill` |
| LOOK-RULE-04 | MATCH | `skeletonShown`; drawn by `CameraLookCompositor.drawSkeleton` whenever a pose is tracked (`lookPipeline.latestPose`) |
| LOOK-RULE-05 | MATCH | `personFill` / `backgroundFill` → `CameraLookCompositor.composite` (CIBlendWithMask over Vision's mask) |
| LOOK-RULE-06 | MATCH | Non-plain: the ONE processed CMSampleBuffer is appended to the writer and enqueued to the display layer (`CameraLookPipeline.process`, `CameraController.deliverToClip`); a dropped / failed frame is never replaced by the raw one. Plain: raw path unchanged. The old SwiftUI `PoseOverlayView` is gone (skeleton is in the frames) |
| LOOK-RULE-07 | MATCH | `captureOutput` still feeds MediaPipe the untouched camera buffer; the compositor only reads it; landmarker options untouched |
| LOOK-RULE-08 | MATCH | `CameraController.setLook` (sessionQueue, next frame); no pause, no writer restart. `appendToRecording` drops a frame older than the last written one, so a switch can never make the writer fail |
| LOOK-RULE-09 | MATCH | `CameraLookCompositor.rebuiltBackground`: plate + seen (¼ res) ping-pong, learns only from a fresh mask (≤ 150 ms) that found a person — a late mask is passed as nil (v3) — 100 % first time then 20 %; never-seen = σ 8 %. Resets: flip (`flipCamera`), size change (orientation), a > 0.5 s frame gap (background), Full Body `resumeFromBackground` (`resetLookPlate`), leaving Remove · Person |
| LOOK-RULE-10 | MATCH | `failClosedFill`; no mask, a newest mask > 300 ms old, an empty newest mask (< 0.2 % person) or one from the other orientation → whole frame. 150–300 ms → used, widened (`CameraLookPipeline.process` → `render(maskLate:)`, v3, LOOK-D17) |
| LOOK-RULE-11 | MATCH | Rest card, HUD burn-in (`FullBodyClipCompositor`) and the rep badge (`VideoTranscoder`) untouched; they run on the processed clip |
| LOOK-RULE-12 | MATCH | `CameraLookModel.showsDot` (look not default AND strip closed) → `CameraLookWandButton` (`CameraLookModelTests`) |
| LOOK-UI-01 | MATCH | AI: `WorkoutViewfinderView.toolRail` last item in setup + counting; Full Body: `FullBodyRail.tools` setup `[.flip, .music, .look]`, exercise `[.music, .look]`, rest `[.music]` (`FullBodyV9Tests`) |
| LOOK-UI-02 | MATCH | `CameraLookStrip` (segments + chips, design values). AI set-up: `WorkoutViewfinderView.setupHUD` hides the camera hint and Start anyway while `cameraLook.isOpen`, framing advice stays above the strip; counting: above the demo hint and Finish. Full Body set-up: `WorkoutSetupHUD(cameraLook:)` (same rule); exercise: `FullBodySessionView.lookStripDuringSet` at the bottom (no Finish mid-set; live only, not in the clip's HUD). Only the wand toggles it; no tap-outside layer; nothing pauses |
| LOOK-UI-03 | MATCH | `CameraLookModel.enter(_:)`: AI `lookStage(phase)` (countdown → closed), Full Body `lookStage` on every `RailPhase` move (count-in, each set, rest, finish) and when the wand leaves the rail; quit card, demo, music sheet and setup tips close it. During a set `armAutoHide` closes it 3.5 s after the last tap on the wand, a segment or a chip (`CameraLookModelTests`) |
| LOOK-UI-04 | MATCH | `rail.cancelHide()` while `cameraLook.isOpen`; `showChrome` / `railAutoHides` never start the clock while open; it restarts on close |
| LOOK-UI-05 | MATCH | `BZIcon.wand / .ban / .droplet / .eraser / .user / .image / .personStanding`; ban, droplet, eraser added to `Assets.xcassets/Icons` |
| LOOK-UI-06 | MATCH | `enter(.setUp)` on appear (unless the first-time tips are up), when the tips close in set-up, and on every move back to set-up; Full Body not while the first-up line has the screen. Counting/exercise enter `.exercising` (closed) |
| LOOK-COPY-01 | MATCH | `CameraLookCopy.title`: wand long-press label + a11y label, Settings row and page title |
| LOOK-COPY-02 | MATCH | `CameraLookCopy.segment` |
| LOOK-COPY-03 | MATCH | `CameraLookCopy.skeletonChip / person / background` on the strip; `showSkeleton / person / background` on the Settings page |
| LOOK-COPY-04 | MATCH | `CameraLookCopy.note`, on the Settings page only (`CameraLookSettingsView.footnote`) |
| LOOK-COPY-05 | MATCH | `CameraLookCopy.pickOne` (pill + VoiceOver announcement) |
| LOOK-COPY-06 | MATCH | `CameraLookCopy.accessibilityLabel` on the strip's chips (`.isToggle` trait + On/Off value). The Settings page uses the system switch rows, read as "Person" / "Background" under the "WHAT TO BLUR" / "WHAT TO REMOVE" header |
| LOOK-COPY-07 | MATCH | `CameraLookCopy.summary` (`CameraLookCopyTests.theSettingsSummaryNamesTheLook`) |
| LOOK-COPY-08 | MATCH | `CameraLookCopy.lookHeader`, `switchesHeader(_:)` (None → no header) |
| LOOK-SET-01 | MATCH | `SettingsLayout`: Workout = `[.voiceCoaching, .workoutMusic, .cameraLook]` (`SettingsAutoPostTests`); `SettingsView` row: wand icon, blue tint, subtitle `SettingsViewModel.cameraLookSummary`, opens `SettingsRoute.cameraLook` |
| LOOK-SET-02 | MATCH | `CameraLookSettingsView`: `SettingsSection` "LOOK" with the three mode rows (icon tile, check on the current one), the mode's `SettingsToggleRow`s, the note footnote. Same `CameraLookModel` rules; a refused switch is rebuilt so it snaps back on, with a haptic + VoiceOver line (`CameraLookFeedback`) and the footnote showing "Pick Person or Background" in the danger colour for 1.6 s |
| LOOK-SET-03 | MATCH | `CameraLookSetting.shared`: one `@Observable` copy both doors read and write (the `WorkoutMusicSetting` pattern); each door calls `refresh()` when it opens so a new account never sees the last one's look (`CameraLookModelTests.theCameraAndSettingsShareOneLook`, `aDoorReadsTheStoreAgainWhenItOpens`) |
| LOOK-EDGE-01 | MATCH | Flip resets plate + masks; everything is drawn in the data-output frame, which is already mirrored like the preview, so screen and clip line up |
| LOOK-EDGE-02 | MATCH | > 0.5 s gap between frames resets the plate (both screens); Full Body also resets in `resumeFromBackground` |
| LOOK-EDGE-03 | MATCH | A size change remakes the pools and resets the plate; masks of the other orientation are refused; the display layer turns the frames by preview angle − capture angle so they sit like the preview when the phone is turned against the locked screen (`lookDisplayRotation`, device check) |
| LOOK-EDGE-04 | MATCH | Per-frame look; earlier frames are already written |
| LOOK-PERF-01 | MATCH | Compositor on its own queue (latest frame only), Vision on another (latest only, fed a ½-size copy so camera buffers are never held); MediaPipe is fed first and never waits. Masks/s and rep fps on an A12 = device check |
| LOOK-PERF-02 | MATCH | `CameraLookPipeline.isActive` false → raw append exactly as before, display layer hidden, no compositor, no segmenter |
| LOOK-PERF-03 | MATCH | iOS: Vision `VNGeneratePersonSegmentationRequest` (.balanced, VNSequenceRequestHandler) in `PersonSegmenter` |
| LOOK-PERF-04 | MATCH | All in memory; `CameraController.stop` → `lookPipeline.teardown()` drops the compositor (CIContext, pools, plate) and the segmenter |

## Notes
- Implemented 2026-12-13 on branch `feat/camera-look` (build + build-for-testing green; unit tests `BuzzendTests/AIWorkout/CameraLookTests.swift`). Pixels, timing and the A12 gate are device checks (test-matrix.md); iOS is build-only here.
- Behaviour change from today (DECISION LOOK-D8): the live skeleton is OFF by default; the old SwiftUI overlay is removed.
- v2 (2026-12-14): the popover became the strip (LOOK-D14) and Settings → Workout → Camera look was added (LOOK-D15). Build, build-for-testing, SwiftLint and the verify hook green.
- v3 (2026-12-15): late masks reused up to 300 ms, widened (LOOK-D17); plate learns only from fresh masks. The pose-model mask (LOOK-D16) was tried and reverted the same day after the device test (pose lag); Vision `PersonSegmenter` stays. build-for-testing green, SwiftLint clean on the changed files. The grace itself is a device check (test-matrix #24, #25).
