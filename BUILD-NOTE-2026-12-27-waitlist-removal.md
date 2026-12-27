# Build Note — Dec 27, 2026 — Waitlist email drafts removed (website)

Owner ruling (Dec 27, 2026, voice call ~5:15 PM EST, pre-launch audit Q11 /
finding 10): "We're no longer doing waitlist. Get rid of the waitlist."

## Removed — server-src/actions.ts only

1. **`membershipDrafts()`** (was lines 358–398) — the membership waitlist
   draft pair (customer confirmation + owner notification). Its body carried
   the stale claims the audit flagged: "unlimited email help", old prices
   "3 months for $99 … 1 year for $299", "a growing practice bank … starting
   at 112 with new questions added every month", and repeated "SAT Math
   Academy" naming.
2. **`waitlistDrafts()`** (was lines 289–331) — the workshop waitlist draft
   pair. Exclusively waitlist-serving.
3. **`schoolDrafts()`** (was lines 400–440) — the school waitlist draft pair.
   Exclusively waitlist-serving.
4. **`submitLead` dispatch** — the "waitlist" / "membership" / "school"
   branches are gone. Draft selection is now: kind "sheet" →
   `[sheetDraft(...)]`, otherwise `[guideDraft(...)]`. The existing
   no-dispatch behavior for kind "join" is unchanged.
5. **`submitLead` request schema** — kind enum is now
   `["sheet", "guide", "join"]` (waitlist/membership/school submissions are
   rejected at validation); action description updated to "Stores an email
   capture: free sheet request or guide interest."

## Kept, deliberately

- `sheetDraft` (free two-page concept summary — Scenario 1), `guideDraft`,
  and `assessmentDrafts` (assessment results, incl. the Q6 /800 score format)
  are byte-identical to before.
- The live front end never submitted the removed kinds: `public/fold/fold.js`
  only ever posts kind "sheet" and kind "join" to `submitLead`, so no live
  form or flow changes behavior.
- `CUSTOMER_FACING_KINDS` still lists the three waitlist delivery kinds —
  kept so any already-queued delivery rows of those kinds keep their
  intended HTML formatting. No new rows of those kinds can be created now.
- Owner lead statistics (actions.ts + dashboard-actions.ts) still count
  stored leads of the removed kinds, and schema.ts comments still name the
  stored values — both describe historical signup DATA, which was not
  touched. No tables, rows, or queued deliveries were deleted.
- One waitlist mention remains inside the live assessment-results email
  body (assessmentDrafts): "When workshop enrollment opens, the waitlist on
  the site hears first." Left in place — it is copy inside a different,
  live email, not a waitlist draft; changing it is an email-copy decision
  for the owner.

## Same change in the artifact source

The matching server file in the web artifact
(`outscore-math-academy-website`, server/src/actions.ts) carried identical
drafts; the identical removal was dispatched through the artifact edit
builder the same day (the repo's sync.sh pulls from the artifact, so both
copies must match).

## Verification

- `bun build server-src/actions.ts` transpiles clean (228 KB bundle, no
  errors); the built output contains none of "unlimited email help",
  "starting at 112", "$99", or "$299" waitlist text.
- Grep of the repo: no remaining references to the three removed functions.

NOT deployed — awaits the manual Render deploy, handled separately.
