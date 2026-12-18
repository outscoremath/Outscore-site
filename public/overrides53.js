// overrides53.js
// In-page "Join the Academy" link keeps its own destination (Dec 18, 2026).
// Reversible layer - touch only this file to undo it.
// overrides51 points the TOP bar's "Join the Academy" button at the Academy app.
// Its matcher also treats any "Join the Academy" link as the top link when that
// link sits near the top of the viewport (its own rect top <= 200), so the
// in-page "Join the Academy" link in the assessment section - which is an
// in-page anchor to #membership - was hijacked to the Academy app when clicked
// near the top (seen live Dec 18, 2026). This layer guards that link: a plain
// click on it is handled here, before overrides51's document-level handler
// (this layer listens on window, capture phase), and scrolls to #membership,
// exactly as the anchor would. It also re-asserts the link's href to
// #membership if any layer rewrites it. The top bar link is never touched:
// it lives in the header and has no assessment-section ancestor.
(function () {
  'use strict';
  var LINK_TEXT = 'Join the Academy';
  var ANCHOR = '#membership';

  function norm(t) {
    return (t || '').replace(/\s+/g, ' ').trim();
  }
  function textOf(el) {
    return norm(el && el.textContent);
  }

  // The in-page Join link: text "Join the Academy", inside the assessment
  // section ("Take the free SAT assessment"), never inside a <header>.
  function isInPageJoin(el) {
    if (!el || el.tagName !== 'A') return false;
    if (textOf(el) !== LINK_TEXT) return false;
    var node = el, depth = 0, inAssessment = false;
    while (node && depth < 12) {
      if (node.tagName === 'HEADER') return false;
      if (textOf(node).indexOf('Take the free SAT assessment') !== -1) inAssessment = true;
      node = node.parentElement;
      depth++;
    }
    return inAssessment;
  }

  function reassert() {
    var links = document.querySelectorAll('a'), i;
    for (i = 0; i < links.length; i++) {
      if (isInPageJoin(links[i]) && links[i].getAttribute('href') !== ANCHOR) {
        try { links[i].setAttribute('href', ANCHOR); } catch (e) {}
      }
    }
  }

  function goMembership() {
    var target = document.getElementById('membership');
    if (target && target.scrollIntoView) {
      try { target.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e) { target.scrollIntoView(); }
    }
    if (window.location.hash !== ANCHOR) {
      try { window.location.hash = ANCHOR; } catch (e) {}
    }
  }

  // Window capture runs before overrides51's document capture handler.
  function onClick(ev) {
    if (!ev || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var t = ev.target, el = null;
    try { el = t && t.closest ? t.closest('a') : null; } catch (e) { el = null; }
    if (!el || !isInPageJoin(el)) return;
    ev.preventDefault();
    ev.stopPropagation();
    goMembership();
  }

  function start() {
    reassert();
    setInterval(reassert, 500);
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () { reassert(); });
      try { mo.observe(document.documentElement || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] }); } catch (e) {}
    }
    window.addEventListener('click', onClick, true);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
