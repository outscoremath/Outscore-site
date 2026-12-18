// overrides46.js
// Open at the top (Dec 18 owner report). Reversible layer - touches nothing else.
// Diagnosis: no layer sets location.hash on load, and the only scrollIntoView
// in the repo is overrides43's Claim click handler (click-only, never on
// load). Nothing in the layers sets history.scrollRestoration either, so
// the browser's default restoration ('auto') stays in effect: reopening or
// reloading the tab puts the visitor back where they last scrolled - on the
// owner's phone that was the "STEP 1" label on the free two-page summary
// card in the Free resources section, near the bottom of the page. A tab
// URL left over from an earlier in-page click can also carry a hash
// (#assessment) that jumps the page down on open.
// This layer: turn scroll restoration off ('manual'), and on a load whose
// URL has NO hash, return the page to the very top - at once, on window
// load, and again briefly afterwards, to beat late renders or focus jumps.
// A load WITH a hash is left alone, so in-page anchor links (#assessment,
// #membership) keep working, and later clicks (for example the Claim
// button scrolling to its form) are not touched.
// Defensive, idempotent: top-frame only.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try {
    if (window.top !== window.self) return;
  } catch (e) {
    return;
  }
  if (window.__OS46) return;
  window.__OS46 = true;

  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  } catch (e) {}

  function hasHash() {
    try { return !!(window.location && window.location.hash); } catch (e) { return false; }
  }

  function toTop() {
    if (hasHash()) return;
    try {
      if (window.scrollY) window.scrollTo(0, 0);
    } catch (e) {}
  }

  toTop();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', toTop);
  }
  window.addEventListener('load', function () {
    toTop();
    setTimeout(toTop, 400);
    setTimeout(toTop, 1200);
    setTimeout(toTop, 2500);
  });
  setTimeout(toTop, 600);
  setTimeout(toTop, 1800);
})();
