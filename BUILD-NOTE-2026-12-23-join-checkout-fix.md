# Build note — /join lands on the checkout one-pager (Dec 23, 2026)

Owner ruling (live call, Dec 23, 2026, ~11:41 PM EST): Manar clicked
"Join the Academy" in the assessment results email (button URL
https://outscoremath.com/join) and landed on the intake questionnaire
again. Her ruling, in substance: "Just send them to the checkout page.
The three tiers. Put their name and then check out."

## What /join did before

The site is a single-page app: server.ts serves public/index.html for
every route and public/fold/fold.js shows #view-join at /join. The /join
view itself opened with #join-step1 — an intake form asking Your name,
Email address, Phone number, Student's SAT test date, Student's grade
level, and Student's target math score (the same fields as the
assessment intake), gated by a "Pick your plan" submit that saved a
lead. Only after that submit did the actual checkout appear:
#join-step3 (plan picker — three tiers, Every 6 months pre-selected —
plus the inline checkout: name, email, mailing address, Stripe payment
box, cancel note, "Pay now") and #join-step2 ("What you're getting").
Her phone screenshot of /join showed step 1 exactly.

The checkout one-pager already existed and was already correct (Dec 20,
2026 build): PLANS monthly $49 / quarterly $119 / semiannual $199,
annual hidden, pay button reads plainly "Pay now", cancel note directly
above Pay now, no trial wording, no add-on checkboxes on this checkout
(the +$12/+$30 upsell exists only in the Guide/Desmos modal checkout —
not present here, none invented). All site "Join the Academy" buttons
(header + two on the homepage) already pointed at /join; the view
behind /join was the problem, not the links.

## What changed

public/index.html (#view-join only; homepage untouched):
- #join-step1: `hidden` added, with a dated comment recording the
  ruling. Markup kept in place (never-delete rule); revert by removing
  `hidden` here and restoring it on join-step2/join-step3.
- #join-step3: `hidden` removed — plan picker + inline checkout are
  what a visitor sees on arrival at /join.
- #join-step2: `hidden` removed — "What you're getting" sits under the
  checkout form, last, as designed Dec 20, 2026.

public/fold/fold.js (wireJoin):
- Dated comment only, no behavior change: the step-1 submit handler is
  kept verbatim for revertibility and simply never fires while step 1
  is hidden. wireJoin still builds the picker and calls
  renderJoinCheckout(false) on load, so tiers + name/email/address +
  payment box + "Pay now" render immediately. joinCaptured stays null;
  the buyer types name/email in the checkout form itself ("Put their
  name and then check out").

Unchanged, deliberately:
- Stripe is NOT connected: Pay now keeps today's honest behavior —
  the payment box shows the "payments are being connected — no card
  was charged" note and no charge is attempted.
- Prices, plan labels, cancel-note wording/placement, brand colors,
  "Math SAT" terminology, hidden annual plan: all untouched.

## Verification (local, pre-deploy)

- `node --check public/fold/fold.js` — parses clean.
- Local production server (Bun, server.ts, scratch DB): GET /join
  serves the page with `id="join-step1" hidden`, #join-step3 visible
  containing #join-plans and #join-checkout; /fold/fold.js HTTP 200.
- wireJoin() is invoked at init (fold.js line ~1367), so the picker
  and checkout render on arrival without any submit.

## Commits / deploy

- Commit: 55dcd95 (pushed to origin main, f3cc2a4..55dcd95, Dec 23,
  2026). This note's status update rides a follow-up commit.
- Deploy: NOT YET LIVE. outscoremath-site deploys manually from the
  Render dashboard ("Manual Deploy → Deploy latest commit") — there
  is no Render API key or deploy hook on this machine (checked env,
  repo, and prior build notes; every past site deploy was a dashboard
  deploy). The fix goes live the moment that one dashboard step runs
  for service outscoremath-site. Note: that deploy will also carry
  the earlier pushed commits (bank count, exhibit fixes, Guide v8.1)
  that were waiting for a manual deploy.
- Live verification: pending the deploy above. Local verification
  (production server, section above) passed. After the dashboard
  deploy, re-check https://outscoremath.com/join on a phone: it must
  open on "Choose your plan" + the three tiers + "Your information &
  payment" + "Pay now", with no questionnaire first.
