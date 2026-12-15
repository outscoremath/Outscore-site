// overrides18.js — Dec 15, 2026: Packages heading count (site-owner ruling, Dec 15, 2026).
//
// The ruling: there are only THREE paid ways to boost SAT math prep —
// One Year Gold Mastery, the 12-week live workshop, and the SAT Math
// Academy — and the free two-page concept summary column does NOT count
// as a "way." So the Packages section heading changes from
// "Four powerful ways to boost your SAT math prep." to
// "Three powerful ways to boost your SAT math prep."
//
// This file loads after every earlier override and changes ONLY that one
// heading. The heading text is split across two nodes (see overrides2.js:
// "the heading text is split across two nodes, so match the first part on
// its own"), so this matches just the first part, "Four powerful ways",
// on its own — the full sentence never sits in one text node. That phrase
// appears nowhere else on the page, so no other "Four" (for example
// "Four quarterly 30-minute check-ins ...") is touched. It never touches
// the Free column, prices, Affirm lines, the headline, buttons, the
// footer Referral Program button, cart/checkout, the /guide page, or any
// feature row or checkmark.
// Idempotent; it re-applies itself whenever the app re-renders.
(function () {
  "use strict";
  if (window.__ov18Done) return;
  window.__ov18Done = true;

  var FROM = "Four powerful ways";
  var TO = "Three powerful ways";

  function apply() {
    try {
      if (!document.body) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        var v = node.nodeValue || "";
        if (v.indexOf(FROM) !== -1) node.nodeValue = v.split(FROM).join(TO);
      }
    } catch (err) {
      // Never break the page over a heading pass.
    }
  }

  function start() {
    apply();
    var tries = 0;
    var timer = setInterval(function () {
      apply();
      if (++tries >= 60) clearInterval(timer);
    }, 500);
    if (window.MutationObserver) {
      var scheduled = false;
      new MutationObserver(function () {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () { scheduled = false; apply(); }, 250);
      }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
