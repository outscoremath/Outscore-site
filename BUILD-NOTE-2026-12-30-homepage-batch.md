# Homepage batch — Dec 30, 2026 (owner released ~1:30 AM EST)

Owner released the held homepage batch on the Dec 30 voice call ("make the
changes to the homepage so I can check them"). Builds on commit ef82db5
(desktop bag icon + "Academy Features" nav label). All items were ruled by
the owner earlier that night; specs are in the Dec 30 desktop-review call
record in open-items.md. NOT deployed — the website service is manual
deploy only; the owner presses "Deploy latest commit" in Render herself.

## What changed

1. **FAQ top-link label** — nav link "Frequently Asked Questions" → "FAQ"
   (same `href="#faq"`). The section heading "Straight answers" and the
   "FAQ" kicker were already in place and are unchanged.

2. **FAQ rebuild** (`public/index.html`, `#faq-list`) — new order:
   1. What do I get from the free assessment? (existing answer, now the
      open first item)
   2. Can my teen pause the assessment and come back? (existing answer)
   3. Will this predict my teen's SAT score? (existing answer)
   4. What exactly is inside the Academy? (NEW — 59 concept lectures,
      2,000+ practice questions with full worked answers, Desmos course,
      new timed test every Sunday, Top Priorities with the exact canonical
      sentence "built from your assessment, then refined by your practice
      and every timed test", AI tutor)
   5. How is this different from hiring a tutor? (NEW — $175–$300/hour
      anchor from the approved stack-closer copy vs $49/month, self-paced,
      plan from the student's own gaps)
   6. How much time a day does my teen need? (NEW — 30 minutes a day)
   7. When should we start? (NEW — "Don't wait… Start now", 9th grade)
   8. Can I cancel anytime? (NEW — yes, in-account; no refunds stated
      plainly, same as the checkout disclosure)
   9. Is the free two-page concept summary really free? (existing answer)
   10. What are the 59 concepts? (existing answer, demoted not deleted)
   11. Still have questions on how you can improve your child's score?
       (existing contact answer, stays last)
   DELETED: "Is anything for sale on this site right now?" (owner ruling).
   No trial question or mention anywhere in the list — trial is email-only.

3. **Find Us** — new top-nav link "Find Us" → `#footer`; the footer gained
   `id="footer"` and `scroll-margin-top:96px` so it lands cleanly under
   the sticky header.

4. **Hero, desktop only (≥1024px)** — `.hero-grid` capped at 1240px,
   centered, columns 1.05fr/.95fr with a 44px gap; `.concept-card` no
   longer pushed right (`margin:0 0 0 auto` → `margin:0`). Measured
   text-to-card gap at 1280px: 42px. Two pills under the hero text:
   "Try Practice Questions" (gold; href = the Academy door the tour pill
   uses, https://outscore-academy.onrender.com) and "Shop Now" (outline;
   href `#products`). `.hero-pills` is `display:none` below 1024px — the
   phone hero is pixel-unchanged (verified: no pills, cart icon, same
   stacked layout at 390px).

5. **Footer "Follow us" row** — heading "Follow us". Per platform: the
   ICON is the link; the @handle is plain text beside it, never a link
   (verified in the DOM: no handle sits inside an anchor). Launch set
   only: Instagram @outscoremath, YouTube @OutScoreMath, TikTok
   @outscoremathacademy, email outscoremath@gmail.com — hrefs reused
   exactly from the previous footer links. No Facebook/LinkedIn (pages
   don't exist yet), no BBB badge. Design note: this build's footer
   background is light (#f6f8fc), so each white SVG glyph sits on a navy
   #1B2A4A circular chip — the UWorld look from her reference screenshot,
   visible on the actual footer. The mid-page "Free videos, every day"
   social block in the summary section is a different block and was not
   touched.

6. **Naming pass** — Kick Start ($49 monthly) · Momentum ($119 / 3
   months) · Locked In ($199 / 6 months). Prices unchanged.
   - Homepage price card line: "Kick Start $49 monthly · Momentum $119
     every three months · Locked In $199 every six months".
   - /join picker (fold.js JOIN_PLANS): name-first rows with the length
     underneath — "Kick Start — $49 / Monthly" (the redundant "per month"
     subline is gone), "Momentum — $119 / Every 3 months · ≈ $40/month ·
     Save 19%", "Locked In — $199 / Every 6 months · ≈ $33/month ·
     Save 32%" with a gold "Best value" tag on Locked In only. Locked In
     remains the pre-selected default.
   - Checkout dialog (fold.js PLANS labels): summaries now read e.g.
     "SAT Math Academy — Kick Start · $49 every month"; the `every`
     fields still carry the period so renewal sentences stay exact.
   - Server (server-src/checkout-actions.ts ACADEMY_PLANS labels): same
     three names — these labels become the Stripe line-item product
     names ("SAT Math Academy — Kick Start", etc.).
   - Deliberately NOT renamed: the legal views' factual price sentences
     ("$49 monthly, $119 every three months…") in Terms/Refund/Privacy —
     they describe prices, they are not plan display names. The hidden
     annual plan definitions are untouched (never delete).

## Deliberately NOT touched

- The fixed bottom bars (owner has not decided their desktop shape).
- All phone-width layout (only content swaps — FAQ text, names, footer
  row — reach the phone, per the batch spec).
- The section heading "What's included in the Academy".

## Verification (local build, headless Chrome)

`render-tools/verify-homepage-batch-dec30.js` serves `public/` statically
with SPA fallback and checks 1280px + 390px. Screenshots in render-tools/:
`homepage-batch-{hero,plans,faq,footer,join}-{1280,390}-dec30.png` and
`homepage-batch-checkout-1280-dec30.png`.

- Nav at both widths: Academy Features / FAQ / Find Us with correct hrefs.
- 1280px: hero pills visible (flex), correct texts + hrefs, hero gap 42px.
  390px: hero pills `display:none`; phone hero unchanged.
- FAQ question order matches the ruling exactly; the deleted question is
  absent; the FAQ list contains no "trial" text.
- Footer: id="footer" present; four follow items with the exact hrefs;
  every handle outside any link.
- /join rows at both widths render the three names, lengths, savings
  lines, and "Best value" on Locked In only.
- Checkout modal (academy/monthly via the resume path): summary reads
  "SAT Math Academy — Kick Start · $49 every month".

## Follow-up fix — Dec 30, 2026, ~1:38 AM EST (same night)

Owner, looking at the live claim form: the "Free videos, every day"
social block sitting directly under the claim form (below the "Send me
the free summary" button) does not belong there — social links live only
at the bottom, in the footer "Follow us" row. REMOVED the whole
`.social-block` from `.free-card` in `public/index.html` (heading, the
"Follow us on social media…" line, and the three "Platform — @handle"
links), plus its now-dead CSS rules (`.social-block`, `.social-links`)
in `public/fold/fold.css`. The footer Follow-us row and all footer
links are untouched. A repo-wide grep confirms this was the ONLY
instance of the block — no other copy exists on the page.

Verified with `render-tools/verify-remove-social-block-dec30.js`
(1280px + 390px): `.social-block` absent, "Free videos, every day" text
absent page-wide, claim form intact (button "Send me the free summary"),
card now ends cleanly at the button/download box with normal padding —
no gap. Footer Follow-us row still renders (4 items: Instagram,
YouTube, TikTok, email, exact hrefs). Screenshots:
`render-tools/remove-social-block-{claim,footer}-{1280,390}-dec30.png`.
Rides along in the same pending manual Render deploy as the batch
above.

## Deploy status

Committed and pushed (see git log). NOT live until the owner does the
manual Render deploy for `outscoremath-site` (srv-dcdf6i8n74is738urrl0) —
same step as the bag-icon commit ef82db5, which rides along in this
deploy. After the click, verify https://outscoremath.com/ at desktop
width (hero pills, tightened hero, new FAQ) and on her iPhone (layout
unchanged apart from the content swaps).
