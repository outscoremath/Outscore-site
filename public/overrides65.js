// overrides65.js — Dec 18, 2026, stack label/body changes, corrected (supersedes
// overrides63; overrides63.js is left untouched in the repo and is no longer
// loaded — see the wiring commit. It is not edited or deleted.)
//
// overrides63 had a runaway bug, found on the live site: its label replacement
// was not idempotent. The new Guide/Desmos labels contain the old labels as
// substrings ("BONUS: The full Guide, included" contains "The full Guide,
// included"), so every 1-second pass prepended another "BONUS: " — the rows
// showed "BONUS: BONUS: BONUS: …" growing without bound. This layer fixes it
// two ways: (1) every replacement is guarded — an old label is replaced only
// when the new label is not already present in that text node; (2) any run of
// repeated "BONUS: " prefixes left behind by overrides63 is collapsed to a
// single "BONUS: " on the first pass. The bank label never had the bug (its
// new text does not contain the old text) and is unchanged here.
//
// Same dictated content as overrides63:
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
// Applied to BOTH stacks: the desktop row buttons (inside the table) and the
// overrides58-built mobile rows ([data-os58-row]) with their overrides60
// dropdown panels. The bank body is replaced wherever it appears — the desktop
// detail panel and the mobile panel copy — by matching the opening words of
// the old body. Guide/Desmos bodies are never touched: only their label text
// is changed. This layer re-applies on a 1-second interval (never expires)
// and a MutationObserver, like overrides60/61/62/64, so the new labels and
// body win long-term if any earlier layer rebuilds a row.
// Revert: delete this file and remove its <script> tag from public/index.html.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os65) return;
  window.__os65 = true;
  window.__os65BankLabelCount = 0;
  window.__os65BonusLabelCount = 0;
  window.__os65BankBodyCount = 0;
  window.__os65BonusCollapseCount = 0;
  var OLD_BANK = '2,065-question practice bank';
  var NEW_BANK = '2,000+ question practice bank';
  var OLD_GUIDE = 'The full Guide, included';
  var NEW_GUIDE = 'BONUS: The full Guide, included';
  var OLD_DESMOS = 'The Desmos course — included';
  var NEW_DESMOS = 'BONUS: The Desmos course — included';
  var OLD_BODY_START = '35 questions for every one of the 59 concepts, organized by concept';
  var NEW_BODY = '35 questions for every one of the 59 concepts we teach — each with instant feedback and a full step-by-step solution. Questions can be filtered by concept and by level of difficulty.';

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  // Idempotent label fix for one text node: collapse any repeated "BONUS: "
  // run left by overrides63, then replace an old label only if its new label
  // is not already present in this node.
  function fixTextNode(node) {
    if (!node.nodeValue) return false;
    var v = node.nodeValue;
    var orig = v;
    v = v.replace(/(BONUS: )+/g, 'BONUS: ');
    if (v.indexOf(OLD_BANK) !== -1 && v.indexOf(NEW_BANK) === -1) v = v.split(OLD_BANK).join(NEW_BANK);
    if (v.indexOf(OLD_GUIDE) !== -1 && v.indexOf(NEW_GUIDE) === -1) v = v.split(OLD_GUIDE).join(NEW_GUIDE);
    if (v.indexOf(OLD_DESMOS) !== -1 && v.indexOf(NEW_DESMOS) === -1) v = v.split(OLD_DESMOS).join(NEW_DESMOS);
    if (v !== orig) { node.nodeValue = v; return true; }
    return false;
  }

  function fixLabelText(el) {
    var changed = false;
    try {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var node;
      var nodes = [];
      while ((node = walker.nextNode())) nodes.push(node);
      for (var i = 0; i < nodes.length; i++) {
        if (fixTextNode(nodes[i])) changed = true;
      }
    } catch (e) {}
    try {
      var al = el.getAttribute && el.getAttribute('aria-label');
      if (al) {
        var fixed = al.replace(/(BONUS: )+/g, 'BONUS: ');
        if (fixed.indexOf(OLD_BANK) !== -1 && fixed.indexOf(NEW_BANK) === -1) fixed = fixed.split(OLD_BANK).join(NEW_BANK);
        if (fixed.indexOf(OLD_GUIDE) !== -1 && fixed.indexOf(NEW_GUIDE) === -1) fixed = fixed.split(OLD_GUIDE).join(NEW_GUIDE);
        if (fixed.indexOf(OLD_DESMOS) !== -1 && fixed.indexOf(NEW_DESMOS) === -1) fixed = fixed.split(OLD_DESMOS).join(NEW_DESMOS);
        if (fixed !== al) el.setAttribute('aria-label', fixed);
      }
    } catch (e) {}
    return changed;
  }

  function fixDesktopRows() {
    var bank = 0, bonus = 0;
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var t = norm(btns[i].textContent);
      if (t.indexOf('2,065-question') !== -1 || t.indexOf('2,000+ question') !== -1 || t.indexOf('BONUS:') !== -1) {
        if (fixLabelText(btns[i])) {
          if (t.indexOf('2,065-question') !== -1) bank++;
          else bonus++;
        }
      }
    }
    window.__os65BankLabelCount = bank;
    window.__os65BonusLabelCount = bonus;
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
      // Repairs corrupted label text carried as a bare text node in the row.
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
    window.__os65BankBodyCount = count;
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
