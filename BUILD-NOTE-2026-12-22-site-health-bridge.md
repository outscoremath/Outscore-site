# Site health bridge — build note (Dec 22, 2026)

Owner spec (Dec 21, 2026): the Academy owner view gets two pills —
Students | Site health. Site health is a Shopify-style ONE-pager:
summary strip on top, a bar graph of visitors by day, who bought /
what / how much per day, landed-and-left, abandoned carts — summary
first, detail behind taps, date filter (today / this week / this
month / custom). Nothing expanded by default.

## What shipped in this repo (website)

The website owns the site-health data, so this repo gained the
server-to-server read the Academy consumes:

- `server-src/dashboard-actions.ts`
  - The `getOwnerDashboard` computation now lives in a shared
    `computeOwnerDashboard(ctx, fromDate, toDate)`; `getOwnerDashboard`
    keeps its owner-email gate and delegates, so the standalone
    owner dashboard reads exactly the same numbers as before.
  - The range block gains two series, computed from the same events /
    orders the dashboard already reads:
    - `daily` — one row per Eastern day in the range (pageviews,
      distinct visitors, purchases, revenue), capped at the most
      recent 366 days. This is the bar-chart series; it did not exist
      before.
    - `purchaseList` — the range's purchases, newest first (buyer
      name + email, item, plan, amount, time), capped at 50.
  - New action `bridgeSiteHealth` (in DashboardActions, merged into
    the /actions table by server.ts as before): gated by the shared
    ACCOUNT_BRIDGE_SECRET (SHA-256 digest compare, same as the other
    bridge actions; a wrong or missing secret returns the standard
    empty refusal). Returns the one-pager subset only: summary
    (pageviews, unique visitors, sessions, landed-and-left count +
    %, purchases, revenue, buyers, checkouts started, leads who
    didn't buy, carts in range + total open, leads total, peak hour),
    `daily`, `purchases`, `abandonedCarts`, `funnel`.
  - Follow-up status: no follow-up state exists in the site's data
    yet (the follow-up email sequence is not built), so none is
    returned and none is shown. When follow-up tracking lands, it
    belongs in this payload.

No schema or migration change: everything derives from the existing
analytics_events, orders, leads, and carts tables.

## Academy side (separate repo: Outscore-academy)

- New owner-only action `getSiteHealth` (instructor session,
  checkOwner) that calls this repo's `bridgeSiteHealth` over the
  one-account bridge and returns the payload, or an honest
  "not reachable yet" answer — never invented numbers.
- Owner view: Students | Site health pills at the top; Site health
  renders the one-pager (summary strip, visitors-by-day bars, peak
  hour; purchases / carts / funnel behind taps; date filter).

## Local verification (Dec 22, 2026)

Scratch DB + fixture rows (analytics events across three Eastern
days, one paid $49 order, one abandoned cart), local server on a
test port with a throwaway bridge secret:

- `bridgeSiteHealth` with a wrong secret → the empty refusal
  (ok:false, null summary, empty lists).
- With the right secret → ok:true; summary pageviews 7, unique
  visitors 3, purchases 1, revenue 4900, buyers 1, carts 1; the
  daily series sums to the same totals and puts the revenue on the
  order's Eastern day; the purchase list carries the buyer, item,
  and amount; the cart carries its package and price.
- `getOwnerDashboard` (owner email) still answers and its range
  block carries the new `daily` + `purchaseList` with matching
  totals — the standalone dashboard is unregressed.

## Deploy state

- This commit is PUSHED (the push route works again — see the
  forgot-password note: the repo remote must use the
  git@github.com: form with the account key, not the
  ssh://git@ssh.github.com:443 form, which the egress proxy resets).
- The website service does NOT auto-deploy: this commit and
  3e6f0d5 (website forgot password) go live at the next manual
  Render "Deploy latest commit" for outscoremath-site. Until then
  the Academy's Site health pill honestly reports the website as
  not reachable yet.
