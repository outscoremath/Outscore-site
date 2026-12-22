# Bank count sweep — 2,065 → 2,182 (Dec 22, 2026)

Same-pass terminology/count sweep ordered Dec 22, 2026. The Academy practice-question bank total is now 2,182 (gap-fill load). Website copy updated:

- `public/index.html`
  - Meta description / og:description / twitter:description: "2,000+ practice questions" → "2,182 practice questions"
  - Value-stack head: "2,000+ question practice bank" → "2,182-question practice bank"
  - Join-section bullet: "2,000+ question practice bank" → "2,182-question practice bank" (the trailing "35 questions for every one of the 59 concepts" clause was left as-is — flagged to Manar, since 13 concepts now hold more than 35 after the gap-fill append)
- `public/fold/fold.js`
  - `home` and `join` meta descriptions: "2,000+ practice questions" → "2,182 practice questions"

Terminology check ("concepts," never "rules," for the 59 units): no student-facing "rules" unit labels found on the website. The only "rule" strings are genuine concept titles — Concept 17 "Radical Rules" and Concept 51 "Trig ratios and the cofunction rule" in `server-src/actions.ts` — left alone as true content names.

Left unchanged deliberately:
- Guide meta/copy "295 practice questions" / "235 worked examples" — that's the Guide PDF's own contents, a different number for a different thing.
- Waitlist email in `server-src/actions.ts` says the practice bank is "starting at 112 with new questions added every month" — a starting figure, not the bank total; flagged, not part of this sweep.

PUSHED ONLY — the website does not auto-deploy; this rides the next manual Render deploy on Manar's go.
