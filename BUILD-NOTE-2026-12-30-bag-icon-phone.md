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

## Addendum — hero pills on the phone hero too (Dec 30, 2026, ~2:22 AM EST)

Second ruling from the same call: the homepage hero pills — "Try
Practice Questions" (gold, → https://outscore-academy.onrender.com) and
"Shop Now" (→ #products) — added DESKTOP-ONLY in the homepage batch
(commit 43ab414), belong on the PHONE hero too, under the hero text,
same words, same destinations, same styling.

- `public/fold/fold.css` — the `.hero-pills` / `.hero-pill` rules were
  restructured: the pills now render at every width. Below 640px they
  are slightly tightened (font 14.5px, padding 10px 16px, min-height
  44px, gap 10px, margin-top 22px) so the pair fits SIDE BY SIDE in the
  phone hero — that is the layout chosen (probe at 390px: both pills on
  one row, y equal; combined width 312px of the 350px content column).
  From 640px up they carry the original sizing (15.5px, 11px 22px,
  min-height 46px, gap 12px, margin-top 26px), so the desktop hero's
  computed styles are identical to the homepage-batch build.
- `public/index.html` — only the HTML comment above `.hero-pills` was
  updated to record the new ruling; the pill markup, texts, and hrefs
  are untouched.
- Scope guard held: ONLY these two pills were added to the phone hero;
  nothing else about the phone homepage changed.

Verification (`render-tools/verify-hero-pills-phone-dec30.js`, local
build; screenshots `render-tools/hero-pills-phone-pass-{phone-390,desktop-1280}-dec30.png`):

- 390px: `.hero-pills` display flex; both pills visible under the hero
  text with correct texts and hrefs, side by side on one row; screenshot
  visually confirms a clean hero (headline, sub, paragraphs, pills,
  concept card below unbroken).
- 1280px: both pills visible at the original desktop size (46px tall),
  same texts/hrefs; header bag and hero layout unchanged.

Deploy status for this addendum: committed and pushed with the bag
change's follow-up commit (see git log). Still NOT deployed — awaiting
the owner's manual Render deploy.

---

## Addendum — "Try Practice Questions" pill is now a deep link (Dec 30, 2026, owner ruling ~2:24 AM)

From the owner's own click test: the pill used to land on the Academy
front page. It now links DIRECTLY to Concept One's practice questions:

- `public/index.html` — the "Try Practice Questions" hero pill href is
  now `https://outscore-academy.onrender.com/?start=practice`. The
  Academy honors `?start=practice` by opening Concept One's practice at
  the top of its Guided practice section (Academy commits 860a305 +
  de7f676; see the Academy repo's
  BUILD-NOTE-2026-12-30-practice-deep-link.md). Pill text, styling, and
  placement unchanged; renders at every width (see the hero-pills
  addendum above), so the deep link applies on phone and desktop.
- Scope guard: ONLY this pill's href changed. "Shop Now" still goes to
  `#products`, and the tour pill below ("Still not sure? Tour the
  Academy for free.") keeps the plain Academy URL.

Verification (`render-tools/verify-practice-deep-link-dec30.js`, local
build of `public/`; screenshots
`render-tools/practice-deep-link-{phone-390,desktop-1280}-dec30.png`):
PILL_HREF_OK / SHOP_NOW_OK / TOUR_PILL_UNCHANGED_OK — all PASS at both
widths.

Deploy status: committed and pushed (see git log). NOT deployed —
awaiting the owner's manual Render deploy. The Academy half of this fix
is already live (auto-deploy).
