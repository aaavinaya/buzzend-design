# My Challenges lists: decision log

Contract decisions (product owner, 2026-11-25), each referencing the requirement IDs it affects.

---

### D1 (MYCH-RULE-01), superseded in part by D9 (v2): the header counts everything; See all lists the 60-day window
**Decision:** the profile header "Challenges" stat stays the all-time count. See all lists every challenge in the
existing window: upcoming, running, and completed that ended within 60 days. The two numbers can differ for
long-time users, and that's accepted.

**Why not the alternatives:**
- Listing and opening older challenges would need the backend to lift its 60-day refusal across detail, leaderboard,
  posts and the Elimination boards.
- Changing the header to count only the list would drop the header number for long-time users.

### D2 (MYCH-UI-01, MYCH-COPY-01, MYCH-COPY-03): one count only, in the profile header
**Decision:** every other challenge count goes:
- the See all top-bar number;
- the "· n" on the See all group labels;
- the "Challenges N" on the profile tab.

The prototype's `mc-count` pill on my-challenges is superseded by this. A count beside a list that loads as you
scroll would only count what's loaded so far.

### D3 (MYCH-RULE-02, MYCH-RULE-07, MYCH-RULE-08): load as you scroll, no cap
**Decision:** all three lists load 10 at a time as you reach the end, until the server has no more.
- **Before:** See all loaded every page up front and stopped silently at 300 per group (iOS) / 500 (Android). The
  iOS rail showed only the first 10; the iOS profile tab fetched every page at once.
- **Prototype:** it uses per-section "Show more" buttons. One scroll trigger works here because the sources are
  chained in order (NON_EXPIRED then COMPLETED; ACTIVE then FUTURE on the rail), so only the bottom-most unfinished
  list ever pages.

### D4 (MYCH-RULE-04): search on both apps
**Decision:** Android gets iOS's See all search box (the prototype has it). While a query is typed, the rest loads in
the background, so search covers the whole list.

### D5 (MYCH-RULE-06, MYCH-COPY-04): the profile tab shows no Completed group
**Decision:** both apps show Upcoming and Active only. This was iOS's behaviour; Android drops its Completed group.
A user whose challenges have all ended sees iOS's "Nothing active right now" message.

**Accepted cost:** someone else's completed challenges are no longer visible anywhere. The prototype shows Completed
in the tab, so this departs from it.

### D6 (MYCH-RULE-08): Home rail order
**Decision:** running challenges first, then upcoming. Each group is in server order (newest start first) and is
loaded as two lists (ACTIVE, then FUTURE), so cards never jump as pages arrive.

**Accepted cost:** upcoming is latest-start-first, where iOS showed soonest-first before.

### D7 (MYCH-API-02): remove the backend `activeChallenges` field
**Decision:** no app version reads it (both counted by paging). With the tab count gone, the backend drops the
field and its count query.

### D8 (scope): step 1 is counts and paging only
**Decision:** the other ~50 iOS/Android differences on these three screens (card text and look, error, empty and
loading states, day numbering, refresh behaviour, the Home "See all" rule) are a separate step 2, listed under
"Out of scope" in SPEC.md. The Home "See all" link rule is left as each app has it until then.

### D9 (v2: MYCH-API-03, MYCH-UI-02, MYCH-RULE-09): one completed list, the setting first, older on tap
**What the backend designed:** a Completed *preview* that follows the new setting, plus a See all *archive* with
everything.

**What the apps have:** one completed list, See all's COMPLETED group.

**Decision (2026-11-26):** the group shows the setting's range first. A "Show older challenges" row at its end loads
the rest (ALL). The setting controls the default view, and the full archive is one tap away.

**Rejected:**
- Setting only: no archive.
- Always ALL: the setting would control nothing.

### D10 (v2: MYCH-RULE-09): where the setting lives
Settings → App section, after Units. The design prototype has no screen for it.

### D11 (v2: MYCH-COPY-04): the profile tab's "only finished" peek reads ALL
The peek only decides between "No challenges yet" and "Nothing active right now". ALL keeps it right for someone whose
challenges all ended more than 90 days ago.

### D12 (v3: MYCH-RULE-09 removed, MYCH-API-03 / MYCH-UI-02 modified): no setting behind Completed
**Decision (2026-11-30, backend):** "Challenges expire after" is withdrawn before production. Challenges always
expire 90 days after they end.
- See all's COMPLETED source sends no `completedRange` (90 days).
- "Show older challenges" (ALL) shows at the end for everyone, and search always reads ALL.
- D9's "the setting first" becomes "the 90 days first". D10's Settings place goes to "Posts expire after"
  (parity spec post-expiry).
