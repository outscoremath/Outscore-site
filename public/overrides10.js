// overrides10.js — Remove the per-workshop price line from the One
// Year Gold Mastery tier (Dec 14, 2026, owner ruling). Only that
// line is removed; nothing is put in its place.
//
// The line is the checkmark/bullet that reads "About $46 per live
// workshop" — a row of the packages comparison table, included only
// in One Year Gold Mastery. Removing the whole row removes its
// checkmark cells too. Every other checkmark in the tier stays
// exactly as is, including the 700 promise and its conditions, the
// quarterly check-ins, and the recordings lines. The built bundle is
// not edited. The removal re-applies on every DOM change, so the row
// rendered later (mobile layout, re-render) is removed too.
//
// NOTE: like overrides8, the comparison table is built from divs
// carrying ARIA roles, not native <tr> elements, so the row is found
// via closest('tr') OR closest('[role="row"]') — matching only the
// label element would leave an empty row behind.
(function () {
  'use strict';
  var ROW_LABELS = [
    /^About \$46 per (live )?workshop/i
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
