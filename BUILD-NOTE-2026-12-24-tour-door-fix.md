# Build note — Tour door fix (Dec 24, 2026)

## Owner correction (Manar, live call Dec 24, 2026, ~9:40 AM EST)

The "Still not sure? Tour the Academy for free." pill is the homepage's only
app DOOR (her Dec 23 ruling): clicking it takes the visitor INTO the Academy
app. The welcome video lives at the front of the Academy — it was never
supposed to play on the homepage. Builds befc948 and 15ef464 (earlier the
same morning) misread that and made the pill open the welcome video in an
inline player under the pill, leaving no way from the front page into the
Academy. She also asked for the pill to stand out as a button: a different
color — blue with white inside — so visitors know it's there.

## What changed

- `public/index.html`
  - Removed the `#tour-player` inline player block (video + poster) added by
    befc948/15ef464. The welcome video no longer plays anywhere on the
    homepage.
  - The pill is now a plain link: `href="https://outscore-academy.onrender.com"`
    (the Academy app front, where free visitors land with the welcome video
    and Concept One open). The onclick reveal handler is gone.
  - Wording unchanged: "Still not sure? Tour the Academy for free."
  - The in-file comment was rewritten to record this correction so the door
    is not turned back into a player.
- `public/fold/fold.css`
  - `.tour-pill` restyled from white/outline to a filled button: solid brand
    navy `#1B2A4A` (`var(--navy)`) background, white `#FFFFFF` text, same
    pill shape (border-radius 999px), same padding/min-height. Hover darkens
    to `var(--navy-deep)`.

## Untouched

- Hero (locked), the commercial v4 player (the only video left on the
  homepage), and everything else on the page.

## Verification (pre-push, on the files as committed)

- `grep -rn "tour-player" public/` → no matches.
- `grep -rn "video-welcome" public/` → no matches.
- Pill line reads: `<a class="tour-pill" href="https://outscore-academy.onrender.com">Still not sure? Tour the Academy for free.</a>`
- Only remaining `.mp4` in index.html: `./assets/video-commercial-homepage-story-v4.mp4` (the commercial, as intended).

## Deploy

NOT deployed — website deploys are manual via the Render dashboard
(service `outscoremath-site`). Parent agent handles the dashboard deploy of
this commit.
