# Guide v8.1 — stale-line fix (Dec 22, 2026)

One-line correction to the Guide deliverable. The v8 PDF's answer-key intro (page 130) still read "Answers to all 295 practice problems" — the v7 count, carried verbatim from the v3 source text — while the Guide has 323 practice problems. Manar ruled Dec 22, 2026 (~8:05 PM EST) that a known outdated line is fixed, never left.

- `assets/guide.pdf` replaced byte-for-byte with Guide v8.1 (`guide-merged-v8.1-dec22.pdf`, 159 pp., md5 `fc1066bca7102dd46b9a8fd584bff447`; was v8, md5 `11e5d0a0628b079ef08b74a7a8b1b1fc`). Still server-side only — NOT in `public/`, no public URL.
- v8.1 is text-identical to v8 except that one line on page 130 (verified by page-by-page text diff of the two PDFs: only page 130 differs, only that line; counts unchanged: 254 worked examples / 323 practice problems / 59 concepts).
- Build: project script `build-guide-v8.1-dec22.py`, note `build-guide-v8.1-dec22.md` (faceless-math-teaching-channel `hidden_files/`). v8.1 is the Guide of record; the Latest Full Guide space was swapped to v8.1 in the same pass.
- No site copy changes (public copy already states v8's real numbers). NOT deployed — rides the next manual Render deploy.
