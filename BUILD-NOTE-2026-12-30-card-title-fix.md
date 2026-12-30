# Build Note — Dec 30, 2026: Card title fix ("— Self-paced" removed)

**Owner ruling:** Dec 30, 2026, ~3:01 AM ET. Manar saw the refined card live
(commit 28c7bcc) and didn't like "Self-paced" at title size: "Do we have to
include self-paced?… Can we get rid of it?"

## Change (this card's title only)

- `public/index.html` line 162:
  - Before: `<p class="pc-title">SAT Math Academy — Self-paced</p>`
  - After: `<p class="pc-title">SAT Math Academy</p>`
- Nothing else touched. Title size unchanged (36px desktop / 30px phone).
  Final card: "SAT Math Academy" / "Starting at $49 monthly" / [Join the Academy].

## Scope guard

"Self-paced" was NOT swept anywhere else. Other instances remain in place
(meta descriptions in index.html + fold.js, assessment-section prose,
checklist item, three FAQ answers, terms paragraph) — reported to the owner,
not changed; she has not ruled on them.

## Verification (local renders of repo/public/)

Script: `render-tools/verify-card-title-fix-dec30.js` — all markers PASS:
- TITLE_OK: PASS (title exactly "SAT Math Academy" at both widths)
- NO_WRAP_390_OK: PASS (phone title now 1 line; it wrapped to 2 lines before)
- PRICE_LINE_OK: PASS ("Starting at $49 monthly" unchanged)
- BUTTON_OK: PASS ("Join the Academy" → /join; card children unchanged)
- Card height: 181px desktop (unchanged) / 175px phone (was 209px with the wrap)

Screenshots:
- `render-tools/card-title-fix-desktop-1280-dec30.png`
- `render-tools/card-title-fix-phone-390-dec30.png`

## Deploy

Site auto-deploy was switched ON earlier tonight — this push self-deploys.
Live verification follows the push (curl https://outscoremath.com/).
