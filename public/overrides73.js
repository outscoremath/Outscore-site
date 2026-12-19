// overrides73.js — Dec 18, 2026, 11:01 PM EST.
// Homepage call-to-action sweep: no "reserve" anything, no "preview"
// anything. (Owner ruling, Dec 18, 10:52–10:53 PM EST.)
// New layer only; no earlier layer is edited or deleted. It does not
// replace any layer; it works alongside overrides62 (which already turned
// the price-card "Reserve Your Spot" into a "Join the Academy" button) and
// overrides51 (which already sends the top-bar Join link to the Academy app).
// After this layer, every call to action on the homepage is one of exactly
// three: "Join the Academy" (lands in the Academy app), "Take the free SAT
// Math Assessment" (opens the assessment form), "Claim your free two-page
// summary" (opens the claim form).
// What it changes:
//   - Every "Reserve Your Spot" (the visible button under "One powerful way
//     to boost your SAT math prep" and the hidden price-card copy) becomes
//     "Join the Academy", and the visible one is retargeted from "add to
//     saved cart" to the Academy app (capture-phase click handler that
//     blocks the cart-add and navigates to the Academy app).
//   - "Preview the Academy — free" becomes "Join the Academy", keeping its
//     Academy-app destination.
//   - The waitlist heading "Reserve your spot in SAT Math Academy" becomes
//     "Get on the SAT Math Academy waitlist" (the waitlist form itself is
//     unchanged).
//   - "Start with the free assessment →" and "Take the free assessment and
//     claim your free two-page guide." both become "Take the free SAT Math
//     Assessment", keeping their assessment-form destinations.
//   - The assessment section heading "Take the free SAT assessment" becomes
//     "Take the free SAT Math Assessment" (same wording as the CTA). This
//     also releases overrides53's guard on the in-page Join link: overrides53
//     only guards a "Join the Academy" link whose ancestor text contains
//     "Take the free SAT assessment", re-asserting its href to #membership
//     and intercepting its clicks at window capture. Once the heading no
//     longer contains that phrase, overrides53 stops matching the link, so
//     this layer can retarget it.
//   - Any "Join the Academy" link that does not already point at the
//     Academy app (the in-page one pointing at "#membership") is retargeted
//     to the Academy app. The top-bar and price-card Join links already
//     point there and are left alone.
//   - Form submit buttons ("Begin the 22 questions →", "Send me the free
//     sheet", "Put us on the SAT Math Academy waitlist"), navigation,
//     account/cart, FAQ toggles and social/email links are not calls to
//     action and are left alone.
// Re-apply on a 1-second interval (never expires) + MutationObserver.
// Revert: delete this file and remove its <script> tag (the old wording returns).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os73) return;
  window.__os73 = true;
  window.__os73TextFixes = 0;
  window.__os73AriaFixes = 0;
  window.__os73JoinRetargets = 0;
  window.__os73ReserveButtons = 0;
  var FALLBACK_ACADEMY = 'https://outscore-academy.onrender.com';
  function academyUrl() {
    var links = document.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      var t = (links[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (t === 'Join the Academy') {
        var h = links[i].getAttribute('href') || '';
        if (h.indexOf('http') === 0) return h;
      }
    }
    return FALLBACK_ACADEMY;
  }
  function fixText() {
    var n = 0;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].nodeValue;
      if (!v) continue;
      var nv = v;
      if (nv.indexOf('Reserve Your Spot') !== -1) nv = nv.split('Reserve Your Spot').join('Join the Academy');
      if (nv.indexOf('Reserve your spot in SAT Math Academy') !== -1) nv = nv.split('Reserve your spot in SAT Math Academy').join('Get on the SAT Math Academy waitlist');
      if (nv.indexOf('Preview the Academy — free') !== -1) nv = nv.split('Preview the Academy — free').join('Join the Academy');
      if (nv.indexOf('Start with the free assessment →') !== -1) nv = nv.split('Start with the free assessment →').join('Take the free SAT Math Assessment');
      if (nv.indexOf('Take the free assessment and claim your free two-page guide.') !== -1) nv = nv.split('Take the free assessment and claim your free two-page guide.').join('Take the free SAT Math Assessment');
      if (nv.indexOf('Take the free SAT assessment') !== -1) nv = nv.split('Take the free SAT assessment').join('Take the free SAT Math Assessment');
      if (nv !== v) { nodes[i].nodeValue = nv; n++; }
    }
    window.__os73TextFixes += n;
  }
  function fixAria() {
    var n = 0;
    var els = document.querySelectorAll('[aria-label]');
    for (var i = 0; i < els.length; i++) {
      var a = els[i].getAttribute('aria-label') || '';
      var na = a;
      if (na.indexOf('Preview the Academy') !== -1) na = 'Join the Academy';
      else if (na.indexOf('Reserve Your Spot') !== -1) na = 'Join the Academy';
      else if (na.indexOf('to your saved cart') !== -1) na = 'Join the Academy';
      if (na !== a) { els[i].setAttribute('aria-label', na); n++; }
    }
    window.__os73AriaFixes += n;
  }
  function fixJoinLinks() {
    var url = academyUrl();
    var n = 0;
    var links = document.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      var t = (links[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (t !== 'Join the Academy') continue;
      var h = links[i].getAttribute('href') || '';
      if (h.indexOf('http') === 0) continue;
      links[i].setAttribute('href', url);
      n++;
    }
    window.__os73JoinRetargets += n;
  }
  function fixReserveButtons() {
    var url = academyUrl();
    var n = 0;
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var a = btns[i].getAttribute('aria-label') || '';
      if (a.indexOf('to your saved cart') === -1) continue;
      if (btns[i].getAttribute('data-os73-bound') === '1') continue;
      btns[i].setAttribute('data-os73-bound', '1');
      btns[i].setAttribute('aria-label', 'Join the Academy');
      (function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          e.preventDefault();
          window.location.assign(url);
        }, true);
      })(btns[i]);
      n++;
    }
    window.__os73ReserveButtons += n;
  }
  function apply() {
    fixText();
    fixReserveButtons();
    fixAria();
    fixJoinLinks();
  }
  apply();
  setInterval(apply, 1000);
  var deb = null;
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; apply(); }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
})();
