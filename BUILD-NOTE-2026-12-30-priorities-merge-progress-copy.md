# Build note — Dec 30, 2026 (~4:40 AM): Top Priorities merge + progress report copy

Owner rulings this pass:
- "Why are there two priority boxes?" (her screenshots, ~4:39 AM) → she tapped **"Merge them into one box"** (4:40 AM).
- Progress report: "make it better, it sounds like they only see it on Sundays" → first reword rejected ("You're not selling it enough") → selling version approved by her, with her clarification: **content changes apply to phone AND desktop ("it should go without saying"); only look/layout changes are desktop-only.**

Changes (all in `public/index.html`, one responsive file — phone + desktop both):
1. **Homepage value stack:** deleted the duplicate stack item "A Top Priorities tab that guides your student to close every gap." The surviving box "Your Top Priorities, built from your assessment" now ends with the deleted box's one unique line: "And every priority points your student to exactly the right work — the lesson, the practice, the Guide chapter, and the Desmos lesson for that concept."
2. **/join "What you're getting" list:** same merge — duplicate Top Priorities `<li>` deleted; surviving item extended with the same closing line.
3. **Live progress report copy** (stack panel + /join item, identical sentence both places). Old: "Check it any time: the assessment score, every Sunday test score, what your student practiced, what they got right, and where they are stuck — always up to date." New: "See it all, the moment it happens: the assessment score, every test score as soon as it's in, what your student practiced today, what they got right, and exactly where they're stuck. No guessing, no nagging — you always know how it's going."

Nothing else touched. No CSS, no layout changes.

**Addendum, same sitting (~4:42 AM):** Manar dictated an addition to the progress line — "filter by day week month since joining, see their progress and test progression." Verified TRUE before adding (her truth rule): the Academy Progress view has the range selector "Last 14 days / This week / This month / Since joining" (Dec 19, 2026 ruling, `academy-public/client/src/App.tsx` PROGRESS_RANGES) and shows the assessment score then each weekly test score in order. The sentence now reads, both places: "See it all, the moment it happens: the assessment score, every test score as soon as it's in, what your student practiced today, what they got right, and exactly where they're stuck. Filter by day, by week, by month, or since joining — and see their progress and their test progression. No guessing, no nagging — you always know how it's going."
