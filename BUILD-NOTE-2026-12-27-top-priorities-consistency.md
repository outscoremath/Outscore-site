# Build Note — Dec 27, 2026 — Top Priorities wording consistency sweep (website)

Owner ruling (Dec 27, 2026, 1:38 PM EST, audit Q5): every description of Top
Priorities on the website must carry her approved canonical sentence in
substance, word for word at the core:

> "built from your assessment, then refined by your practice and every timed test"

Elaboration around it is fine; the core claim must be identical everywhere —
no variants. The "Roadmap" name for Top Priorities is removed. Parent-voice
possessives ("your teen's / your student's practice") are acceptable
elaboration. The Academy repo already matches and was not touched. Pricing,
the Precision hero, and everything else untouched. NOT deployed — awaits the
manual Render deploy, handled separately.

## Instances changed (7 spots, 2 files)

### public/index.html

1. **Homepage intro (was line 133)**
   - Before: "Inside the Academy, your teen's diagnostic automatically builds their Top Priorities Roadmap—and their practice and every timed test keep refining it—showing them exactly what to study first, …"
   - After: "Inside the Academy, your teen's Top Priorities are built from your assessment, then refined by your teen's practice and every timed test—showing them exactly what to study first, …"
   - ("Roadmap" name and the "diagnostic builds / keep refining" construction removed.)

2. **"What's included" stack — roadmap row label (was line 176)**
   - Before: "A personalized roadmap from your assessment"
   - After: "Your Top Priorities, built from your assessment"

3. **"What's included" stack — roadmap row panel (was line 177)**
   - Before: "The assessment results become a step-by-step study plan that starts with the concepts worth the most points — and the plan keeps refining as your student practices and takes each timed test."
   - After: "Your Top Priorities are built from your assessment, then refined by your student's practice and every timed test — starting with the concepts worth the most points, so your student always works on the next right thing."

4. **"What's included" stack — Top Priorities tab panel (was line 181)**
   - Before: "Built from the assessment, then refined by your student's practice and updated after every Sunday test, so your student always sees the next right thing to work on. And every priority points your student to exactly the right work — the lesson, the practice, the Guide chapter, and the Desmos lesson for that concept."
   - After: "Built from your assessment, then refined by your student's practice and every timed test, so your student always sees the next right thing to work on. And every priority points your student to exactly the right work — the lesson, the practice, the Guide chapter, and the Desmos lesson for that concept."
   - ("the assessment" → "your assessment"; "updated after every Sunday test" → "and every timed test".)

5. **/join "What you're getting" — roadmap item (was line 657)**
   - Before: "A personalized roadmap from your assessment — The assessment results become a step-by-step study plan that starts with the concepts worth the most points — and the plan keeps refining as your student practices and takes each timed test."
   - After: "Your Top Priorities, built from your assessment — Built from your assessment, then refined by your student's practice and every timed test — starting with the concepts worth the most points."

6. **/join "What you're getting" — Top Priorities tab item (was line 658)**
   - Before/after: identical sentence swap as instance 4.

### server-src/checkout-actions.ts

7. **Academy purchase receipt email (line 238)**
   - Before: "Start with the free Math SAT assessment using this same email - it builds your Top Priorities, which your practice and every timed test then keep refining: …"
   - After: "Start with the free Math SAT assessment using this same email - your Top Priorities are built from your assessment, then refined by your practice and every timed test: …"

## Checked and deliberately left

- Parent Hub and FAQ sections of index.html, public/fold/*, worker.ts,
  server.ts, seed.ts, public/owner-dashboard.html: swept for
  priorit*/roadmap/refin*/"Sunday test"/"study plan" phrasings — no other
  Top Priorities descriptions exist in this repo.
- "every Sunday test score" in the progress-report rows (index.html) is
  about the Progress Report, not Top Priorities — untouched.
- Two internal code comments in checkout-actions.ts (lines 51, 219) mention
  Top Priorities in passing; not customer-facing copy — untouched.

## Verification

Post-edit grep across the repo: "Roadmap/roadmap", "updated after every
Sunday", "keeps refining", "keep refining", "study plan" — 0 hits. Every
remaining Top Priorities description carries the canonical core.
