# Build note — Dec 30, 2026 (~4:58 AM): fourth plan "All In" — $299/year — added everywhere

Owner ruling (Dec 30, 2026, ~4:58 AM, after the pricing discussion): "Let's roll the one year 299 plan All In and add to check out." This REVERSES the Dec 20, 2026 ruling that kept the year plan off public surfaces. The name "All In" is Muse's suggestion, adopted in her ruling. Math: $299/12 = ≈$25/month · Save 49% vs $49 monthly ($588/yr). "Best value" badge moves from Locked In to All In (cheapest per month) — flagged to the owner in the ruling discussion before she ruled.

## Website (this repo) — changed

- `public/fold/fold.js`
  - JOIN_PLANS (/join picker): annual unhidden and repriced — { label "All In", price "$299", sub "Every 12 months · ≈ $25/month · Save 49%", detail "$299 every 12 months", badge "Best value" }. Semiannual (Locked In) loses the badge, nothing else changes. Locked In remains the pre-selected default.
  - PLANS (checkout modal): annual → label "All In", amount 29900, per "$299 every 12 months", hidden flag removed. Modal title now resolves to "SAT Math Academy — All In · $299 every 12 months".
  - Comments updated to record the reversal (Dec 20 hide → Dec 30 unhide at $299).
- `public/fold/fold.css`: badge comment updated (All In row now). No style change.
- `server-src/checkout-actions.ts`: ACADEMY_PLANS.annual → { amount: 29900, months: 12, label: "All In" }.
- `public/index.html`: terms prose swept — plan list now "$49 monthly, $119 every three months, $199 every six months, or $299 every twelve months" (cancellation/renewal paragraph and the no-refunds paragraph).

## Academy app (separate repo, same ruling)

Upgrade-page plan cards + trial-claim Step 2 picker get the same fourth plan and badge move; handled and verified in the academy repo with its own build note (BUILD-NOTE-2026-12-30-all-in-plan.md there).

## Deploy + live verification (Dec 30, 2026, ~5:00 AM)

Manual deploy dep-dcqdc3g8v5cc738s1nj0 of ecc67a2, live 05:00:28 EST (auto-deploy again did not fire on the push). Verified live: /join picker shows four rows — Kick Start $49 · Momentum $119 · Locked In $199 · All In $299 ("Every 12 months · ≈ $25/month · Save 49%") — BEST VALUE badge on All In only; Locked In pre-selected ("You pay $199 today. It renews automatically every 6 months at $199"); selecting All In gives "You pay $299 today. It renews automatically every 12 months at $299 until you cancel." Terms page carries "or $299 every twelve months." Note: the homepage has no Academy checkout modal (Join buttons route to /join; the only homepage modal is the Guide's) — the /join inline checkout is the Academy checkout surface, and it resolves All In correctly.

## Addendum — badge split (owner ruling Dec 30, 2026, ~5:04 AM)

Locked In carries a **"Recommended"** badge (it is the pre-selected default — the badge explains why it's picked); All In keeps **"Best value"** (cheapest per month). One badge each, two different true claims. Applied to the /join picker here and sent to the Academy-side change (upgrade cards + trial picker) in the same pass.

## Still owed (unchanged by this note)

- Stripe products do not exist yet; at the Stripe sitting, create FOUR products: Kick Start · Momentum · Locked In · All In.
- Checkout takes no payments until Stripe is wired (unchanged).
