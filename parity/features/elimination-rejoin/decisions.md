# Rejoin after leaving — decision log

### REJOIN-API-02 — one join path (members by id) for every rejoin
**Decision (contract):** the brief allows `POST …/members` or `POST …/join-requests`. The server's members-by-id path
checks for a rejoin before access level and approval (`MemberServiceImpl.joinPublicChallenge`), so both apps always
use it for Rejoin, whatever the challenge's access or approval setting. Status on both: MATCH.

### REJOIN-UI-01 — an invite link never rejoins on its own
**Decision (contract):** the server drops a WITHDRAWN member's role, so an invite link would otherwise treat them as a
new joiner and (iOS) redeem the code automatically, putting them back in without a tap. The screen waits for the
Elimination summary and, for a WITHDRAWN caller, shows the Rejoin button instead. Status on both: MATCH.

### REJOIN-EDGE-02 — a "full" refusal on Rejoin keeps the Rejoin button
**Decision (contract):** for anyone else a 409 "full" switches the button to the disabled "Challenge full". For a
leaver the spec keeps Rejoin (a place may free up); the server's message explains the refusal. Status on both: MATCH.
