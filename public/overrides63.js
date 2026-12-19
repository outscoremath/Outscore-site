// overrides63.js — Dec 18, 2026, stack label/body changes (owner-dictated).
// New layer only; no earlier layer is edited or deleted.
//
// 1. PRACTICE BANK ROW (row 2): label "2,065-question practice bank" becomes
//    "2,000+ question practice bank", and its dropdown body becomes exactly:
//    "35 questions for every one of the 59 concepts we teach — each with instant
//     feedback and a full step-by-step solution. Questions can be filtered by
//     concept and by level of difficulty."
// 2. GUIDE ROW: "The full Guide, included" becomes "BONUS: The full Guide,
//    included" — the word BONUS in capitals in front of the existing line;
//    its dropdown body is unchanged.
// 3. DESMOS ROW: "The Desmos course — included" becomes "BONUS: The Desmos
//    course — included" — same treatment, dropdown body unchanged.
// Row order does not change. Nothing else in the stack changes.
//
// Applied to BOTH stacks: the desktop row buttons (inside the table) and the
// overrides58-built mobile rows ([data-os58-row]) with their overrides60
// dropdown panels. The bank body is replaced wherever it appears — the desktop
// detail panel and the mobile panel copy — by matching the opening words of
// the old body; the new body contains no "$199"/"$299", so overrides15
// leaves it alone, and it contains no price-line text, so overrides29 leaves
// it alone. Guide/Desmos bodies are never touched: only their label text is
// changed, by substring replacement inside the row's own text nodes (desktop)
// or by setting the mobile label span's text.
//
// Survival: overrides58 never rewrites an existing row's label text (its
// verify() only heals display/visibility/opacity, and it rebuilds rows only
// if they are missing), and overrides60 only adds a chevron when one is
// missing, so a relabelled row keeps its chevron and its toggle. If any
// earlier layer rebuilds a row with the old label, this layer re-applies on
// a 1-second interval (never expires) and a MutationObserver, like
// overrides60/61/62, so the new labels and body win long-term.
// Revert: delete this file and remove its <script> tag from public/index.html.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os63) return;
  window.__os63 = true;
  window.__os63BankLabelCount = 0;
  window.__os63BonusLabelCount = 0;
  window.__os63BankBodyCount = 0;
  var OLD_BANK = '2,065-question practice bank';
  var NEW_BANK = '2,000+ question practice bank';
  var OLD_GUIDE = 'The full Guide, included';
  var NEW_GUIDE = 'BONUS: The full Guide, included';
  var OLD_DESMOS = 'The Desmos course — included';
  var NEW_DESMOS = 'BONUS: The Desmos course — included';
  var OLD_BODY_START = '35 questions for every one of the 59 concepts, organized by concept';
  var NEW_BODY = '35 questions for every one of the 59 concepts we teach — each with instant feedback and a full step-by-step solution. Questions can be filtered by concept and by level of difficulty.';

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function replaceInTextNodes(el, from, to) {
    var changed = false;
    try {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var node;
      var nodes = [];
      while ((node = walker.nextNode())) nodes.push(node);
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].nodeValue && nodes[i].nodeValue.indexOf(from) !== -1) {
          nodes[i].nodeValue = nodes[i].nodeValue.split(from).join(to);
          changed = true;
        }
      }
    } catch (e) {}
    return changed;
  }

  function fixLabelText(el) {
    var n = 0;
    if (replaceInTextNodes(el, OLD_BANK, NEW_BANK)) n++;
    if (replaceInTextNodes(el, OLD_GUIDE, NEW_GUIDE)) n++;
    if (replaceInTextNodes(el, OLD_DESMOS, NEW_DESMOS)) n++;
    try {
      var al = el.getAttribute && el.getAttribute('aria-label');
      if (al && (al.indexOf(OLD_BANK) !== -1 || al.indexOf(OLD_GUIDE) !== -1 || al.indexOf(OLD_DESMOS) !== -1)) {
        el.setAttribute('aria-label', al.split(OLD_BANK).join(NEW_BANK).split(OLD_GUIDE).join(NEW_GUIDE).split(OLD_DESMOS).join(NEW_DESMOS));
      }
    } catch (e) {}
    return n;
  }

  function fixDesktopRows() {
    var bank = 0, bonus = 0;
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var t = norm(btns[i].textContent);
      if (t.indexOf(OLD_BANK) !== -1 || t.indexOf(NEW_BANK) !== -1) {
        if (fixLabelText(btns[i])) bank++;
      } else if (t.indexOf(OLD_GUIDE) !== -1 || t.indexOf(NEW_GUIDE) !== -1) {
        if (fixLabelText(btns[i])) bonus++;
      } else if (t.indexOf(OLD_DESMOS) !== -1 || t.indexOf(NEW_DESMOS) !== -1) {
        if (fixLabelText(btns[i])) bonus++;
      }
    }
    window.__os63BankLabelCount = bank;
    window.__os63BonusLabelCount = bonus;
  }

  function fixMobileRows() {
    var rows = document.querySelectorAll('[data-os58-row]');
    for (var i = 0; i < rows.length; i++) {
      var spans = rows[i].querySelectorAll('span');
      for (var j = 0; j < spans.length; j++) {
        var t = norm(spans[j].textContent);
        if (t === OLD_BANK) spans[j].textContent = NEW_BANK;
        else if (t === OLD_GUIDE) spans[j].textContent = NEW_GUIDE;
        else if (t === OLD_DESMOS) spans[j].textContent = NEW_DESMOS;
      }
      // Also catch a label carried as a bare text node in the row.
      fixLabelText(rows[i]);
    }
  }

  function fixBankBody() {
    var count = 0;
    var all = document.querySelectorAll('body *');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var t = norm(el.textContent);
      if (t.indexOf(OLD_BODY_START) !== 0) continue;
      // Leaf-most only: skip an element that has a descendant with the same text.
      var kids = el.querySelectorAll('*');
      var childHit = false;
      for (var j = 0; j < kids.length; j++) {
        if (norm(kids[j].textContent).indexOf(OLD_BODY_START) === 0) { childHit = true; break; }
      }
      if (childHit) continue;
      if (t === norm(NEW_BODY)) continue;
      el.textContent = NEW_BODY;
      count++;
    }
    window.__os63BankBodyCount = count;
  }

  function apply() {
    try { fixDesktopRows(); } catch (e) {}
    try { fixMobileRows(); } catch (e) {}
    try { fixBankBody(); } catch (e) {}
  }

  apply();
  setInterval(apply, 1000); // never expires: re-apply for the whole page lifetime
  if (window.MutationObserver) {
    var deb = null;
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; apply(); }, 250);
    });
    try { mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
})();
