# Unified sign-in — build note (Dec 21, 2026)

Owner ruling (Dec 21, 2026): ONE account, one password across
outscoremath.com and the Academy. The person icon on the homepage and in
the Academy is the same account; nobody creates a second account.

## What shipped in this repo (website)

The one-account bridge, mirrored with the Academy side
(`server-src/actions.ts`):

- New secret-gated server-to-server actions (shared
  `ACCOUNT_BRIDGE_SECRET` env, set on BOTH services; compared as
  SHA-256 digests): `bridgeVerifyCredentials`,
  `bridgeProvisionAccount`, `bridgeSyncPassword`. The Academy exposes
  the same trio; both sides call each other over the existing
  POST /actions contract.
- `logIn`: local verify first. On failure, the Academy is asked to
  verify the same email + password; on a yes, the website account is
  created (or its password brought into line — link, never duplicate)
  and the login succeeds. On any local success, the just-verified
  password is synced to the Academy (fire-and-forget), so missed syncs
  heal at the next sign-in.
- `createAccount`: provisions the same account in the Academy
  (fire-and-forget).
- Passwords cross only inside these HTTPS server-to-server calls at
  the moment of sign-in / sign-up; each side stores only its own salted
  hash; nothing is logged. If the secret is unset or the Academy is
  unreachable, every bridge call no-ops and local auth behaves exactly
  as before — nobody is locked out by the bridge. Bridged accounts are
  created with access "Free account", same as a normal signup.

No website UI change: the header person icon and account dialog already
exist here; the Academy gained the matching icon + dialog in its repo.

## Env needed on this service (Render: outscoremath-site)

- `ACCOUNT_BRIDGE_SECRET` — the shared secret (same value on the
  Academy service). Without it the bridge is inert (local auth only).
- `ACCOUNT_BRIDGE_PEER_URL` — optional; defaults to
  `https://outscore-academy.onrender.com`.

## Local verification (scratch DBs, both servers local, Dec 21, 2026)

- Academy account created while the website was down → first website
  login succeeded via bridge verify and created the account (link, no
  duplicate). Reverse direction likewise.
- New account created on either side → sign-in on the other side
  worked immediately (provisioning).
- Wrong password rejected on both sides; wrong bridge secret refused
  by both services.
- Academy password reset → website accepted the new password and
  rejected the old one (sync).

## Still to do after this commit (host-side, in order)

1. Set `ACCOUNT_BRIDGE_SECRET` on BOTH Render services (the value is
   in the hand-off; it is never stored in this repo).
2. Deploy this commit (manual Render deploy of outscoremath-site).
3. Re-run the cross sign-in checks against the live services.
