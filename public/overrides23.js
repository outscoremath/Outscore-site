// overrides23.js — hide the rest of the Live Workshop Schedule waitlist block.
//
// Layered on top of overrides22 (which hid the "Workshop schedule" kicker, the
// "Live workshops — every Saturday, all year" heading and the rolling-loop
// paragraph). overrides22's walk stopped before the waitlist block, so this
// layer hides what is left: the two schedule paragraphs, the
// "How the waitlists work" heading, and the three waitlist sub-blocks
// ("Pick your waitlist", "Hear first when enrollment opens",
// "Start with the free SAT assessment"). The SAT Math Academy waitlist form,
// the Academy offer, the free concept summary and the assessment are untouched.
// Display:none only. Nothing is deleted.
//
// Revert: delete public/overrides23.js and remove its
// <script src="/overrides23.js" defer></script> tag from public/index.html,
// then deploy the latest commit. The full schedule block comes back.
(function () {
  'use strict';

  // Never hide the Academy waitlist form, or anything holding the Academy price.
  var ACADEMY_GUARDS = [
    'Reserve your spot in SAT Math Academy',
    'Put us on the SAT Math Academy waitlist',
    '$49'
  ];

  // Exact text of the schedule remnants still visible after overrides22.
  var TARGETS = [
    'Workshops run year-round, skipping holiday weeks — join any Saturday.',
    'Holiday weeks are skipped, so the loop keeps its 12-week shape all year.',
    'How the waitlists work',
    'Pick your waitlist',
    'Hear first when enrollment opens',
    'Start with the free SAT assessment'
  ];

  // Each of these headings is followed by one paragraph that belongs to it.
  var HEADINGS_WITH_FOLLOW = [
    'Pick your waitlist',
    'Hear first when enrollment opens',
    'Start with the free SAT assessment'
  ];

  function __ov23Text(el) {
    if (!el || !el.textContent) return '';
    return el.textContent.replace(/\s+/g, ' ').trim();
  }

  function __ov23HasAcademy(el) {
    if (!el || !el.textContent) return false;
    var t = el.textContent;
    for (var i = 0; i < ACADEMY_GUARDS.length; i++) {
      if (t.indexOf(ACADEMY_GUARDS[i]) !== -1) return true;
    }
    return false;
  }

  function __ov23Hide(el) {
    if (!el || el === document.body || el === document.documentElement) return;
    if (el.id === 'mobile-cta') return;
    el.style.setProperty('display', 'none', 'important');
  }

  function __ov23Apply() {
    var all = document.querySelectorAll('body *');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var t = __ov23Text(el);
      if (TARGETS.indexOf(t) === -1) continue;
      if (__ov23HasAcademy(el)) continue;
      __ov23Hide(el);
      if (HEADINGS_WITH_FOLLOW.indexOf(t) !== -1) {
        var sib = el.nextElementSibling;
        if (sib && !__ov23HasAcademy(sib)) {
          var st = __ov23Text(sib);
          if (TARGETS.indexOf(st) === -1) __ov23Hide(sib);
        }
      }
    }
  }

  // Same settled-state guard as overrides20/21/22: only act once the page has
  // rendered its heading and footer (or the OutScore wordmark), so we never
  // move or hide anything while the page is still settling.
  function __ov23Ready() {
    var h1 = document.querySelector('h1');
    if (!h1) return false;
    var footer = document.querySelector('footer');
    if (footer) return true;
    return !!(document.body && document.body.textContent.indexOf('OutScore') !== -1);
  }

  var __ov23Tries = 0;
  var __ov23Timer = setInterval(function () {
    __ov23Tries++;
    if (__ov23Ready()) __ov23Apply();
    if (__ov23Tries >= 240) clearInterval(__ov23Timer);
  }, 250);

  if (window.MutationObserver) {
    var __ov23Observer = new MutationObserver(function () {
      if (__ov23Ready()) __ov23Apply();
    });
    __ov23Observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
