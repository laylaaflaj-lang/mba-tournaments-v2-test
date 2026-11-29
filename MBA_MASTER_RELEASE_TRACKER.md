# MBA Tournaments — V7.6 Release Candidate / Master Tracker

Date: 25 November 2026 (IST)
Owner-approved baseline: V7.5.9 TEST. User accepted the current test phase and requested consolidation and the next release.
Snapshot: 46ba0c094f5da6ada6f1d67196f4e8aacd81250d
App blob: 1fbda0d17b99eff2a2ddaa0eea50601db5975d6c
Release branch: release-v7.6-rc
App path: v7/index.html
Current live TEST URL: https://laylaaflaj-lang.github.io/mba-tournaments-v2-test/v7/?v=759
This is a frozen candidate, not a Production deployment. The app retains the TEST Firebase configuration. Do not point Production at TEST or copy TEST records into Production.

## Status definitions
- ACCEPTED: user accepted the current test phase or explicitly reported a specific screen working.
- CODE: source contains the feature; this is not an end-to-end pass.
- VERIFY: needs actual deployment, role/device, data or security verification.
- BACKLOG: scope is not completed or not established by the inspected source.

## 1. Consolidated scope
| Workstream | Current state | Evidence / next step |
|---|---|---|
| Tournament creation, editing, protected deletion | CODE / ACCEPTED baseline | Quick Create, Singles, Doubles, 80+, 90+, 100+, custom, Keralaotsavam; protected results and confirmation |
| Formats and fixtures | CODE | League, knockout, combined where supported, automatic/manual draws, BYE, re-entry; verify representative fixtures and no duplicates |
| Player and team registration | CODE / specific save screen observed | Easy Registration, recent list, edit/delete, status/hold/restore, age eligibility and override; private mobile |
| Fee and finance | CODE | Paid/partial/unpaid, pair vs individual fee, balance, collection by committee, edit/delete committee, expense correction; reconcile real test totals |
| Committee member dropdown | ACCEPTED | User reported dropdown available; save and persistence per role still to verify separately |
| Roles and permissions | CODE / specific save screen observed | Google/email login, Super Admin, role presets, tournament View/Edit, bulk grant/revoke/delete, mobileRead, print permissions |
| Private mobile | CODE / VERIFY | Super Admin edit; delegated reads target only mobile leaf. Live TEST rules and access/revocation verification outstanding |
| Live scoring and result | CODE | Umpire score, final save, correction/delete, winner-only, points/rankings; viewer-only live mode; verify all roles and multi-device conflicts |
| Scoring rules | CODE | Configurable target, cap, win-by-two and league points; confirm custom settings in all intended formats |
| Save dialog system | CODE / specific screens accepted | User confirmed permission and registration dialog. Shared mutation path covers tournament, fixture, result and several edits. Not every finance/direct write is standardized |
| Royal share cards | CODE / accepted current baseline | Score and registration PNG, 1080 px width, saved team Share Card, native sharing with download fallback, contact/payment opt-in |
| Print/share reports | CODE / VERIFY | A4 and report sharing code present; verify PDF/PNG and Android/WhatsApp output |
| Mobile UI/PWA | CODE | Responsive layouts, install shell, manifest, service worker, offline page, zoom-in control; confirm target Android devices |
| Branding/language/themes | CODE / VERIFY | MBA Tournaments, creator credit, language switch, themes; review consistency including 12-hour AM/PM |
| Notifications/gallery | CODE / VERIFY | In-app notices/gallery code present; verify audience and read rules. Closed-app push is separate backlog |

## 2. Evidence checked in this consolidation
- Approved app source retrieved from GitHub; JavaScript module syntax parsed successfully.
- Release branch created at the exact approved commit, preserving main and previous versions.
- v7/index.html, v7/sw.js, v7/manifest.webmanifest and v7/offline.html retrieved on the candidate branch.
- Source inspection confirmed category, Keralaotsavam, live view, roles, finance, PNG export, sharing, consent options and branding paths.
- Current GitHub installation permits only mba-tournaments-v2-test. Production repository is not authorized.
- User acceptance does not certify every checklist scenario. No new live Firebase Rules publish, browser/WhatsApp test, Production write, or data migration was performed.

## 3. P0 — Production release gates (required)
- [ ] Back up current Production GitHub source, Production Firebase data and actual RTDB Rules; record commit, date and hashes. Verify recoverability; do not restore TEST data to Production.
- [ ] Obtain scoped Production repository access for deployment only, and separate Firebase Rules access. Keep TEST unchanged.
- [ ] Compare frozen candidate with existing Production source and configuration; carry over only intended changes. Review all environment IDs, URLs, labels, storage keys, manifest scope and service worker; some legacy Production wording remains in TEST source.
- [ ] Audit actual TEST and Production Rules, including inherited reads/writes, access/permission validation, privateRegistrations mobile leaf, per-tournament assignment, viewer/live restrictions, score transactions and finance access. Never grant broad parent private-data read to mobileRead users. Never relax protections to fix a UI error.
- [ ] Verify with separate Super Admin, authorized Admin, unauthorized Admin, Viewer and scorer accounts: mobileRead ON/OFF, assigned/unassigned event, revoked/inactive account, no parent private read, no delegated mobile write, no public contact leakage, protected roles and bulk edits.
- [ ] Verify test data save/refresh and financial reconciliation: full, partial, unpaid, no fee, doubles pair vs league individual, collector corrections and historical receipts.
- [ ] Regression: create each category, age check/override, Keralaotsavam Quick Tournament, league/KO/manual draw, protected completed results, score edit/delete, winner-only, live scoreboard and standings, two-device conflicts.
- [ ] Verify actual Android PNG files and Share Image / Save PNG, correct names/score, no fabricated score in winner-only, long names, contact/payment toggles default OFF and permission revocation. Check private details before sending to a third party.
- [ ] Verify app install, refresh, cache, login, mobile layout, print and share reports.
- [ ] Stage Production with real Production config and current rules, review diff, obtain release approval before any Production write. Smoke test using a dedicated test tournament or non-destructive steps, record rollback commit. No Firebase migration by default.

## 4. P1 — Finish consistency / useful improvements
- [ ] Standardize remaining direct-save finance, expense, tournament visibility, gallery, private-number and special registration paths to the shared confirmation dialog. Keep point-by-point scoring free of popups.
- [ ] Verify team-card contact data and optional payment metadata after edits; improve share-card access from historical results if needed. Registration cards already accessible from registered team list.
- [ ] Verify score/result history, profile, tournament/category views, print/PDF/PNG reports, champion/semifinal/final colors, multilingual labels, AM/PM and themes across screens; fix remaining legacy wording.
- [ ] Review duplicate checks, age eligibility, fixture rest balancing, late-entry rules and manual adjustments across formats.
- [ ] Add durable release checklist/results and regression automation where feasible; document error, reproduction, role and fix.

## 5. P2 — Deferred / new development
- [ ] Background push notifications (app closed) using Firebase Cloud Messaging, consent, token lifecycle, service worker and trusted send mechanism. In-app notices are not equivalent to push. Confirm audience, cost, and Android/browser behavior.
- [ ] Emergency lock / maintenance mode with safe administrator recovery, only after requirements and permission rules are agreed.
- [ ] Account linking for Google + Email/Password on same UID without losing roles, only if not already reliably supported; test with a disposable account.
- [ ] Review future advanced scoring/standings, reports, and optional format extensions against real tournament requirements rather than adding unrequested changes.
- [ ] Verify backup/restore policy, archival history, and migration compatibility before any production data changes.

## Release sequence
Freeze approved TEST → complete P0 verification → prepare Production-targeted source and rules diff → approval and backups → deploy → smoke test → release record and rollback plan. Do not claim a final Production release until deployment and verification succeed.

## 6. Production preparation — 25 November 2026
- Production repository scoped access verified (push allowed). TEST access retained.
- Production main source backup branch: `backup-before-v7-6-20261125`; index blob `6e74090ebfa3597b720163286d961528a900b38c` verified identical to main.
- Production-targeted code staged on `staging-v7-6-rc` only. App blob `f604f021407c867c11f0f3640f987d167be597b0`; service worker blob `d636b07211a5cfe67c7ff17f2f8c0ede5ecd2b68`.
- Existing Production Firebase configuration copied exactly from existing Production source. TEST project/link references removed; Keralaotsavam QR generated from Production app link. Existing Production manifest and assets preserved. JavaScript syntax and source readback checked; live browser/QR/Firebase behavior not yet verified.
- Production main remains unchanged. No Firebase database/rules changes or data migration made.
- BLOCKED before deployment: obtain actual current Production and TEST RTDB rules, backup Production database privately, audit permissions and verify cross-role behavior. The Production repository has no database.rules.json or firebase.json at its root. GitHub access does not grant Firebase console access.

### Rules review progress — 25 November 2026
- Production data export completed per owner; not independently restored or inspected.
- Production Rules pasted into conversation; complete-looking but exact exported JSON backup still requested.
- TEST Rules exported as a JSON file and parsed successfully. Source review identified missing mobileRead leaf authorization and permission differences between environments; do not replace Production rules wholesale with TEST rules.
- Narrow TEST mobile-read rules draft generated offline; not published and not emulator-verified. Production rules candidate and full cross-role regression remain pending. No production deployment or rules changes.

### Both exported rules received — 25 November 2026
- Exact exported TEST (31,697 bytes) and Production (41,925 bytes) Rules parsed. Four differing shared rule expressions: result write; private registration parent read, entry write, entry validate. TEST-only v2 preserved; Production-only announcements/posters/noticeVisibility/galleryCatalog/galleryPermissions preserved and included in TEST review candidate for parity.
- Two offline V7.6 review candidates prepared: scope-bound mobileRead leaf; private parent super-only; delegated private metadata create only/no phone; existing creator preserved on super edits; scoped active non-viewer score transitions, live ownership/finalization, edit/delete; pair-only or player fee validation. Existing finance ledger rules unchanged. JS expression syntax checked (TEST 76, Production 73), not Firebase compilation.
- Verification ZIP prepared with synthetic-data local emulator tests for both candidates; execution pending (emulator unavailable in current environment). No rules published. No Production code deployment. Actual role/UI regression, backup restoration verification and final release gates remain open.

### Emulator verification — 27 November 2026
- Owner supplied Cloud Shell screenshot at 20:09 IST (terminal 14:39 UTC). Production candidate explicitly reports 40 assertions passed; overall sequential TEST + Production verification script reports EMULATOR CHECKS PASSED and exit code 0. TEST count inferred from the shared 40-assertion loop, not separately visible in screenshot.
- Synthetic rules-engine verification passed. No live Firebase rules or Production code published by this step.
- Next gate: compare currently deployed TEST rules with original TEST backup; preserve a fresh rollback copy, publish only verified TEST candidate, then validate actual app role/scoring/registration/finance workflows. Production remains unchanged pending live TEST regression and release approval.

### TEST rules published — 27 November 2026
- Owner provided Cloud Shell screenshot showing all nine listed SHA256 file checks OK, original TEST rules comparison passed, PUT returned status ok, and readback equality check completed with `SUCCESS: V7.6 TEST Rules Published and Verified`.
- TEST rules only were updated; timestamped TEST rules rollback backup created by command. No production rules or application changes made in this step.
- Next: real TEST app regression with a disposable test tournament, including super/admin/scorer/viewer roles, contact permission grant/revoke, registration/fees and collector, scoring/live/final, score edit/delete. Production release remains gated on these results.

### Live TEST browser evidence — 27 November 2026
- Owner screenshots show eight existing TEST tournaments visible after new rules publication; existing tournament `Test new1` displays saved 21–0 result, correct winner card, Share completed message, and downloaded PNG opened in Windows Photos (1080 × 1095, 461.6 KB).
- Registration card for `Test new1` displays two entrants, mobile number (not reproduced here), INR 500 fee and receipt, INR 0 balance, PAID, collector Askar. Contact/payment include checkboxes visible and checked. Actual opt-out export and non-super authorization not yet verified.
- No evidence of creation of a separate new tournament. Desktop workflow evidence only; actual Android sharing and delegated scorer/registration/mobile read-revoke checks pending. Production unchanged.

### Emulator verification — 29 November 2026 (IST)
- Owner supplied Cloud Shell screenshot showing `MBA_V76_PRODUCTION_Rules_REVIEW.json: 40 assertions passed`, `MBA V7.6 EMULATOR CHECKS PASSED (synthetic data only)`, and exit code 0. Package verify.cjs runs TEST then Production sequentially, so aggregate success indicates both completed. Evidence is owner screenshot, not direct live Firebase inspection.
- Expected permission_denied warnings accompany successful negative authorization tests. No live Rules publication evidenced. Next: compare live TEST rules against original export, back up current rules, publish TEST candidate only if unchanged, then perform real app cross-role smoke tests. Production main and live Rules remain untouched by assistant.

### Live TEST rules readback — 29 November 2026 (IST)
- Guarded publish command stopped before PUT because current TEST Rules differed from original backup (owner screenshot).
- Owner exported current live TEST Rules as MBA_TEST_Current_Rules.json (47,920 bytes). Parsed and recursively compared against MBA_V76_TEST_Rules_REVIEW.json inside the original MBA_V76_Laptop_Ready.zip: exact JSON object equality, zero differences. Canonical SHA-256 (Python sorted keys, compact separators, ASCII default): a6e9c38ca99a8cac1ed07140887f0d5162882c0daf9a965f3847bfed6bab19f6.
- Live TEST rules readback matches emulator-reviewed candidate. No redundant publish needed; timing/actor of previous publication unknown. No live rule write performed in this turn.
- Next gate: real TEST app role/registration/score/PNG smoke checks; then compare fresh Production rules and verify backup before coordinated Production release. Production deployment not performed.

### Real TEST app smoke evidence — 29 November 2026
- Owner supplied 72.6-second Android screen recording (V7.5.9 TEST). Doubles quarterfinal Court 1: N9 & N10 defeated T56 & Hyu 25–23. Point/grid input, undo, win-by-two/cap handling, green live sync indicator, final confirmation and success dialog, result card preview (1080×1095 PNG), bracket advancement and saved fixture score visible. PNG download initiation/open-with chooser visible; actual downloaded image contents and WhatsApp delivery not independently verified. No separate viewer device evidenced.
- Reopening saved result displays 'Super Admin must grant Umpire Edit permission for this saved result.' This is consistent with restricted scorer role, but exact assigned permission flags not shown; authorized edit and delete still need live tests.
- UI observations: saved dialog includes refresh-list note although bracket eventually displays saved result; league quick-setup text is misleading when knockout fixtures already exist. Log as follow-up UI checks, not evidence of data loss.
- Remaining gates: real registration/payment, committee save, authorized edit/delete, mobileRead grant/revoke, separate viewer live-only and share tests. No production deployment or live rules write made by assistant.

### Live View synchronization evidence — 29 November 2026
- Owner supplied 22-second Android screen recording: Test new1, Doubles Court 2 Slot 1, Uh & Ij vs N1 & N2. Live View showed 20–3, then 20–7 after umpire updates, then 21–7, followed by final save dialog and Results displaying 21–7, winner Uh & Ij. Existing Court 1 result 25–23 remained visible. Live Match Scores cleared after finalization. This confirms live view synchronization and result transition in the shown sessions.
- Recording switches between umpire and Live View browser sessions on one Android device; separate-device and independent viewer-account authorization/Exit Live View behavior are not established. Umpire screen shows Super Admin Input Mode BOTH, so this does not independently verify delegated scorer access. PNG preview shown, delivery not verified.
- Remaining release gates: registration/payment, committee save, delegated scorer edit/delete and mobileRead grant/revoke, viewer-account restrictions, actual share delivery; production backup and fresh Rules comparison before release. No production change made.

### Registration and payment smoke test — 29 November 2026
- Owner reports successful completion of the requested Doubles registration test with mobile, paid amount, collector and Save confirmation. Recorded as owner-reported PASS; no independent screenshot or receipt reconciliation supplied in this turn.
- Separate committee member add/edit/delete, delegated mobileRead grant/revoke, delegated scorer correction/deletion, viewer-only account restrictions and actual WhatsApp delivery remain unverified in live app.

### Owner authorized production release — 29 November 2026
- Owner reports registration/payment success and explicitly requests Production release now. Remaining live delegated role/committee/share checks are not independently verified; emulator suite passed.
- Verified Production main still at original index blob 6e74090ebfa3597b720163286d961528a900b38c; backup matches; staged code has exact Production configuration and no TEST project reference. Reviewed TEST/Production rule candidates equal except TEST-only v2; live TEST export equals TEST candidate.
- Final V7.6 labels staged at commit ee9ce22780e9f9d16546a14affa8ed1c07d5a224; main unchanged. Owner must run guarded Production-only Cloud Shell backup, baseline comparison, publish and readback; no direct Firebase access. After successful readback, promote staged app and smoke-test. No Production activation yet.

### Production activation — 29 November 2026
- Owner provided Cloud Shell screenshot showing `SUCCESS: MBA V7.6 PRODUCTION RULES VERIFIED` after guarded backup/publish/readback. Evidence is screenshot, not direct Firebase inspection; a repeated command appears entered below, unnecessary to rerun.
- Production main promoted by non-force fast-forward from 399d2becba38d9876f8911955dedbf35479b0dc5 to ee9ce22780e9f9d16546a14affa8ed1c07d5a224. Main readback confirmed exact commit, index blob debba6e45d49055ec5e72d04aad3f0b59a67a853, SW blob d636b07211a5cfe67c7ff17f2f8c0ede5ecd2b68, VERSION 7.6-production, no TEST project reference. Existing Production config retained; backup branch preserved. TEST main untouched.
- GitHub source release confirmed; public Pages propagation and authenticated Production smoke tests not yet independently verified. Owner accepted release with remaining delegated role, committee and share delivery checks pending. No TEST data migrated.

### Production smoke issues / V7.6.1 hotfix staging — 29 November 2026
- Owner screenshots show Super Admin cloud connected, existing Production tournaments present, tournament scoring-lock message, and Committee PERMISSION_DENIED on existing tournament named TEST (name, not environment proof). Exact live finance config and attempted scoring values unknown.
- Source review found order-sensitive JSON.stringify comparison for tournament score rules (Firebase may omit null cutoff and reorder keys), and committee writes may fail when neither fee field is configured. V7.6.1 app staged on Production hotfix-v7-6-1 at e9ae509516a1635ec6f597e31a73e4f26039114b; syntax and focused score-signature checks pass. Preserve actual completed-result rule locks; committee writes no longer modify fee values. Main unchanged. Proposed narrow config validation permits fee-less committee management while preserving nonnegative fee validation, role/scope controls and existing last-fee requirement. Emulator and guarded live Rules readback pending. No score or payment data changed.
