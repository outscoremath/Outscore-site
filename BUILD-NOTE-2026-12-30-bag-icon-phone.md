# Header bag icon extended to phone — Dec 30, 2026

Owner ruling (voice call, Dec 30, 2026, ~2:21 AM EST): the shopping-bag
header icon added for desktop earlier tonight (commit ef82db5,
BUILD-NOTE-2026-12-30-bag-icon-desktop.md) should appear on the PHONE view
too — "for the phone view I still see the little cart. Can you put that
same baggy there?" This supersedes the desktop-only scope of the earlier
pass for this icon only; nothing else about the phone layout changes.

## What changed

- `public/fold/fold.css` — the two icon rules after `.icon-btn .signed-dot`
  were replaced:
  - Before: `#cart-btn .icon-bag{display:none}` plus
    `@media(min-width:1024px){#cart-btn .icon-bag{display:block}#cart-btn .icon-cart{display:none}}`
  - After: `#cart-btn .icon-bag{display:block}` and
    `#cart-btn .icon-cart{display:none}` — the bag shows at every width,
    the cart SVG (still in the markup in `public/index.html`) is never
    displayed.
- Nothing else changed: the `#cart-btn` button, its `aria-label`, the
  `#cart-badge` span, and the cart behavior (fold.js) are untouched; the
  bag is the same SVG, same 21×21 size, same link/behavior. No HTML
  changes, no other phone layout changes, desktop rendering identical.

## Verification (local build, headless Chrome)

`render-tools/verify-bag-icon-phone-dec30.js` against the repo `public/`
served statically; screenshots
`render-tools/bag-icon-phone-pass-{phone-390,desktop-1280}-dec30.png`:

- 390px: cart `display:none`, bag `display:block`, badge present,
  aria-label "Open your cart" intact. Screenshot visually confirms the
  bag in the phone header beside the account icon.
- 1280px: cart `display:none`, bag `display:block` — desktop unchanged.

## Deploy status

Committed and pushed (see git log). NOT deployed: the website's Render
deploy is manual — the owner presses Manual Deploy → "Deploy latest
commit" on service `outscoremath-site` (srv-dcdf6i8n74is738urrl0)
herself. Status: pushed, awaiting her deploy.
