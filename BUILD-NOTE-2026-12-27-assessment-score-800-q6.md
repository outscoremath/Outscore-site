# Build Note — 2026-12-27 — Assessment results: score out of 800 (audit Q6)

Owner ruling (Manar, Dec 27, 2026, 2:06 PM EST): assessment results show the
score OUT OF 800 with the predicted score range — never the raw "X out of 22"
count. Standing rule: scores /800 only.

## ⚠️ Finding the parent agent must surface to Manar
Neither codebase contained a raw→/800 scale or a predicted-range computation.
The live results email even said "We don't predict a score," contradicting
the site copy that promises a predicted range (3 places) and her standing
rule. The one historical /800 figure (a past Academy attach at 520/800) was
not produced by any code that exists in either repo.

To execute the ruling, this change INTRODUCES a documented estimate
(presentation only — stored scores and scoring math unchanged):
- `scaledEstimate(raw)` = round-to-nearest-10 of 200 + (raw/22)×600, clamped 200–800
- `predictedRange(raw)` = estimate ±40, clamped 200–800
- Sanity: 0→200 (200–240) · 8→420 · 11→500 · 12→530 · 17→660 · 22→800 (760–800)
Defined identically in `server-src/actions.ts` and `public/fold/fold.js`.
If Manar wants a different scale/range width, it is a two-function change.

## Changes (website repo)
1. `public/fold/fold.js` — on-screen results:
   - Before: headline "12 out of 22 — Close — with named gaps."
   - After: headline "Estimated score: 530 out of 800 — Close — with named gaps."
     plus a new line: "Your predicted score range: 490–570 on the Math SAT,
     estimated from how these hard questions went."
   - (The results page already told students the email carries "your
     predicted score range" — now it actually does.)
2. `server-src/actions.ts` — results email (`assessmentDrafts`, the live
   sheetDraft-era results email):
   - Before: "Your free SAT assessment result: 12 out of 22 — “Close — with named gaps.”"
   - After: "Your free SAT assessment result: an estimated 530 out of 800 — predicted range 490–570 — “Close — with named gaps.”"
   - Stale sentence removed: "We don't predict a score; we name the exact
     concepts…" → "The estimated score and range above come from how these
     hard questions went; the analysis names the exact concepts…"
   - Retake comparison (paid only): "Last time: X out of 22. This time: Y out
     of 22 — up N from last time." → "Last time: an estimated A out of 800.
     This time: an estimated B out of 800 — up N points from last time."
     (delta now computed on the scaled estimates)
   - Recommendation line: "Starting from 12 out of 22, that runway…" →
     "Starting from an estimated 530 out of 800, that runway…"
   - Owner notification: subject "…scored 12/22" → "…scored an estimated
     530/800"; body "Score: 12 out of 22" → "Estimated score: 530 out of 800
     (predicted range 490–570); raw: 12 of 22 correct" (owner keeps the raw
     count as internal data).

## Deliberately untouched
- Stored/submitted score stays the raw count (0–22); the 22-question
  assessment and all scoring math unchanged.
- In-test progress text ("Question 3 of 22", "12 of 22 answered",
  owner-dashboard "on question X of 22") — navigation, not results.
- Internal action description at actions.ts ("Stores a completed
  22-question assessment: … score out of 22 …") — describes the stored
  field, never presented to students/parents.
- Approved email drafts in ~/workspace/goals/open-items-list/files/
  approved-emails/ — NOT edited (await her verdict). Audit of that folder:
  the HTML drafts contain ZERO "out of 22"; scenario-2-spec-DRAFT.md
  mentions it only in status notes describing the stale live email and the
  Dec 20 ruling itself ("score /800 (never 'out of 22')").

## Academy repo
No change needed — verified: the Academy already presents attached
assessment results out of 800 only (`attachAssessmentResult`: "score out of
800"; Progress page copy "your score out of 800"). Zero "out of 22" in any
Academy results context. See the matching note in academy-public.

## Deploy
Website commit is NOT deployed (manual Render deploy handled separately).
