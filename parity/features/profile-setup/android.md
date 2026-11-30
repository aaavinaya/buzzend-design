---
feature: profile-setup
platform: android
spec_version: 2
last_updated: 2026-11-24
---

# Profile setup meter — Android conformance

## Conformance

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| SETUP-DATA-01 | MATCH | `SetupStep` (feature/profile/setup/ProfileSetup.kt) |
| SETUP-RULE-01 | MATCH | `ProfileSetupStore` (updateFromHome / refresh); Home rules in `HomeUiState`; ACTIVITY_RECOGNITION |
| SETUP-RULE-02 | MATCH | `SetupProgress.percent` / `nextStep` / `isComplete` |
| SETUP-RULE-03 | MATCH | ProfileScreen stats card (isOwnProfile, not official/blocked); `isOfficialAccount` on every surface |
| SETUP-RULE-04 | MATCH | `ProfileSetupStore` @Singleton, cleared on logout; fed by `HomeViewModel.observeProfileSetup` |
| SETUP-STATE-01 | MATCH | surfaces render only when progress != null; failed refresh keeps the last value |
| SETUP-EDGE-01 | MATCH | `ProfileSetupHost` LifecycleResumeEffect → refresh / refreshDevice |
| SETUP-UI-01 | MATCH | `GetStartedCard` (HomeScreen `checklist` item) |
| SETUP-UI-02 | MATCH | `SettingsProfileSetupSection` in SettingsScreen (after the update card) |
| SETUP-UI-03 | MATCH | `OwnProfileSetupLine` inside the ProfileScreen stats card |
| SETUP-UI-04 | MATCH | `SetupChecklistSheet` (RemainingStepRow + FlowRow DoneChip) |
| SETUP-UI-05 | MATCH | `ProfileSetupHost` runner; shell steps via `ProfileSetupNavigator` → `MainShell` |
| SETUP-COPY-01 | MATCH | `SetupStep.title/shortTitle/subtitle/actionLabel` |
| SETUP-COPY-02 | MATCH | `SetupProgress.stepsLeftText/stepsToGoText/fractionText`; surface strings in ProfileSetupUi.kt / GetStartedChecklist.kt |

## Notes
- Step tracking = activity-recognition permission (decisions.md).
- `GetStartedCard` keeps its name and signature so HomeScreen wiring is unchanged.
