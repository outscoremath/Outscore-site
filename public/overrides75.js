// overrides75.js — Dec 18, 2026, 11:29 PM EST.
// Owner ruling, Dec 18, 10:52 PM EST: no "reserve" wording anywhere —
// "There shouldn't be reserving because it's go time. We're not
// reserving anything." A prior fix (overrides74, live) handled the
// "Preview the Academy" button, but a live check afterwards still found
// ONE "Reserve Your Spot" button and the heading
// "Reserve your spot in SAT Math Academy".
// This layer finishes that ruling:
//   - That button becomes "Join the Academy" and goes to the real
//     Academy app at https://outscore-academy.onrender.com.
//   - That heading becomes "Join the SAT Math Academy".
//   - Nothing else changes.
// New layer only; no earlier layer is edited or deleted.
//
// Why this layer is body-guarded like overrides74: it is loaded from a
// non-defer <script> in <head>, before <body> exists. It never touches
// document.body until it exists: every pass is body-guarded, the
// 1-second interval is installed first, apply() is wrapped in
// try/catch, and click interception is also registered on window
// (capture) so it works even before the button is re-rendered by React.
//
// What it changes:
//   - The button's visible text: "Reserve Your Spot" becomes
//     "Join the Academy". Its aria-label is also set to
//     "Join the Academy" (it used to say the button adds the Academy
//     to a saved cart, which is no longer what it does), and any
//     "reserve" wording in its aria-label or title is replaced.
//   - The heading "Reserve your spot in SAT Math Academy" becomes
//     "Join the SAT Math Academy".
//   - Clicking that button no longer adds anything to a cart. A
//     capture-phase handler bound to the button, plus a window
//     capture-phase fallback for a re-rendered copy, stops the click
//     and navigates to the real Academy app. React's own handler
//     never sees the click.
//   - Nothing else changes: the price card, the two BONUS stack rows,
//     the top-bar Join link, assessment and summary CTAs, forms,
//     navigation, account/cart, FAQ and social links are left alone.
//     In particular, the two BONUS rows are not touched at all.
// Re-apply on a 1-second interval (never expires) + MutationObserver.
// Revert: delete this file and remove its <script> tag from index.html
// (the old label, heading and cart behaviour return).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os75) return;
  window.__os75 = true;
  window.__os75TextFixes = 0;
  window.__os75AriaFixes = 0;
  window.__os75ButtonsBound = 0;
  window.__os75ClicksRedirected = 0;
  var ACADEMY = 'https://outscore-academy.onrender.com';
  var SECTION = 'One powerful way to boost';
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function hasReserve(s) { return (s || '').toLowerCase().indexOf('reserve') !== -1; }
  function replaceReserve(s) {
    return (s || '')
      .replace(/Reserve your spot in SAT Math Academy/g, 'Join the SAT Math Academy')
      .replace(/Reserve Your Spot/g, 'Join the Academy')
      .replace(/Reserve your spot/g, 'Join the SAT Math Academy');
  }
  function isReserveButton(el) {
    if (!el || (el.tagName !== 'BUTTON' && el.tagName !== 'A')) return false;
    if (norm(el.textContent).toLowerCase().indexOf('reserve your spot') !== -1) return true;
    var a = el.getAttribute('aria-label') || '';
    var t = el.getAttribute('title') || '';
    if (hasReserve(a) || hasReserve(t)) return true;
    return el.getAttribute('data-os75-reserve') === '1';
  }
  function isRenamedReserve(el) {
    if (!el || el.tagName !== 'BUTTON') return false;
    if (norm(el.textContent) !== 'Join the Academy') return false;
    var node = el;
    for (var i = 0; i < 8 && node; i++) {
      node = node.parentElement;
      if (node && (node.textContent || '').indexOf(SECTION) !== -1) return true;
    }
    return false;
  }
  function redirect(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
    window.__os75ClicksRedirected++;
    window.location.assign(ACADEMY);
  }
  function onButtonClick(e) { redirect(e); }
  function onWindowClick(e) {
    var t = e && e.target;
    if (!t || !t.closest) return;
    var el = t.closest('button, a');
    if (el && (isReserveButton(el) || isRenamedReserve(el))) redirect(e);
  }
  function fixAttrs(el) {
    if (!el || !el.getAttribute) return;
    var a = el.getAttribute('aria-label');
    if (a && hasReserve(a)) {
      el.setAttribute('aria-label', replaceReserve(a));
      window.__os75AriaFixes++;
    }
    var t = el.getAttribute('title');
    if (t && hasReserve(t)) {
      el.setAttribute('title', replaceReserve(t));
      window.__os75AriaFixes++;
    }
  }
  function bind(el) {
    if (!el || el.getAttribute('data-os75-bound') === '1') return;
    el.setAttribute('data-os75-reserve', '1');
    el.setAttribute('data-os75-bound', '1');
    el.setAttribute('aria-label', 'Join the Academy');
    window.__os75AriaFixes++;
    el.addEventListener('click', onButtonClick, true);
    window.__os75ButtonsBound++;
  }
  function apply() {
    if (!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || node.nodeValue.toLowerCase().indexOf('reserve') === -1) continue;
      var parentTag = node.parentElement ? node.parentElement.tagName : '';
      if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'TEXTAREA' || parentTag === 'NOSCRIPT') continue;
      node.nodeValue = replaceReserve(node.nodeValue);
      window.__os75TextFixes++;
    }
    var els = document.body.querySelectorAll('button, a');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var wasReserve = isReserveButton(el);
      fixAttrs(el);
      if (wasReserve || isRenamedReserve(el)) bind(el);
    }
  }
  function applySafe() { try { apply(); } catch (e) {} }
  function observeBody() {
    if (!document.body || !window.MutationObserver) return;
    var deb = null;
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; applySafe(); }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title'] });
  }
  function waitBody() {
    if (document.body) { observeBody(); return; }
    setTimeout(waitBody, 100);
  }
  window.addEventListener('click', onWindowClick, true);
  setInterval(applySafe, 1000);
  applySafe();
  waitBody();
})();
