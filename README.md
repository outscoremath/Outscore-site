# OutScoreMath site — standalone port (staging)

A faithful port of the Hatch Space `outscore-math-academy-website`, built
Dec 2, 2026 per `../site-public-launch-plan-dec2.md`. It serves the
artifact's own built client and runs the artifact's own action logic —
nothing about the site's behavior, copy, forms, or questions is rewritten.

## Layout

- `public/` — the artifact's built client (synced from `client/dist`).
- `server-src/` — the artifact's `server/src/actions.ts` + `schema.ts`,
  synced verbatim. Action logic lives here and ONLY here.
- `migrations/` — the artifact's 4 Drizzle SQL migrations, applied in order.
- `server.ts` — Bun server: static files + the `POST /actions`
  `{action, args}` → `{data}`/`{error}` contract the client speaks
  (dispatch is case-insensitive, matching the Hatch runtime).
- `db.ts` — bun:sqlite + Drizzle; DB at `DB_PATH` (default `data/site.db`;
  on Render, `/data/site.db` on the persistent disk).
- `worker.ts` — mail worker: polls `email_deliveries` for queued rows and
  sends them via the Gmail API as the brand, attaching `assets/sheet.pdf`
  when the row asks for the sheet. **Sends nothing at all until the three
  GMAIL_* env vars are set** (Manar's one-time Google OAuth consent).
- `assets/sheet.pdf` — the FINAL Dec 2 concept summary, bundled (this is
  what guide/results emails attach in the port).
- `seed.ts` + `seed-deliveries.json` — the 12 real queue rows captured from
  the live site through its own actions on Dec 2, inserted once into an
  empty DB so the port's queue matches the live one exactly.
- `sdk-shim/` — a stand-in `@hatch/space-sdk` exporting only what
  actions.ts uses at runtime (`defineAction`, `z`).
- `Dockerfile` + `render.yaml` — the Render deploy (Starter web service +
  1 GB persistent disk).

## Deliberate differences from the Hatch runtime

- Email dispatch: the Hatch model (a background agent sends via the Gmail
  connector and reports back) is replaced by `worker.ts` polling the same
  queue table. Queue rows, subjects, and bodies are untouched.
- `ctx.agent.spawnTask` is a log-only shim; `ctx.invalidateQueries` is a
  no-op (no runtime invalidation push). Visitor-facing forms show their own
  confirmations, so this is invisible to visitors.
- Data: leads and assessment_results start empty. No site action exposes
  those rows and the artifact's `app.db` is never read directly (house
  rule). All 7 leads / 2 results in the live store are Manar's own test
  signups (Dec 2 audit), so nothing real is lost; if she wants them
  preserved, a builder-side export must happen before cutover.

## Run locally

```bash
bash sync.sh      # refresh server-src/, migrations/, public/, assets/sheet.pdf
bun install
bun run seed.ts   # once, into an empty DB
bun run server.ts # http://localhost:8787
```

Verified locally Dec 2, 2026: page + assets serve; getEmailStatus
reproduces the live queue counts (2 queued / 0 sent / 10 failed);
submitLead saves the lead and queues the current sheet email;
save/getAssessmentProgress round-trips; submitAssessment stores the
result and queues the full-concept-analysis email + owner notification;
the mail worker stays idle and sends nothing without credentials.

## Deploy (after Manar's sitting — see friday-readiness-dec2.md §1 update)

1. Re-run `bash sync.sh` so the port carries the artifact's final build.
2. Connect this folder to the Render service from `render.yaml`; first
   deploy lands on the `*.onrender.com` staging address.
3. QA staging against the checklist in `../site-public-launch-plan-dec2.md`
   §5, on a phone-width render.
4. Set GMAIL_CLIENT_ID / GMAIL_CLIENT_SECRET / GMAIL_REFRESH_TOKEN in the
   Render dashboard (from Manar's OAuth consent) — mail starts flowing to
   queued rows only after the queue cleanup in
   `../email-queue-inventory-dec2.md` is approved; do NOT let the worker
   loose on the stale test-era rows.
5. Attach the custom domain in Render, then do the Porkbun DNS records in
   Manar's signed-in session (exact clicks in the readiness file).
6. Verify https://outscoremath.com on the rendered page, then add the
   three Linktree buttons.
