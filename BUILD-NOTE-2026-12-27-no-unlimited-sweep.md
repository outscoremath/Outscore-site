# BUILD NOTE — Dec 27, 2026 — No-"unlimited" sweep (website)

Owner ruling Dec 27, 2026 (restating her standing rule): the AI tutor must
never be described as unlimited, anywhere — "It should never say unlimited.
It should never say anywhere unlimited." The tutor cap is 30
questions/student/day (already stated in the Terms, line 728 — unchanged)
and is never marketed as unlimited.

## Found and fixed (public/index.html)

1. Value-stack label (was line 168):
   - OLD: "24/7 AI-trained instructor - instant answers"
   - NEW: "Built-in AI tutor - instant answers"
2. Value-stack panel (was line 169):
   - OLD: "Your teen can ask any math question any time and get an instant answer, right under any video, example, or practice question."
   - NEW: "The built-in AI tutor sits right under any video, example, or practice question — your teen can ask the moment they're stuck and get an instant answer."
3. Join checklist item (was line 655):
   - OLD: "24/7 AI-trained instructor - instant answers — Your teen can ask any math question any time and get an instant answer, right under any video, example, or practice question."
   - NEW: "Built-in AI tutor - instant answers — The built-in AI tutor sits right under any video, example, or practice question — your teen can ask the moment they're stuck and get an instant answer."

Wording only — tone and layout unchanged. The replacement mirrors the
Academy's approved "Help When You're Stuck" framing. The cap number is NOT
added to marketing copy.

## Checked, no change

- The word "unlimited" itself: zero hits in this repo (the only prior one
  was in the waitlist draft removed earlier on Dec 27).
- "Check it any time" (progress report, lines 185/659) and "contact us …
  at any time" (privacy, line 703) are not tutor claims — left as-is.
- Terms line 728 already states the 30/day cap — left as-is.

Deploy: manual Render deploy of outscoremath-site required after push.
