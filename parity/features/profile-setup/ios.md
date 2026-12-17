---
feature: profile-setup
platform: ios
spec_version: 2
last_updated: 2026-11-24
---

# Profile setup meter — iOS conformance

## Conformance

| ID | Status | Reference / Notes |
|----|--------|-------------------|
| SETUP-DATA-01 | MATCH | `SetupStep` (Core/Profile/ProfileSetup.swift) |
| SETUP-RULE-01 | MATCH | `ProfileSetupStore.update(from:)` / `refresh()`; Home rules in `HomeSnapshot`; Health via `StepReader.authorizationStatus` |
| SETUP-RULE-02 | MATCH | `SetupProgress.percent` / `nextStep` / `isComplete` |
| SETUP-RULE-03 | MATCH | `ProfileView.profileSetupLine` (isMe, not blocked/brand), `isOfficialAccount` checks on every surface |
| SETUP-RULE-04 | MATCH | `ProfileSetupStore` singleton (ProfileContainer), keyed by uid; fed by `HomeViewModel.phase` |
| SETUP-STATE-01 | MATCH | surfaces render only when `progress != nil`; failed `refresh()` keeps the last value |
| SETUP-EDGE-01 | MATCH | `ProfileSetupFlow` scenePhase `.active` → `refreshDeviceStatus()` |
| SETUP-UI-01 | MATCH | `HomeSetupSection` + `HomeSetupRow` |
| SETUP-UI-02 | MATCH | `SettingsSetupSection` in `SettingsView.sections` (after the update card) |
| SETUP-UI-03 | MATCH | `ProfileSetupLine` inside `ProfileView.card(profile:)` |
| SETUP-UI-04 | MATCH | `SetupChecklistSheet` (remaining rows + `SetupChipFlow` done chips) |
| SETUP-UI-05 | MATCH | `ProfileSetupFlow` + `ProfileSetupViewModel`; shell steps via `SetupNavigator` → `MainTabView` |
| SETUP-COPY-01 | MATCH | `SetupStep.title/shortTitle/subtitle/actionLabel` |
| SETUP-COPY-02 | MATCH | `SetupProgress.stepsLeftText/stepsToGoText/fractionText`; surface strings in ProfileSetupViews.swift |

## Notes
- Views own a `ProfileSetupViewModel`; only ViewModels resolve dependencies (lint rule `no_container_in_views`).
- Step tracking = HealthKit read status; Health unavailable counts as done (decisions.md).
