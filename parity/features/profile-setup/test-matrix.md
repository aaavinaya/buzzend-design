# Profile setup meter — shared device test matrix

Run each case on BOTH iOS and Android; record pass/fail.

| # | Case | Steps | Expected | IDs | iOS | Android |
|---|------|-------|----------|-----|-----|---------|
| 1 | New Google signup | Sign up with Google, keep the photo | Home row shows 2–3/8; photo ticked everywhere | SETUP-RULE-01, SETUP-RULE-04, SETUP-UI-01 | | |
| 2 | Home row tap | Tap the Home row | The next step's flow opens | SETUP-UI-01, SETUP-UI-05 | | |
| 3 | Home ring tap | Tap the ring on the Home row | Checklist sheet opens | SETUP-UI-01, SETUP-UI-04 | | |
| 4 | Home dismiss | Tap ✕ on the Home row | Gone from Home; Settings row and Profile line still shown | SETUP-UI-01, SETUP-UI-02, SETUP-UI-03 | | |
| 5 | Settings row | Open Settings | Orange header unchanged; "YOUR PROFILE" row above Fitness goals with "<N> steps left · <short>" | SETUP-UI-02, SETUP-COPY-02 | | |
| 6 | Profile line | Open own profile | Segment bar + "Profile N of 8 · Next: …" inside the stats card; no extra card or button | SETUP-UI-03 | | |
| 7 | Other profile | Open someone else's profile | No setup line | SETUP-RULE-03 | | |
| 8 | Sheet layout | Open the checklist at 7/8 | "1 step to go"; one step with "Start"; "Done (7)" chips | SETUP-UI-04, SETUP-COPY-01 | | |
| 9 | Step from sheet | Tap "Add" on the photo step | Sheet closes, photo picker opens; after upload the count goes up everywhere | SETUP-UI-04, SETUP-UI-05, SETUP-RULE-04 | | |
| 10 | Permission change | Turn notifications off in system settings, return | Count drops by one; notifications step back in the sheet | SETUP-EDGE-01 | | |
| 11 | Complete | Finish the last step | Home row and Settings row disappear; Profile shows "Profile complete" once, then nothing | SETUP-UI-01, SETUP-UI-02, SETUP-UI-03 | | |
| 12 | Official account | Sign in as the official account | No meter anywhere | SETUP-RULE-03 | | |
