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

## Correction — Dec 22, 2026 (later the same day): exact count reverted to "2,000+"

While the sweep above was running, Manar ruled on public question counts: NEVER an exact total that has to be chased across surfaces — public copy uses a rounded-down threshold that stays true as the bank grows ("2,000+" now; "3,000+" only when the bank is near 3,000). The exact "2,182" introduced above conflicts with that ruling, so it is reverted in a follow-up commit:

- `public/index.html` — meta description / og:description / twitter:description: "2,182 practice questions" → "2,000+ practice questions"; value-stack head: "2,182-question practice bank" → "2,000+ question practice bank"; join-section bullet: "2,182-question practice bank" → "2,000+ question practice bank".
- `public/fold/fold.js` — `home` and `join` meta descriptions: "2,182 practice questions" → "2,000+ practice questions".
- Same pass, per the same floor-claim ruling: the stale bullet clause "35 questions for every one of the 59 concepts" (value-stack panel + join bullet) → "35+ questions for every one of the 59 concepts" — 13 concepts now hold more than 35 after the gap-fill append, so the floor wording is the true one.

The Academy's internal bank total stays exactly 2,182 (data, loaders, getOverview) — only public/display copy uses the threshold. Still PUSHED ONLY — not deployed; rides the same next manual Render deploy on Manar's go.
