# Build Note — Dec 30, 2026: Hide the page-text caret ("Find Us" footer caret)

Owner ruling, Dec 30, 2026 ~2:59 AM ET, on a live call: after clicking
"Find Us" (scrolls to the footer), a text cursor blinked in front of
"OutScore Math Academy" in the footer — "in and out, in and out… this is
a site, they're not going to be typing here. Take that out."

## What it was

The browser's caret-browsing caret (toggled with F7 in Chrome/Edge). It is
drawn by the browser, not by the site — the same phenomenon fixed on the
Academy nav earlier tonight. With caret browsing on, clicking/scrolling
into ordinary page text parks a blinking text caret in it.

## The change (one file: `public/fold/fold.css`)

Added right after the `body{…}` rule:

```css
body{caret-color:transparent}
input,textarea,select{caret-color:auto}
```

- Page text (body and everything under it, footer included) no longer
  shows a caret.
- Real form fields keep a visible caret when typing — the claim form
  (#claim-form), the assessment form, and the join/checkout fields are
  all `input`/`select` elements, so they are covered by the override.

No markup, no other styles, no layout change.

## Verification (local, `render-tools/verify-hide-page-caret-dec30.js`)

Local server of `repo/public/`, headless Chrome, at 1280 and 390:

- BODY_CARET_TRANSPARENT_OK: PASS — computed `caret-color` on `body` =
  `rgba(0, 0, 0, 0)` at both widths.
- FOOTER_CARET_TRANSPARENT_OK: PASS — computed `caret-color` on the footer
  element containing the text "OutScore Math Academy" = `rgba(0, 0, 0, 0)`
  at both widths.
- CLAIM_FORM_CARET_VISIBLE_OK: PASS — computed `caret-color` on the claim
  form's fields (#c-name, #c-email, #c-phone inputs, #c-date and #c-target
  selects) = `rgb(16, 24, 40)` (the `auto` value resolving to the text
  color — a visible caret), at both widths. Assessment (#a-name) and join
  (#j-name) inputs verified the same.
- Screenshots (page otherwise unchanged):
  `render-tools/hide-page-caret-desktop-1280-dec30.png`,
  `render-tools/hide-page-caret-phone-390-dec30.png`.

## Deploy

Pushed to `main`. The site was switched to auto-deploy on push tonight
(owner ruling Dec 30, 2026, 2:58 AM), so this push should self-deploy;
live status is reported with the commit in the handoff.
