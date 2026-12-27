# BUILD NOTE — Naming sweep: "Math SAT" rule (Dec 27, 2026, ~1:00 AM EST)

Owner ruling (live, Dec 27, 1:00 AM EST), clarified after pre-launch audit finding 1:

- Standing alone, the subject is **"Math SAT"** — never "SAT Math."
- When "Academy" follows, it is **"SAT Math Academy"** — never "Math SAT Academy."
- The brand **"OutScore Math Academy"** is untouched.

## What changed — 71 standalone phrase instances flipped in this repo

- `public/index.html` — 41 instances: page `<title>`, og/twitter titles, and all
  three meta descriptions now "Math SAT Prep — OutScore Math Academy | Free Math
  SAT Assessment" / "Self-paced Math SAT prep … free Math SAT assessment"; hero
  H1 "Precision Math SAT Prep"; founder line "highest Math SAT score"; value
  stack, FAQ answers, terms, footer, bottom bar — every standalone "SAT Math" /
  "SAT math" now "Math SAT". Guide product name: "The Complete Math SAT PDF
  Guide" (incl. the all-caps kicker).
- `public/fold/fold.js` — 13 instances: HOME_TITLE, per-view meta descriptions,
  GUIDE_ITEM title, guide view strings, fine print, post-signup note ("taken
  the free Math SAT Assessment yet").
- `server-src/checkout-actions.ts` — 11 instances: Stripe product names and
  receipt/guide-delivery email copy now "The Complete Math SAT PDF Guide" and
  "The Complete Math SAT Concepts & Formulas Guide"; "start with the free Math
  SAT assessment" (×2); "the whole Math SAT course in one PDF".
- `server-src/actions.ts` — 5 instances: parent-draft copy "the 59 concepts of
  the Math SAT section" (×3), "explain each Math SAT concept fully", and the
  Guide attachment filename inside the send instructions.
- `worker.ts` — 1 instance: GUIDE_FILENAME (the attachment display name only;
  the PDF bytes still load from assets/guide.pdf) →
  "The Complete Math SAT Concepts & Formulas Guide.pdf".

Rule-2 fixes ("Math SAT Academy" → "SAT Math Academy"): **0** — the wrong form
did not occur anywhere in this repo. All 35 existing "SAT Math Academy"
occurrences are the allowed Academy form and are byte-unchanged; all
"OutScore Math Academy" occurrences untouched.

## Grammar adjustments (a mechanical swap would have broken the sentence)

Five spots needed an added article; handled minimally, quoted:
- "needs to master SAT Math is in one structured system" → "master **the** Math SAT"
- "learn to solve SAT Math with Desmos, the graphing calculator built into the test" → "solve **the** Math SAT"
- "Learn to solve SAT Math with Desmos — the graphing calculator…" → "solve **the** Math SAT"
- "the tools you will actually use on SAT Math" (×2) → "on **the** Math SAT"
- "The most common lost points in SAT math are sign slips" → "in **the** Math SAT"

Lowercase "SAT math" in sentence prose was flipped to the proper-name form
"Math SAT" as the same phrase (e.g. "Self-paced Math SAT prep").

## Deliberately NOT touched (flagged for the parent)

- `public/owner-dashboard.html:163` — "free SAT Math Assessment" on the
  owner-only dashboard; out of the public-copy scope of this pass.
- Code/HTML comments: `server-src/actions.ts:134`, `server-src/schema.ts:53`,
  the removal-history comment at `public/index.html:611`.
- The Guide PDF itself (`assets/guide.pdf`, Guide v8) and the free sheet PDF:
  their printed/internal titles still say "SAT Math" until the Guide is next
  rebuilt. Copy and the emailed attachment filename now use the new name.
- Stored rows in the live site database (sent/queued email records) still
  contain pre-sweep wording; historical records, not code.

## Verification

- Post-sweep grep of all in-scope files: zero standalone "SAT Math"/"SAT math"
  remains (only the actions.ts:134 comment); zero "Math SAT Academy" created.
- `node --check public/fold/fold.js` passes.
- ⚠️ NOT DEPLOYED by this pass — this commit is pushed and awaits the manual
  Render deploy of `outscoremath-site` before it is live.
