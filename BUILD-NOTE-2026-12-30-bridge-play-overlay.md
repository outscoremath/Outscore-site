# Build Note — Homepage story-video play overlay — Dec 30, 2026

Owner ruling Dec 30, 2026, ~3:02 AM ET (voice call, from her photo of the
homepage bridge video): "Can we add the little play button in the middle of
the page? Like make it small, doesn't have to be big, where they just play
it instead of like scrolling down."

## What changed (overlay only — video file, poster, hero layout untouched)

1. **public/index.html** — inside `.bridge-video`, after the `<video>`, a
   `<button type="button" class="bridge-play" aria-label="Play video: the
   OutScore Math Academy story">` containing an inline SVG triangle
   (`M8 5v14l11-7z`). Dated comment records the ruling.
2. **public/fold/fold.css** — `.bridge-video` gains `position:relative`.
   New `.bridge-play` rule: absolutely centered (`top/left 50%` +
   `translate(-50%,-50%)`), 56×56px circle, `background:var(--gold-bright)`
   (#F5B301), SVG `fill:#1B2A4A`, soft shadow, slight hover scale;
   `.bridge-play[hidden]{display:none}`.
3. **public/fold/fold.js** — new `wireBridgePlay()` (called first in
   `init()`): syncs the button's `hidden` attribute to `video.paused` on
   `play` / `pause` / `ended` events and on init; clicking the button calls
   `video.play()` (promise rejection swallowed). Native controls are never
   touched and stay available during playback.

Behavior matches the Academy welcome-video overlay shipped the same night
(Academy commit 6e0a98c): shows on poster / paused / ended, hides while
playing, returns on pause. Size is 56px (hers: "make it small") vs the
Academy's 64px.

## Verification (local, render-tools/verify-bridge-play-overlay-dec30.js)

Static server over repo/public/, headless Chrome, widths 1280 and 390 —
ALL markers PASS at both widths:

- CENTER_OK — overlay center vs video center: dx=0, dy=0 at both widths.
- SIZE_OK — 56×56px at both widths.
- COLORS_OK — background rgb(245,179,1) (#F5B301); triangle fill
  rgb(27,42,74) (#1B2A4A).
- VISIBLE_ON_LOAD_OK — video paused on load, overlay displayed.
- CLICK_PLAYS_OK — a real mouse click on the overlay started playback
  (paused=false, currentTime ≈2.4s after 2.5s).
- HIDES_WHILE_PLAYING_OK — overlay `hidden` + display:none while playing.
- RETURNS_ON_PAUSE_OK — overlay visible again after pause.

Screenshots (in ~/workspace/site-fold-dec18/render-tools/):
bridge-play-overlay-desktop-1280-poster-dec30.png,
bridge-play-overlay-desktop-1280-playing-dec30.png,
bridge-play-overlay-phone-390-poster-dec30.png,
bridge-play-overlay-phone-390-playing-dec30.png.
Visual check of the desktop poster shot: gold circle with navy triangle
sits dead-center on the "STUCK IN THE RETAKE LOOP?" poster; the native
control bar is unchanged at the bottom.

## Deploy

Commit **9f8bdf0**, pushed to origin main (a parallel job's commit 10137ae
landed on top minutes later; 9f8bdf0 is its ancestor). Auto-deploy is ON
for this site; the deploy took several minutes to land tonight, then
shipped 775d104 + 9f8bdf0 + 10137ae together. Live verification followed:

- Curl of https://outscoremath.com/ — `bridge-play` present, the old card
  title gone, `wireBridgePlay` present in the live fold.js.
- Full behavioral run of verify-bridge-play-overlay-dec30.js against the
  LIVE site (via the 127.0.0.1:8899 relay proxy): ALL 7 markers PASS at
  both 1280 and 390 — centered dx=0/dy=0, 56×56, gold/navy colors, visible
  on load, click plays (currentTime ≈2.1s), overlay hides while playing,
  returns on pause. The screenshots listed above were re-captured from the
  live run (same filenames).
