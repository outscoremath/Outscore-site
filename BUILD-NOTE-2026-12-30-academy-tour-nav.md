# Build Note — 2026-12-30 — "Academy Tour" top-nav link

Owner ruling: Manar, Dec 30, 2026, ~3:03 AM ET (voice call).

> "I want them to see it from the top too. I don't want them to have to go
> through all that. I want them to just tour it. And then see that video."

## Change (one line, `public/index.html`)

Added **"Academy Tour"** as the FIRST link in the desktop top nav
(`.main-nav`), before "Academy Features":

```html
<a href="https://outscore-academy.onrender.com">Academy Tour</a>
```

- **Href source:** the exact href of the existing offer-stack tour pill —
  `<a class="tour-pill" href="https://outscore-academy.onrender.com">Still
  not sure? Tour the Academy for free.</a>` (index.html line 235). Same
  destination, nothing invented. It lands on the Academy front page — the
  free look-around with the welcome video.
- **Styling:** no new CSS. The link inherits the existing `.main-nav a`
  rules, identical to its siblings (verified computed style: same color
  rgb(215, 227, 248), 16px, weight 500 at 1280px).
- **Phone:** `.main-nav` is `display:none` below 768px
  (`public/fold/fold.css:70-71`), so the phone view is unchanged —
  verified: nav display `none` at 390px.
- Nothing else on the page changed.

## Verification (local, `render-tools/verify-academy-tour-nav-dec30.js`)

Against a local server of `repo/public/`:

- FIRST_LINK_OK: PASS — "Academy Tour" is link #1
- HREF_MATCHES_TOUR_OK: PASS — nav href === tour-pill href ===
  `https://outscore-academy.onrender.com`
- ORDER_OK: PASS — Academy Tour | Academy Features | FAQ | Find Us
- STYLE_MATCH_OK: PASS — computed color/size/weight match siblings
- PHONE_NAV_HIDDEN_OK: PASS — nav hidden at 390px

Screenshots: `render-tools/academy-tour-nav-desktop-1280-dec30.png`,
`render-tools/academy-tour-nav-phone-390-dec30.png`.

## Deploy

Auto-deploy is ON for `outscoremath-site` (switched on earlier tonight),
so the push deploys itself. Live verification: curl of
https://outscoremath.com/ checked for the new nav link after the push —
see commit/report for the result.
