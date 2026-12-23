# Build note — Guide v8 on the site + delivery wired (Dec 22, 2026)

On Manar's explicit deploy go (Dec 22, 2026, ~7:05 PM EST: "Deploy it. Put
it in the site. Put everything on the site."):

## Guide v8 is the Guide the site holds
- Guide v8 (released Dec 22 as the Guide of record; 159 pages, 254 worked
  examples, 323 practice problems, 59 concepts) copied byte-for-byte
  (md5 11e5d0a0628b079ef08b74a7a8b1b1fc) to `assets/guide.pdf`.
- It lives ONLY in server-side `assets/` (shipped in the Docker image via
  the existing `COPY assets` line). It was NOT placed in `public/`, and the
  server serves only `public/` — verified locally: GET /assets/guide.pdf
  returns the SPA fallback HTML (text/html), not PDF bytes. No public URL
  gives the paid Guide away.

## /guide + Guide-content copy updated to v8's real numbers
The Guide is a fixed document, so its own contents are stated exactly:
235 -> 254 worked examples, 295 -> 323 practice questions/problems,
140-page -> 159-page. Spots: public/index.html (value-stack Guide panel,
both what-you-get checklists, join BONUS line) and public/fold/fold.js
(guide view description). Page content/format otherwise untouched. (Public
question-bank counts stay rounded per her ruling: "2,000+", "35+".)

## Delivery wired (the Dec 20 BLOCKER is resolved)
- Migration 0013: `email_deliveries.attach_guide` column.
- schema.ts + the checkout-actions.ts mirror table: `attachGuide` added.
- worker.ts: `buildMime` gains an attachGuide flag; a guide_delivery row
  goes out in the branded format with assets/guide.pdf attached as
  "The Complete SAT Math Concepts & Formulas Guide.pdf". The free summary
  is never attached to a guide_delivery (verified).
- checkout-actions.ts `queueReceiptEmail`: every Guide purchase
  (guide-only and guide+academy) now also queues a `guide_delivery` email —
  subject "Here's your full guide", PDF attached, contents explained, the
  Academy invitation line (invitation only; no Academy access granted),
  one recommendation (the free assessment).
- actions.ts: "guide_delivery" added to CUSTOMER_FACING_KINDS;
  getEmailDelivery exposes attachGuide; dispatch instructions cover it.

## Verified locally (scratch DB + local server)
- Migration applies; attach_guide column present.
- guide_delivery insert + worker MIME: guide filename + real v8 PDF
  payload present, sheet NOT attached, plain receipts unaffected.
- Served /guide and / show 254 / 323 / 159-page, zero stale 235/295/140;
  homepage shows "2,000+" / "35+", zero "2,182"; fold.css carries the
  --text alias (assessment exhibit fix, commit 618de2d).

## Still true
- Checkout cannot sell the Guide (or anything) until Stripe is connected:
  STRIPE_SECRET_KEY is unset, so no purchase can complete and no
  guide_delivery can be triggered by a real order yet. The wiring is live
  and waiting on the keys sitting.
- The Academy's "Full Guide" is the on-site per-concept chapters
  (guide_body), explicitly "not a download" — there is no Guide-PDF
  resource in the Academy to repoint, so none was invented.
