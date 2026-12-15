/*
 * overrides11.js - RETIRED Dec 15, 2026.
 *
 * The desktop-only summary layer that used to live here moved into
 * overrides16.js, which renders the same grouped summary lines in BOTH
 * the desktop comparison table and the phone (<= 640px) tier cards,
 * and collapses the full feature lists by detaching their rows from
 * the DOM (not by hiding them), so no empty striped rows can appear.
 *
 * This file is intentionally a no-op now so it cannot inject a second,
 * conflicting set of summaries or expanders. The <script> tag for it
 * in index.html is harmless and is left in place.
 */
(function () {
  /* overrides11 retired - see overrides16.js */
})();
