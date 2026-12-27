# Build Note — Dec 27, 2026 — "Precision SAT Math Prep" exception revert (website)

**Owner ruling (Manar, Dec 27, 2026, 1:29 PM EST):** "Precision SAT Math Prep" stays as the ONE branded exception to the naming rule (standalone subject = "Math SAT"; with Academy following = "SAT Math Academy"). The naming sweep's flip of this one line (commit 51cd10b) is reverted; the other 70 flips in that commit stand untouched.

**Change (public/index.html, hero H1, line 101):**
- "Precision Math SAT Prep" → "Precision SAT Math Prep"

Nothing else changed. This commit awaits the manual Render deploy of outscoremath-site (handled separately).

**SUPERSEDED the same day (Dec 27, 2026, 1:31 PM EST):** Manar reversed the 1:29 PM ruling minutes later — she likes "Precision Math SAT Prep" for this line. The revert above (commit b719717) is undone; the hero is back to the naming sweep's "Precision Math SAT Prep" (as in commit 51cd10b). Final state: "Precision Math SAT Prep" everywhere, no exception. The full website state (all 71 sweep flips) still awaits the manual Render deploy.
