# Full Body results: decisions

| # | Date | Decision | Why |
|---|------|----------|-----|
| FBR-D1 | 2026-12-06 | A run left with ✕ shows the neutral "Incomplete" card (option 3) instead of the grey hero with stars | The user's report ("donot show 1 star, make that incomplete") and pick from `full-body-incomplete-options.html` |
| FBR-D2 | 2026-12-06 | "Complete" = the session ran start to end; reps don't need to meet their targets | The user: "Complete means shouldn't meet all the rep but session should be start to end" |
| FBR-D3 | 2026-12-06 | The app still saves the run as `ENDED` (the server still scores it); only the app stops showing stars for it | The backend contract is frozen; `ENDED` runs are private and never shown with stars elsewhere |

## FBR-D4 · Share is never disabled; the Preview waits instead (2026-12-07)
- **Ask:** "share btn should be immediately enable" — it waited ~1 s, faded with a spinner, while the video file was
  written (a 0.5 s filming tail, then the phone finishing the file; longer after a long routine).
- **Pick:** "Open preview, show 'Preparing'", then option 3 "Workout card" on
  `docs/screens/workout/full-body-share-preparing-options.html`.
- **Android:** the waiting card and the no-video state are their own small screen with the Preview's chrome, not a slot
  in the shared `ComposePreviewScreen` (899 lines, also the general post flow and the AI workout); it hands over to
  that screen the moment the video lands. iOS uses a slot in its shared `WorkoutPreviewView` (the AI workout keeps
  its spinner). Same look on both.

