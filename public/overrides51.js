// overrides51.js
// Top bar "Join the Academy" goes to the Academy app (Dec 18, 2026). Reversible layer - touches nothing else.
//
// The Academy app is live at https://outscore-academy.onrender.com (Academy
// landing / sign-in page, Concept One open). The top frozen bar's
// "Join the Academy" button now lands there. That is the only Join entry
// point that changes: the /join form and every other entry point to it stay
// exactly as they are.
// The button's history: overrides43 renamed the top bar's "Free SAT Math
// Assessment" link to "Join the Academy", pointed it at /join, and attached
// a capture-phase click handler that navigates to /join. This layer runs
// after it and:
//   - points the same top-bar link at the Academy URL (re-asserted on an
//     interval, so a later app re-render or a later overrides43 pass cannot
//     silently point it back at /join), and
//   - intercepts plain left-clicks on it in the capture phase, before
//     overrides43's handler can run, and navigates to the Academy URL.
//     Modified clicks (Ctrl/Cmd/Shift/Alt) are left alone: they follow the
//     link's href, which is the Academy URL.
// The bottom bar ("Claim your free two-page summary", overrides43/49) and
// the price-card "Join" button (overrides38) are not touched, and
// overrides38's own ACADEMY_URL (still null, for its "Get notified" and
// sticky-bar buttons) is not edited, per the layer discipline; this layer
// uses the same Academy URL value that overrides38's ACADEMY_URL was
// reserved for.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  if (window.__OS51) return;
  window.__OS51 = true;

  var ACADEMY_URL = 'https://outscore-academy.onrender.com';

  function textOf(el) {
    return ((el.textContent || '') + '').replace(/\s+/g, ' ').trim();
  }
  function isFixedAtBottom(el) {
    var node = el;
    var depth = 0;
    while (node && depth < 8) {
      var pos = '';
      try { pos = window.getComputedStyle(node).position; } catch (e) { pos = ''; }
      if (pos === 'fixed') {
        var r = node.getBoundingClientRect();
        if (r.bottom >= window.innerHeight - 160 && r.top > window.innerHeight / 2) return true;
        return false;
      }
      node = node.parentElement;
      depth++;
    }
    return false;
  }
  // The top frozen bar's Join link: text "Join the Academy", not the
  // bottom bar, and sitting in (or under) the frozen header - a <header>,
  // a fixed/sticky ancestor near the top of the viewport, or the link
  // itself near the top. The bottom bar and in-page Join buttons fail this.
  function isTopJoin(el) {
    if (textOf(el) !== 'Join the Academy') return false;
    if (isFixedAtBottom(el)) return false;
    var node = el;
    var depth = 0;
    while (node && depth < 10) {
      if (node.tagName === 'HEADER') return true;
      var pos = '';
      try { pos = window.getComputedStyle(node).position; } catch (e) { pos = ''; }
      if (pos === 'fixed' || pos === 'sticky') {
        var r = null;
        try { r = node.getBoundingClientRect(); } catch (e) { r = null; }
        return !!(r && r.top <= 120);
      }
      node = node.parentElement;
      depth++;
    }
    var r2 = null;
    try { r2 = el.getBoundingClientRect(); } catch (e) { r2 = null; }
    return !!(r2 && r2.top <= 200);
  }
  function topJoinLink() {
    var links = document.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      if (isTopJoin(links[i])) return links[i];
    }
    return null;
  }
  function pointTopJoin() {
    var el = topJoinLink();
    if (!el) return false;
    try {
      if (el.getAttribute('href') !== ACADEMY_URL) el.setAttribute('href', ACADEMY_URL);
    } catch (e) {}
    return true;
  }
  // Capture-phase, on the document: runs before overrides43's capture
  // handler on the link itself, so a plain click can never reach /join.
  document.addEventListener('click', function (ev) {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var t = ev.target;
    var el = null;
    try { el = t && t.closest ? t.closest('a') : null; } catch (e) { el = null; }
    if (!el || !isTopJoin(el)) return;
    ev.preventDefault();
    ev.stopPropagation();
    window.location.assign(ACADEMY_URL);
  }, true);
  function run() {
    try { pointTopJoin(); } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  }
  window.addEventListener('load', run);
  run();
  setInterval(run, 500);
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    var observer = new MutationObserver(function () { run(); });
    try {
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    } catch (e) {}
  }
})();
