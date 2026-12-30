# Build Note — Dec 30, 2026: "monthly" caption + three-plan row removed from the homepage Academy card

Owner rulings, Dec 30, 2026 ~2:48–2:50 AM ET (voice review of the homepage,
photo-confirmed against her screen):

1. ~2:48 AM: "Underneath it it says monthly. Can you get rid of that word?"
2. ~2:49 AM: remove the ENTIRE three-plan row from the same card — the card
   shows one price; the three plans appear when you open/join (UWorld model).
3. ~2:50 AM: scope is JUST this one box — the SAT Math Academy product card
   in the homepage products section (#products). /join keeps its three plan
   cards; the checkout modal keeps its picker.

## What was on the card (verbatim, before — public/index.html lines 161–169)

```html
<div class="price-card">
<p class="pc-title">SAT Math Academy</p>
<p class="pc-selfpaced">(self-paced)</p>
<p class="pc-starting">Starting at</p>
<p class="pc-price">$49</p>
<p class="pc-monthly">monthly</p>
<p class="pc-plans">Kick Start $49 monthly · Momentum $119 every three months · Locked In $199 every six months</p>
<a class="pc-join" href="/join">Join the Academy</a>
</div>
```

The "Monthly" she saw was the standalone lowercase caption
`<p class="pc-monthly">monthly</p>` directly under the $49 price — a
billing-period caption for the starting price.

## The change (this card only)

Removed from `public/index.html`:
- `<p class="pc-monthly">monthly</p>`
- `<p class="pc-plans">Kick Start $49 monthly · Momentum $119 every three months · Locked In $199 every six months</p>`

Removed from `public/fold/fold.css` (both rules were scoped to `.price-card`,
which exists only on this one card; dead once the elements were gone):
- `.price-card .pc-monthly{...}`
- `.price-card .pc-plans{...}`

Final card state — exactly five children, nothing under the price but the
button: SAT Math Academy · (self-paced) · Starting at · $49 ·
[Join the Academy → /join]. Nothing else on the card, the page, /join, or
the checkout modal was touched.

## Price check (report only — nothing changed)

Ruled prices: Kick Start $49 · Momentum **$119** · Locked In $199.
The owner read Momentum aloud as "149"; her photo and the code agree it was
a misread — **$119 everywhere, no 149 anywhere in the purchase flow**:

| Surface | Momentum |
|---|---|
| Removed homepage row (record) | $119 ("Momentum $119 every three months") |
| /join plan picker — `public/fold/fold.js` `JOIN_PLANS` (line 417) | `price: "$119"`, `detail: "$119 every 3 months"` |
| Checkout modal — `public/fold/fold.js` `PLANS` (line 950) | `amount: 11900`, `per: "$119 every 3 months"` |
| Server plan labels — `server-src/checkout-actions.ts` `ACADEMY_PLANS` (line 75) | `amount: 11900, label: "Momentum"` |

A repo-wide grep for "149" in the purchase-flow files (index.html, fold.js,
server-src/) found no price occurrence.

## Other "monthly" text on the page (NOT touched — not captions)

- `public/index.html` body prose: "…$49/month as a subscription that renews
  monthly until you cancel." (how-it-works section)
- Terms/refund prose: "Academy plans: $49 monthly, $119 every three months,
  or $199 every six months…" and the matching refund-policy sentence.
  (Legal views' factual price sentences — deliberately left as-is in prior
  passes.) No other product card (Guide, Desmos) carries a "Monthly" caption;
  the removed row was the page's only `.pc-plans` and only `.price-card`.

## Verification (local renders of repo/public/)

`render-tools/verify-remove-monthly-caption-dec30.js` — all markers PASS at
1280 and 390:
- CAPTION_GONE_OK (0 `.pc-monthly` elements)
- PLANS_ROW_GONE_OK (0 `.pc-plans` elements)
- CARD_INTACT_OK (title / (self-paced) / Starting at / $49 / Join → /join)
- NO_DANGLING_GAP_OK ($49 → Join button gap = 18px = the button's own
  margin-top; card height 227px desktop / 221px phone)

Screenshots:
- `render-tools/remove-monthly-caption-desktop-1280-dec30.png`
- `render-tools/remove-monthly-caption-phone-390-dec30.png`

## Status

Committed and pushed; **NOT deployed** — the website deploy is manual
(Render) and the owner presses it. This commit rides with the already-pushed
Dec 30 website commits awaiting that same deploy: `f7f1a21` (bag icon on
phone), `292b37b` (hero pills on phone), `63ca035` (hero pill deep link).

---

## Addendum — Dec 30, 2026 ~2:51 AM: card layout refinement (same box only)

Owner ruling ~2:51 AM ET: the card was "too busy" and pushed the features
down. New design: name, price, and button visible in one shot, no scrolling.

### Before (after the removal above)

```html
<div class="price-card">
<p class="pc-title">SAT Math Academy</p>
<p class="pc-selfpaced">(self-paced)</p>
<p class="pc-starting">Starting at</p>
<p class="pc-price">$49</p>
<a class="pc-join" href="/join">Join the Academy</a>
</div>
```

### After

```html
<div class="price-card">
<p class="pc-title">SAT Math Academy — Self-paced</p>
<p class="pc-price-line"><span class="pc-starting">Starting at</span> <span class="pc-price">$49</span> <span class="pc-per">monthly</span></p>
<a class="pc-join" href="/join">Join the Academy</a>
</div>
```

1. **Title line:** "Self-paced" moved up next to the title, in the title's
   own size and lettering (one `.pc-title` element, 36px desktop / 30px
   phone — unchanged sizes). The separate small `(self-paced)` line is gone
   (element + `.pc-selfpaced` CSS removed).
2. **Price line:** "Starting at $49 monthly" on ONE line — a baseline-aligned
   flex row (`.pc-price-line`): "Starting at" and "monthly" at 17px dim,
   "$49" still the big 56px navy price between them. Here "monthly" attaches
   to the price line, per her design — it is not the removed standalone
   caption.
3. **Button** directly underneath (its own 18px margin, unchanged), then the
   untouched features accordion.

Card now has exactly three children: `.pc-title` · `.pc-price-line` ·
`.pc-join`. Nothing else on the page changed.

### Verification (local renders of repo/public/)

`render-tools/verify-card-layout-refinement-dec30.js` — all markers PASS at
1280 and 390: TITLE_LINE_OK / PRICE_LINE_OK / ONE_LINE_OK / BUTTON_OK /
FEATURES_HIGHER_OK.

- Desktop 1280: title on **1 line**; card height **181px** (was 227px — 46px
  shorter; the features start that much higher).
- Phone 390: **the title wraps to 2 lines** ("SAT Math Academy" /
  "— Self-paced", centered) at the unchanged 30px size — reported per
  instructions, NOT shrunk. Card still shorter than before: **209px** (was
  221px). Price line fits on one line at 390 (spans run x=63→327).

Screenshots:
- `render-tools/card-layout-refinement-desktop-1280-dec30.png`
- `render-tools/card-layout-refinement-phone-390-dec30.png`

### Status

Committed and pushed; **NOT deployed** — rides with the same pending manual
Render deploy as the commits above.
