# MBA Tournaments — TEST 11.60 candidate, 25-12-2026

Base: TEST main ed4a4f29ffe7d9c50045e8ade2efd767d2c93aa9 / v1159-import-test.html.
Production reference (read-only): 7ce7361f4ccefe61b44f1717e6b8b1eabbd36423 / V11.52.
**No production code, Firebase project, old public Production URL, QR, or tournament data is changed.**

## Candidate additions
- Player Draft List inside existing Players/registration view for Super Admin only, keeping existing registration, teams, category creation, draw, finance, and scoring controls.
- Drafts are stored separately at `v3/playerDraftsV1160/{tid}` with admin-only Rules candidate. Never project unconfirmed names to guest or scoped users. No draft name enters the active roster, payment or drawing workflow before category save. Import from the selected previous tournament, names only; duplicates normalised and skipped.
- Category selector uses current MBA pool letters, including I/J and newly added pools through Z (existing 13 paired category cap). Existing distinct four-team league model is not enlarged in this release. Confirmed names/categories may be edited and confirmed players archived/deleted, subject to existing draw, score, and assignment safety guards. Clear Draft excludes confirmed and pending promotions.
- Category save reserves the draft records, then uses the existing guarded tournament transaction with stable IDs, then removes promoted draft rows. If the roster write or cleanup is interrupted, retry Save Categories. Pending records remain protected. A pending claim whose category is removed/locked must be resolved before retry; no implicit draw/score deletion.
- HD PNG pages, A4 PDF, native file share (including WhatsApp when available), download fallback. Official original PNG logo only; export includes actual saved categories, not unsaved selections. Sharing drafts asks first.
- Match timing display uses the existing V11.56 trusted event fields, showing Start/Finish/Duration or Elapsed with dashes where no genuine measurement exists. Timing visibility permissions remain per role; no historical start times are invented. Clock uses India time, 12-hour.
- Copies exact existing Production versioned logo icon assets to TEST, without modifying Production. New TEST-only manifest and guest route keep older TEST page/manifest and Production URL/QR unchanged.

## Local checks
- 29 core assertions passed (import duplicate skip, I/J selection/roster, protection, edits, archive).
- 10 transaction/retry assertions passed with mocked Firebase (reservation, interrupted roster/cleanup, stale update).
- 11 existing timing-core assertions passed.
- Full candidate JS syntax checked. Browser test harness is prepared; the local Chromium executable is missing, so real browser/PDF/PNG rendering checks remain pending. Do not count these as passed.
- Real Firebase, role permissions, remote source tournament names, export on Android, and actual match timer NOT verified. The hosted TEST 11.60 sign-in page loaded in the cloud browser, showing the official MBA logo. No authenticated Super Admin flow has been verified.

## Firebase TEST deployment gate (do not apply blindly)
1. Obtain authorised Firebase access; read the actual TEST RTDB Rules and privately back them up. Check ancestor read/write grants (which cannot be revoked by child rules); verify signed-in viewers, guest, admin, umpire, revoked/held users and cross-tournament clients cannot read/write private draft names. Compare actual Super Admin predicates to the draft fragment. No existing Rules may be replaced wholesale.
2. Merge only reviewed `draft-rules.fragment.json` under existing `rules.v3` in TEST. Merge the existing separately reviewed `timing-v1156/rules.fragment.json` only after verifying current scope and guest feature predicates and emulator read/write tests.
3. Deploy existing trusted TEST timing trigger only to `mba-tournaments-v2-test` after checking Firebase Functions/billing status and explicit billing approval if upgrade required. First committed LIVE scoring record starts timer; LIVE-to-final finishes. Manual final entry without a recorded start has no invented time. Re-test score edit, scoring transfer, undo, clear, concurrent/reordered events, and permission visibility.
4. Use a disposable TEST league: import prior names, add I/J, save categories, edit/delete, clear, report and native share; confirm historical tournament data/finance intact. Check current TEST browser and Android. Do not create a duplicate of the user's actual 6th league.
5. Only after all checks, back up current Production and review the source/rules/Functions changes against actual Production. Obtain explicit Production approval. Preserve same public URL/QR and all production data. No production deployment is authorised by this candidate.

## Rebuild
From repository root, copy v1159-import-test.html into draft-v1160/base.html, run python draft-v1160/build.py, and copy generated v1160-draft-timing-test.html to repository root. Run node draft-v1160/test-core.cjs and node draft-v1160/test-integration.cjs. Browser harness uses local mocked data, never live Firebase.
