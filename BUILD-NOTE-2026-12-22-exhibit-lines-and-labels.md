# Build note — Assessment exhibits: invisible lines + struck labels (Dec 22, 2026, overnight sweep)

Overnight readability pass over the public website at 390 px (pages
audited locally from this repo: home, join, guide, privacy, terms,
refund policy, the full assessment flow, and all 7 assessment
exhibits). Pages themselves: no overflow, no clipped or tiny text;
the locked hero is untouched. The exhibits had real defects:

## 1. Exhibit diagrams rendered without their lines (all 5 SVG exhibits)

The exhibits' inline SVGs draw with the CSS token `var(--text)`
(76 uses across angles, scatter, graph14, tangent, panel20) — the
token name the Academy theme uses. This site's stylesheet
(`public/fold/fold.css`) never defined `--text` (the fold palette
calls its ink `--ink`), so every line stroked `var(--text)` computed
to `stroke: none` and text fills fell back to black. Verified in the
real assessment flow at 390 px: question 9's angles diagram showed
floating dots and labels (A, P, B, 35°, 40°) with NO lines at all —
the parallel lines and the A–P–B path were invisible.

Fix: one line in `fold.css` `:root` — `--text:#101828;`, an alias of
the existing `--ink` (same value the exhibits were authored against).
Verified after: Q9's lines compute to `rgb(16, 24, 40)` and the full
diagram renders (lines a/b, the Z path, both angle labels).

## 2. Labels struck through by linework (per-exhibit data fixes)

In `public/fold/assessment-data.js` (labels only; no question content
changed):
- panel20 triangles: "AB = 6" and "DE = 9" ran horizontally into the
  triangles' vertical sides — the digits sat ON the side line. Both
  labels now run vertically along their side (rotated −90°, centered
  on the side, clear of the line).
- panel20 cylinder: the radius label "6" sat on the top ellipse arc,
  which crossed the digit. Moved up, clear of the arc and the radius
  line.
- scatter: the trend-line label "y = 4x + 50" sat on the line, which
  crossed the text. Moved up-left so the line passes below it.

Re-rendered after the fixes at 390 px: all labels clear and readable.
The other exhibits (bacteria, twoway tables) and graph14's hatch
shading render as authored.

## Deploy

This commit is PUSHED ONLY. The website does not auto-deploy; these
fixes go live with the next manual Render deploy of
`outscoremath-site`, together with anything else pending.
