# MBA League Fund integration — TEST candidate (11.65 / Shuttle V6 TEST)
No Production repository/default branch, deployment, database, permissions, URL or QR has been altered.
 
## Status
- Tournament base is the verified 11.63 TEST source at branch `v1163-fixed-team-fixtures-test`.
- Shuttle V5 indexed source matched the live V5 label; README still describes V2. The private source candidate is not copied to the public Tournament repository.
- Both app shells have a compact owner-only League Fund panel, with manual/automatic close control on Tournaments, source selection on Shuttle, exact amount Save, round-down, retained balance, IN/OUT, reversible history and archive.
- The underlying isolated HTTP bridge persists commands, debits and credits in one authoritative transaction sequence. It accepts only explicitly supplied synthetic TEST sources and TEST identities. It is NOT a Firebase deployment and cannot operate on live accounts.
- Native schema adapters use exact integer-paise math, handle refunds and corrected/settled expenses, and sum opening cash and native rows; linked entries remain separate to avoid double-counting. Native report / PDF projection is still pending.
- Run `node league-fund-integration/server/test-linked.mjs` from the repo root for two independent authenticated test sessions, request replay, multi-tournament shared Shuttle cash, ₹23 rounding remainder, reverse, and durable restart checks.
- Build the Tournament application source: `python league-fund-integration/build-tournaments.py`. The panel module path is relative to the generated file. It is disabled by default.
 
## Live integration prerequisites
Provision a private independent Shuttle TEST repository and an independent TEST Firebase project; do not use production Firebase or deployed links. Deploy authenticated server-only bridge in authorized TEST infrastructure, with app-specific Firebase ID-token issuer/audience and independently verified Super Admin role. Critical: protect both native ledgers against concurrent spending and changes with server-enforced reservation/locking or a central financial transaction authority; ordinary ledger clients must be unable to clear reservations or alter linked records. The local synthetic service is serialized only within one process and must not be deployed as a multi-instance production service. Implement native database transaction/reconciliation and report/share/PDF projections, including crash recovery and idempotent multi-project events. Only enable the panels after these checks; do not set the enable flag yet. No billing or permission changes without approval.
