# Build note — Top Priorities consistency sweep (Dec 26, 2026)

Owner order (Manar, Dec 26, 2026): every public description of Top Priorities
must match the approved truth — built from the assessment, then refined by
practice and every timed test (never one-and-done). Plus her approved
replacement of the confusing closing sentence in the Top Priorities
expandable body.

## What changed

`public/index.html` — 5 lines:
1. "Why we created" paragraph: the diagnostic "automatically builds their Top
   Priorities Roadmap—and their practice and every timed test keep refining
   it—showing them exactly what to study first…"
2. Offer-stack panel ("A personalized roadmap from your assessment"): plan
   "keeps refining as your student practices and takes each timed test."
3. Offer-stack panel ("A Top Priorities tab…"): "Built from the assessment,
   then refined by your student's practice and updated after every Sunday
   test…" and the closing sentence is now "And every priority points your
   student to exactly the right work — the lesson, the practice, the Guide
   chapter, and the Desmos lesson for that concept." (her exact words,
   replacing "Lessons, practice, the Guide, and the Desmos course all follow
   the same 59-concept map.")
4–5. The join page "What you're getting" list carries the same two items —
   same two alignments.

`server-src/checkout-actions.ts` — 1 line: the purchase-receipt email now
reads "it builds your Top Priorities, which your practice and every timed
test then keep refining:".

Full before/after log, including the follow-up-email alignments and the
instances found but deliberately left unchanged:
~/workspace/goals/open-items-list/hidden_files/priorities-consistency-sweep-dec26.md

## Untouched

Headlines, structure, prices, hero — nothing else. The Academy app repo was
not touched (its bullet is a separate pass).

## Deploy

Manual Render dashboard deploy still needed (service `outscoremath-site` →
Manual Deploy → Deploy latest commit) — no Render API key or deploy hook on
this machine. After it runs, verify https://outscoremath.com/ serves
"then refined by your student" and that "all follow the same 59-concept map"
appears nowhere on the live page.
