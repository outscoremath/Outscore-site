// overrides8.js — Remove two comparison-table rows entirely (Dec 14,
// 2026, owner ruling). Nothing is put in their place.
//
// 1. "Leave a review — get 10% back" — the review-incentive row.
//    It was the last row of the packages comparison table: included
//    in One Year Gold Mastery, 12 Weeks and SAT Math Academy, not
//    included in the Free summary.
// 2. "Referral program — earn $50" — the referral row in the same
//    table: included in One Year Gold Mastery and 12 Weeks, not
//    included in SAT Math Academy or the Free summary.
//
// Only those two rows (each row and its checkmark cells) are removed.
// No other row, checkmark, heading or section is touched, and no
// replacement text is added. The built bundle is not edited. The
// removal re-applies on every DOM change, so a row rendered later
// (mobile layout, re-render) is removed too.
//
// NOTE: the comparison table is built from divs carrying ARIA roles,
// not native <tr> elements, so the row is found via
// closest('tr') OR closest('[role="row"]') — matching only the
// label element would leave an empty row behind.
(function () {
  'use strict';
  var ROW_LABELS = [
    /^Leave a review\s*[\u2014\u2013-]\s*get 10% back/i,
    /^Referral program\s*[\u2014\u2013-]\s*earn \$50/i
  ];

  function matchesLabel(text) {
    for (var i = 0; i < ROW_LABELS.length; i++) {
      if (ROW_LABELS[i].test(text)) return true;
    }
    return false;
  }

  function removeRows() {
    if (!document.body) return;
    var els = document.querySelectorAll('body *');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.isConnected) continue;
      var text = (el.textContent || '').trim();
      if (!matchesLabel(text)) continue;
      // Innermost match only: skip containers whose descendant also
      // matches, so we remove the row once, at the label element.
      var desc = el.querySelectorAll('*');
      var hasInner = false;
      for (var j = 0; j < desc.length; j++) {
        if (matchesLabel((desc[j].textContent || '').trim())) { hasInner = true; break; }
      }
      if (hasInner) continue;
      // Remove the whole row (native <tr>, or the div with role="row"
      // this app renders), not just the label.
      var row = null;
      if (el.closest) {
        row = el.closest('tr') || el.closest('[role="row"]') || el.closest('li');
      }
      var target = row || el;
      if (target && target.parentNode) target.parentNode.removeChild(target);
    }
  }

  function schedule() {
    if (schedule._t) return;
    schedule._t = setTimeout(function () {
      schedule._t = null;
      removeRows();
    }, 50);
  }

  function boot() {
    removeRows();
    if (window.MutationObserver && document.body) {
      var observer = new MutationObserver(function () { schedule(); });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
    var n = 0;
    var timer = setInterval(function () {
      removeRows();
      if (++n >= 10) clearInterval(timer);
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
