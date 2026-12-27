# Build Note — 2026-12-27 — Guide buyer box: emailed PDF, no Academy login

**Owner ruling:** Manar approved Dec 27, 2026, ~5:35 PM EST (voice call). The standalone Guide buyer box must say plainly that buying the Guide alone means an emailed, downloadable, printable PDF — no access to it inside the Academy, no login.

## Change

`public/index.html`, bonus-card `id="bonus-guide"` ("BONUS: Just want the full SAT downloadable/printable PDF guide?"), intro paragraph. Existing text kept unchanged; one sentence appended:

> "The complete printable Guide on its own — a PDF guide, emailed to you, yours to keep. Print it, or keep it on your phone. **Guide only — emailed to you as a PDF. No Academy login, nothing to sign into.**"

## Checkout copy checked — NOT changed (wording differs, already states the point)

The same "what you get" description for the standalone Guide appears elsewhere with different wording that already makes the email-only / no-Academy point, so the sentence was not forced in:

- `server-src/checkout-actions.ts` (Guide-only fine print): "The complete Guide PDF is emailed to you after checkout; it is not delivered through the Academy."
- `public/fold/fold.js` (Guide checkout): "One-time payment. The complete Guide PDF is emailed to you after checkout." and "…it does not unlock the Academy. Payment is through secure Stripe Checkout…"
- `public/index.html` (Guide checkout dialog sub-line): "One-time · a PDF guide, emailed to you. Yours to keep."

## Not deployed

Website deploys are manual on Render; the parent runs the deploy.
