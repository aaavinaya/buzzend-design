# Profile setup meter — decision log

Contract decisions and platform divergences, each referencing the requirement ID(s) it affects.

---

### SETUP-UI-01 — Home "Get started" became the meter's Home row
**Decision (contract):** the old 4-row Home checklist (account, first workout, step goal, challenge) is replaced
by the Home view of the 8-step meter, so there is one list and one count everywhere. Its four rules are reused
unchanged (SETUP-RULE-01). Accepted cost: established users who had finished the old 4 rows see the row again
until 8 of 8 or they dismiss it. Status on both: MATCH.

### SETUP-UI-01..04 — v2 restyle (design set H1 · S1 · P1 · L1)
**Decision (contract):** after device review, v1's surfaces were too heavy (a tall Home card and a second filled
orange button on Profile, a translucent bar that made the Settings header taller). v2 uses one quiet "row"
language — count, next step, chevron — and keeps the only action buttons inside the checklist sheet. Options
compared: https://claude.ai/artifact/FpBh5bjMpXPd96NPQ41AMy. Status on both: MATCH.

### SETUP-RULE-01 — stepTracking differs by platform (accepted)
**Divergence (mechanism, not behaviour):** iOS reads HealthKit step-read status (Health unavailable counts as
done); Android checks the activity-recognition permission. Both mean "the app can count your steps". MATCH.

### SETUP-RULE-01 — joinChallenge account latch
**Decision (contract):** outside Home only the OWNED challenge count is known, so Home latches `challengeJoined`
whenever its rule is true; Profile and Settings read the latch. Wiped on logout with the other account flags.
