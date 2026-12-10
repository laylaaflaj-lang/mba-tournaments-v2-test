# MBA MASTER TEST 11.26 RC

Based on 11.25. Compact account bar, name/email, bold role, Copy ID, Logout, User Activity and saved-user presence metadata. Original controls, scoring, fixtures and finance retained. No deployed Firebase rules changed.

`activity-rules-test11-26.fragment.json` is a PARTIAL fragment for `rules.v3` in TEST only. Do not replace full rules. Back up and inspect current ancestor grants and super-admin predicate; validate in emulator before merging. No production use. Activity is unavailable until permissions are enabled. Authentication metadata lastSignInTime is client-reported, not an audit record. Unknown means not recorded. Heartbeat 30s, TTL 110s. Test both devices, background, reconnect, logout, multiple sessions, permission denial, saved form preservation and original controls. Browser, Firebase rules and Pages checks pending.
