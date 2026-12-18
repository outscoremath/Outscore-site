// overrides54.js
// Remove two blocks from the homepage "What's included in the Academy" section (Dec 18, 2026, owner direct order). Reversible layer - touch only this file to undo it.
// 1. The intro paragraph directly under the orange heading "What's included in the Academy":
//    "Every package is built on the same 59 concepts. Tap the arrow beside any feature to read what it includes."
// 2. The whole card headed "Top SAT scores start here", whose subtext reads:
//    "Get the SAT math prep you need to boost your teen's performance - every feature, side by side."
// KEEP: the orange heading itself, and everything underneath those two blocks - the feature/value stack and the "SAT Math Academy" price card - exactly as they are.
// This layer is loaded synchronously in <head>, before the app script (like overrides48), so it installs a MutationObserver before the app renders and hides both blocks as they are inserted, before first paint - they must not flash on load.
// It only HIDES (display:none), never removes, so no other layer's text matching breaks, and removing this file restores both blocks.
// It does not edit or delete any earlier overrides layer; overrides24 already hid the same two blocks after load, this layer makes the removal pre-paint and independent of it.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os54) return;
  window.__os54 = true;
  var INTRO = 'Every package is built on the same 59 concepts. Tap the arrow beside any feature to read what it includes.';
  var CARD_HEADING = 'Top SAT scores start here';
  var CARD_SUB = 'Get the SAT math prep you need to boost your teen';
  var KEEP_HEADING = "What's included in the Academy";
  var KEEP_PRICE = 'SAT Math Academy';
  function norm(t) { return (t || '').replace(/\s+/g, ' ').trim(); }
  function textOf(el) { return norm(el && el.textContent); }
  function hide(el) {
    if (!el || el.getAttribute('data-os54-hidden')) return;
    el.setAttribute('data-os54-hidden', '1');
    el.style.setProperty('display', 'none', 'important');
  }
  function hideCard(headingEl) {
    var card = headingEl.closest ? headingEl.closest('div,section,article') : null;
    if (card) {
      var t = textOf(card);
      if (t.indexOf(KEEP_HEADING) === -1 && t.indexOf(KEEP_PRICE) === -1 && t.indexOf('$49') === -1) {
        hide(card);
        return;
      }
    }
    hide(headingEl);
    var els = document.querySelectorAll('p,div,span');
    for (var i = 0; i < els.length; i++) {
      if (textOf(els[i]).indexOf(CARD_SUB) !== -1 && textOf(els[i]).length < 300) hide(els[i]);
    }
  }
  function sweep() {
    if (!document.body) return;
    var i, t;
    var ps = document.querySelectorAll('p');
    for (i = 0; i < ps.length; i++) {
      if (textOf(ps[i]).indexOf(INTRO) === 0) hide(ps[i]);
    }
    var els = document.querySelectorAll('h1,h2,h3,h4,h5,div,p,span,section,article');
    for (i = 0; i < els.length; i++) {
      t = textOf(els[i]);
      if (t === CARD_HEADING) hideCard(els[i]);
    }
  }
  sweep();
  if (document.documentElement && window.MutationObserver) {
    var observer = new MutationObserver(function () { sweep(); });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', sweep);
  window.addEventListener('load', sweep);
})();
