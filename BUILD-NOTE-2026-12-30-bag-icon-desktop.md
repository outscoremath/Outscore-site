# Header bag icon (desktop only) + nav label "Academy Features" — Dec 30, 2026

Owner ruling (voice call, Dec 30, 2026, ~12:29 AM EST): the header cart icon
looks less professional than UWorld's shopping-bag icon. Approved swapping in
a bag icon — with her standing constraint from the same call that the PHONE
version must not change.

Second ruling, same call (~12:32 AM EST), added to this same pass: the top
nav link label "What's included" becomes "Academy Features".

## What changed

- `public/index.html` — inside the existing `<button id="cart-btn"
  class="icon-btn" aria-label="Open your cart">`: the cart SVG gained
  `class="icon-cart"`, and a second inline SVG was added with
  `class="icon-bag"` (Feather shopping-bag paths, identical drawing style:
  21×21, viewBox 0 0 24 24, fill none, stroke currentColor, stroke-width 1.8,
  round caps/joins). Button, id, aria-label, and the `#cart-badge` span are
  untouched; cart behavior (fold.js) is untouched.
- `public/fold/fold.css` — two rules added after the `.icon-btn .signed-dot`
  rule:
  - `#cart-btn .icon-bag{display:none}` (default, all widths)
  - `@media(min-width:1024px){#cart-btn .icon-bag{display:block}#cart-btn .icon-cart{display:none}}`
  Nothing else in the header changes at any width.
- `public/index.html` (nav, line 79) — the top nav link label "What's
  included" changed to "Academy Features". Same link, same `href="#products"`
  destination. The nav bar only renders at min-width:768px, so this has no
  phone impact. The section heading further down the page, "What's included
  in the Academy" (line 146), is deliberately UNCHANGED — only the nav
  label moved.

## Source-of-truth note (read before the next site pass)

The repo's `public/` IS the fold site's source of record — per
`fold/SWAP-PROCEDURE.md` (Dec 19, 2026, "the repo is the revert path") and
every Dec 26–27 commit, which edited `public/` directly. The repo's
`sync.sh` is STALE and must NOT be run: it copies the pre-fold React bundle
from the Space (`~/workspace/ts-spaces/outscore-math-academy-website/client/dist`,
title "OutScore Math Academy Website", no fold files, no cart button) over
`public/`, which would wipe the fold site. The `fold/` working folder under
`site-fold-dec18/` is likewise a stale Dec 19 snapshot (no SEO meta, smaller
files). This change was therefore made directly in `public/`, same as the
Dec 26–27 passes.

## Verification (local build, headless Chrome)

`render-tools/verify-bag-icon-dec30.js` against the repo `public/` served
statically; screenshots `render-tools/bag-icon-{desktop-1280,phone-390}-dec30.png`:

- 1280px: cart `display:none`, bag `display:block` — screenshot shows the bag
  beside Join/account, same line style.
- 390px: cart `display:block`, bag `display:none` — screenshot shows the cart
  exactly as before.
- 1023px: cart shows. 1024px: bag shows. Badge present and aria-label intact
  at every width.

Nav label (`render-tools/verify-nav-label-dec30.js`, same local build):

- 1280px: nav renders, #products link text = "Academy Features", FAQ link
  still "Frequently Asked Questions", section heading "What's included in
  the Academy" still present.
- 390px: nav is `display:none` (as before) — no phone impact.

## Deploy status

Committed and pushed (see git log). NOT yet live: this service has no
auto-deploy and no API key/deploy hook on file — the remaining step is the
manual Render step used by every prior pass: Render dashboard → service
`outscoremath-site` (srv-dcdf6i8n74is738urrl0) → Manual Deploy → "Deploy
latest commit". After that click, verify https://outscoremath.com/ at
desktop width shows the bag and at phone width still shows the cart
(owner's iPhone is the deciding check, per standing practice).

## Deliberately NOT touched

- The nav "Frequently Asked Questions" label — unchanged in this pass (the
  owner's FAQ-shortening question is still a separate pending decision).
- The section heading "What's included in the Academy" — unchanged; only
  the top nav label changed.
- No other copy changes. No other icons; no phone-width behavior; no
  server code.
