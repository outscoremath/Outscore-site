# Build Note — Target score defaults to 800 everywhere (Dec 23, 2026)

**Owner standing rule** (Manar, live call Dec 23, 2026, ~11:49 PM EST): "Anytime you ask for a target anywhere on the site, anywhere, anywhere, anywhere — always, always, always default the target to 800. In case they don't select it, always leave it at 800."

## Pickers found

### Website (this repo)
Three target-score pickers, all in `public/index.html`, all fed by `public/fold/fold.js`, all stored by `server-src/actions.ts`:

| Picker | Where | Stored by |
|---|---|---|
| `#a-target` | Assessment intake form ("Pick your target math score") | `submitAssessment` (+ companion lead row) |
| `#c-target` | Free two-page summary claim form ("Pick your target math score") | `submitLead` kind `sheet` |
| `#j-target` | Join step-1 form ("Student's target math score") — currently hidden since the Dec 23 join-checkout fix, but still on the site, so the rule was applied to it too | `submitLead` kind `join` |

The owner dashboard (`public/owner-dashboard.html`) only *displays* a saved target — it is not a picker, no change.

### Academy (`~/workspace/academy-public`)
**No target-score field exists there.** Searched client and server for `targetScore` / `target_score` / `goalScore` / "goal score": zero hits. `attachAssessmentResult` carries only the assessment score, date, and gap concepts. Nothing to change, nothing deployed.

## What changed (website only)

1. **`public/index.html`** — in all three selects, the 800 option is now `<option value="800" selected>800</option>`, so every picker shows 800 pre-selected. A dated comment recording the rule sits above the assessment picker. Options and range are **unchanged** (still 400–800 in steps of 10, placeholder option kept) — the older open question about the range (400–800 vs 0–800) was deliberately NOT resolved.
2. **`public/fold/fold.js`** — all three submit handlers now read the picker as `value || "800"` (claim, assessment, join), so an empty value can never be submitted as blank.
3. **`server-src/actions.ts`** — an unset `targetScore` now saves as **800** instead of null:
   - `submitLead`: `args.targetScore ?? 800`
   - `submitAssessment`: `args.targetScore ?? 800` in both the `assessment_results` insert and the companion `leads` insert.
   
   A target the visitor actually picks is saved exactly as picked — the default only fills an empty value.

## Verification (local, scratch DB)

Ran the production server locally (Bun, `server.ts`, scratch DB at `/tmp/target800-test/site.db`, mail worker unconfigured — nothing sent):

- Served homepage contains all three selects (`#a-target`, `#c-target`, `#j-target`), each with `<option value="800" selected>800</option>` — 800 is the rendered default in every picker.
- `submitLead` (kind `sheet`) with **no** targetScore → saved `target_score = 800`.
- `submitLead` (kind `join`) with explicit targetScore 650 → saved `650` (visitor's choice respected).
- `submitAssessment` with **no** targetScore → `assessment_results.target_score = 800` and companion `leads` row `target_score = 800`.
- `node --check` on `fold.js` clean; the running server loaded the edited `actions.ts` and executed all three actions against it.

## Commits & deploy status

- Code: **`27e9011`** (this repo, `main`) — pushed to origin.
- This note is committed on top of it.
- **Website deploy: MANUAL step still needed.** outscoremath-site does not auto-deploy. In the Render dashboard: service `outscoremath-site` → Manual Deploy → Deploy latest commit. Until that runs, the live site still shows the old no-default pickers. This change will ride the same deploy as the Dec 23 join-checkout fix (`55dcd95` / `630a264`) if that hasn't been deployed yet either.
- Academy: no change, no deploy.
