# Website forgot password — build note (Dec 21, 2026)

Owner ruling (Dec 21, 2026, live call): website + Academy are ONE
account (the unified sign-in bridge went live the same day), so the
website sign-in must offer Forgot password too — a person who can't
get in on one side resets on either side, with the same email and the
same flow. Before this build the website account dialog had only
Log in / Create free account; the Academy already had the full flow.

## What shipped in this repo (website)

### Client — `public/fold/fold.js` + `fold.css`
(mirrored into the fold source tree at `../fold/public/fold/`)

- A "Forgot password?" button (new `.dialog .forgot-link` style, a
  small bordered chip matching the dialog) sits under the Log in /
  Create free account buttons in the account dialog's logged-out view.
- Clicking it swaps the dialog to the forgot view — "Forgot your
  password?", the account-email field (carried over from the login
  form), "Email me a reset code", "Back to log in" — then to the
  reset view: the server's generic notice, a 6-digit code field, a
  new-password field with the same Show/Hide eye as the login form
  (`.pass-wrap` / `.pass-toggle`, the pattern from commit 5326187),
  "Set password & log in", "Send a new code", "Back to log in".
- A successful reset returns the account in the same shape as `logIn`,
  so the dialog finishes through the existing `finish()` path: the
  visitor is signed in, any guest cart merges, and a pending checkout
  resumes — exactly like a login.

### Server — `server-src/actions.ts`, `server-src/schema.ts`,
`migrations/0012_add_account_password_resets.sql`

- New table `account_password_resets` (migration 0012), mirroring the
  Academy's `student_password_resets`: account id, SHA-256 hash of the
  code (never the code itself), attempt counter, consumed-at,
  expiry. Only the newest unconsumed code per account is live.
- `requestPasswordReset { email }` → `{ sent, message }`: if an
  account uses the email, earlier unconsumed codes are consumed, a
  fresh 6-digit code is stored (hash only) with a 10-minute expiry,
  and the code is queued as an `email_deliveries` row of kind
  `password_reset` — sent by the existing mail worker through the
  site's Gmail transport as outscoremath@gmail.com, in the same
  branded format as the site's other customer mail (`password_reset`
  added to `CUSTOMER_FACING_KINDS`). The response is the Academy's
  generic one — it never reveals whether an account exists for the
  email.
- `resetPassword { email, code, newPassword }` → the `logIn` response
  shape. Mirrors the Academy's step 2 exactly: no active code, expired
  code (10 minutes), and burned code (5 wrong guesses, counted per
  attempt with tries-left messages) all refuse with the Academy's
  wording; a match consumes the code, sets the account's password
  (salted hash via the existing `makePasswordHash`), and returns the
  account signed in.
- ONE-ACCOUNT BRIDGE: on a successful reset the new password is
  synced to the Academy via the existing fire-and-forget
  `bridgeSyncPasswordToAcademy` — the same call `logIn` uses — so the
  new password signs in on both sides, exactly as an Academy-side
  reset already synced here. No bridge change was needed; the sync
  hook from the Dec 21 bridge build is reused.

### Deliberate scope notes

- Sending on this site is asynchronous (queued deliveries + the mail
  worker), unlike the Academy's synchronous privileged send, so
  `requestPasswordReset` cannot report a delivery failure in its
  response. If the worker cannot send, the code simply never arrives
  and the person requests a new one; each request replaces the prior
  code. The response contract (`sent` + generic message) is unchanged.
- An email that exists only in the Academy (created while the bridge
  was unconfigured) has no website account row, so a website reset
  request for it returns the generic message but queues nothing — the
  Academy's own Forgot password covers that account, and the bridge
  provisions both sides at sign-up, so this is a pre-bridge edge only.

## Local verification (Dec 21, 2026 — scratch DB, site server local,
stateful stub standing in for the Academy bridge peer)

- Migration 0012 applied cleanly on a fresh DB; `node --check` passed
  on both copies of fold.js.
- Action-level, end to end: createAccount → requestPasswordReset
  queued exactly one `password_reset` delivery (none for a
  nonexistent email, with the identical generic response) → wrong
  code refused with "4 tries left" → correct code (read from the
  queued email body) set the password → old password rejected by
  `logIn` (locally and via the bridge verify fallback) → new password
  accepted → reusing the consumed code refused ("no active reset
  code") → five wrong guesses burned a second code, after which even
  the correct code was refused.
- Bridge: the stub peer received `bridgeSyncPassword` carrying the
  new password after the reset — the Academy side converges on the
  reset password, verified, not assumed.
- Browser (headless Chrome, 390px phone width, the render-tools
  harness): person icon → dialog shows "Forgot password?" → forgot
  view carries the typed email over → "Email me a reset code" →
  reset view with the generic notice → code + new password entered,
  Show eye revealed the password → submit signed the visitor in
  (account stored, dialog closed), the stub received the bridge sync
  for the browser-set password, and `logIn` with it succeeded. Zero
  page errors.

## Deploy

Addendum (Dec 22, 2026): this commit (3e6f0d5) is now PUSHED. The
push block turned out to be the remote URL form: the configured
ssh://git@ssh.github.com:443 remote is reset by the egress proxy,
while the git@github.com: form (which ~/.ssh/config maps to
ssh.github.com:443) with the account key ~/.ssh/id_ed25519 pushes
fine. The remote URL has been switched to the working form. Still
true: site deploys are manual (Render dashboard, "Deploy latest
commit") and happen separately — 3e6f0d5 goes live at the next one.
Nothing else is
blocked: migration 0012 applies itself on first boot, and no new env
is needed — the bridge secret and the Gmail transport are already
configured on the service.
