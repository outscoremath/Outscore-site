// overrides74.js — Dec 18, 2026, 11:17 PM EST.
// Homepage "Preview the Academy — free" button: disconnect it from the
// in-page imitation Academy and send it to the real Academy app.
// Owner ruling, Dec 18, 11:13 PM EST: there must be ONE Academy, the real
// app at https://outscore-academy.onrender.com. The imitation (tabs
// Home/Concepts/The Guide/Practice Bank, "Rule 1" copy) stays in the code;
// it is only made unreachable from this button — nothing is deleted.
// New layer only; no earlier layer is edited or deleted.
//
// Why this layer exists alongside overrides73: overrides73 tried the same
// label change, but it never ran. It is loaded from a non-defer <script>
// in <head>, before <body> exists, and it calls apply() immediately, so
// document.createTreeWalker(document.body, ...) throws on a null body and
// the whole layer dies before its interval is ever set (overrides72
// survives only because its apply() starts with `if (!document.body)
// return;`). This layer never touches document.body until it exists:
// every pass is body-guarded, the 1-second interval is installed first,
// apply() is wrapped in try/catch, and the click interception is also
// registered on window (capture) so it works even before the button is
// re-rendered by React.
//
// What it changes:
//   - The button's visible text, aria-label and title: every
//     "Preview the Academy — free" / "Preview the Academy" becomes
//     "Join the Academy", so no "Preview the Academy" text remains.
//   - Clicking that button no longer opens the imitation. A capture-phase
//     handler bound to the button, plus a window capture-phase fallback
//     for a re-rendered copy, stops the click and navigates to the real
//     Academy app. React's own handler never sees the click.
//   - Nothing else changes: the top-bar Join link, price-card buttons,
//     assessment and summary CTAs, forms, navigation, account/cart, FAQ
//     and social links are left alone.
// Re-apply on a 1-second interval (never expires) + MutationObserver.
// Revert: delete this file and remove its <script> tag from index.html
// (the old label and the imitation link return).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os74) return;
  window.__os74 = true;
  window.__os74TextFixes = 0;
  window.__os74AriaFixes = 0;
  window.__os74ButtonsBound = 0;
  window.__os74ClicksRedirected = 0;
  var ACADEMY = 'https://outscore-academy.onrender.com';
  var SECTION = 'One powerful way to boost';
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function isPreview(el) {
    if (!el || (el.tagName !== 'BUTTON' && el.tagName !== 'A')) return false;
    if (norm(el.textContent).indexOf('Preview the Academy') !== -1) return true;
    var a = el.getAttribute('aria-label') || '';
    var t = el.getAttribute('title') || '';
    if (a.indexOf('Preview the Academy') !== -1) return true;
    if (t.indexOf('Preview the Academy') !== -1) return true;
    return el.getAttribute('data-os74-preview') === '1';
  }
  function isRenamedPreview(el) {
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
    window.__os74ClicksRedirected++;
    window.location.assign(ACADEMY);
  }
  function onButtonClick(e) { redirect(e); }
  function onWindowClick(e) {
    var t = e && e.target;
    if (!t || !t.closest) return;
    var el = t.closest('button, a');
    if (el && (isPreview(el) || isRenamedPreview(el))) redirect(e);
  }
  function fixAttrs(el) {
    if (!el || !el.getAttribute) return;
    var a = el.getAttribute('aria-label');
    if (a && a.indexOf('Preview the Academy') !== -1) {
      el.setAttribute('aria-label', 'Join the Academy');
      window.__os74AriaFixes++;
    }
    var t = el.getAttribute('title');
    if (t && t.indexOf('Preview the Academy') !== -1) {
      el.setAttribute('title', 'Join the Academy');
      window.__os74AriaFixes++;
    }
  }
  function bind(el) {
    if (!el || el.getAttribute('data-os74-bound') === '1') return;
    el.setAttribute('data-os74-preview', '1');
    el.setAttribute('data-os74-bound', '1');
    el.addEventListener('click', onButtonClick, true);
    window.__os74ButtonsBound++;
  }
  function apply() {
    if (!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || node.nodeValue.indexOf('Preview the Academy') === -1) continue;
      var parentTag = node.parentElement ? node.parentElement.tagName : '';
      if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'TEXTAREA' || parentTag === 'NOSCRIPT') continue;
      node.nodeValue = node.nodeValue.split('Preview the Academy — free').join('Join the Academy').split('Preview the Academy').join('Join the Academy');
      window.__os74TextFixes++;
    }
    var els = document.body.querySelectorAll('button, a');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var wasPreview = isPreview(el);
      fixAttrs(el);
      if (wasPreview || isRenamedPreview(el)) bind(el);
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
