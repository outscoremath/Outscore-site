# Build note — Homepage Story commercial v5.2 swap (Dec 25, 2026)

## Owner approval (Manar, Dec 25, 2026, ~12:37 AM EST)

Homepage Story v5.2 approved in chat: "This is now perfect — go ahead and
update." She also confirmed the click thumbnail: the homepage keeps the
Retake Loop poster she already approved (her screenshot of the live
homepage shows it in place under the "We Built the Academy Backwards"
headline).

## What v5.2 is

Same Homepage Story commercial as v5/v5.1 with her three Dec 24 fixes
baked in (loop arrow rebuilt from the thumbnail's own geometry, real
assessment panel in the discovery beat, new sign-off), plus the closing
line re-voiced in the same voice (Aria, avocado_v2:MAI_01, speed 114):
the video now ENDS on "The only affordable and effective way to master
the Math SAT." — spoken, captioned, and on the end card. "Math made
simple, until it clicks" appears nowhere in v5.2. 134.73s, 1080×1920.
Build record: channel project, scripts-homepage-story-v5.2-dec25/ +
BUILD-NOTE-2026-12-25-v52.md.

## What changed

- `public/assets/video-commercial-homepage-story-v5.2-dec25.mp4` — NEW
  file, copied byte-identical from the channel project files
  (10,439,071 bytes, MD5 af7fe6690a66d24cf4b43d3ccd112436).
- `public/index.html` — ONE line: the commercial player's `<source>`
  src changed from `./assets/video-commercial-homepage-story-v4.mp4`
  to `./assets/video-commercial-homepage-story-v5.2-dec25.mp4`.

## Untouched

- Poster: `./assets/video-commercial-poster-retake-loop-dec20.jpg`
  stays exactly as is — her approved click thumbnail.
- The v4 mp4 stays in `public/assets/` (never delete; revert = point
  the source line back at it).
- Hero (locked), the "We Built the Academy Backwards From the Score
  Your Teen Needs." headline, and everything else on the page.

## Verification (pre-push, on the files as committed)

- `git diff public/index.html` → exactly one line changed (the source
  src); poster attribute unchanged.
- Copied mp4 MD5 matches the verified v5.2 master file.

## Deploy

Website deploys are manual via the Render dashboard (service
`outscoremath-site` → Manual Deploy → Deploy latest commit); there is
no Render API key or deploy hook on this machine. This commit goes live
at that dashboard step. After it runs, verify https://outscoremath.com/
serves the v5.2 source line + Retake Loop poster and that
/assets/video-commercial-homepage-story-v5.2-dec25.mp4 returns 200 at
10,439,071 bytes.
