# Build Note — Premium plan-option format, /join pay page (Dec 27, 2026)

Owner order, live, Dec 27, 2026, 12:37 AM EST: "How do other sites do
it? Why don't you optimize it so that we look premium?" She flagged the
pay-page plan radios repeating the period twice in every line.

## Change (public/fold/fold.js JOIN_PLANS + row render; public/fold/fold.css)

Before (one line per radio row):
- "Monthly — $49 per month"
- "Every 3 months — $119 every 3 months"
- "Every 6 months — $199 every 6 months"

After (bold first line = period name + total price; second line smaller
and muted = per-month equivalent / savings):
- "Monthly — $49" / "per month"
- "Every 3 months — $119" / "≈ $40/month · Save 19%"
- "Every 6 months — $199" / "≈ $33/month · Save 32%"

Implementation: JOIN_PLANS `per` field replaced by `sub`; the row now
renders `.jpr-main` + `.jpr-sub` spans inside `.jpr-text` (flex column);
new CSS rules for `.jpr-main` (16px, 600) and `.jpr-sub` (13px, 400,
#5a6478). The hidden annual plan row definition is unchanged in
substance (sub: "per year") and stays hidden.

Untouched, exactly as ordered: the ?plan= pre-selection behavior and
the "You pay $X today. It renews automatically…" sentence under the
form (separate PLANS table, lines ~921–923 / ~984 of fold.js).

Math verified: 119/3 = 39.67 → ≈$40 · 199/6 = 33.17 → ≈$33 ·
savings vs monthly: (147−119)/147 = 19.0% · (294−199)/294 = 32.3%.

Academy join view changed in the same pass — see the academy repo's
BUILD-NOTE-2026-12-27-premium-plan-format.md.

⚠️ MANUAL Render deploy of outscoremath-site still needed for this
commit (deploy is handled separately, not by this change).
