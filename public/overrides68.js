/* overrides68.js — Dec 18, 2026.
   Definitive, idempotent stack-labels layer. Supersedes overrides63 and overrides65.
   - overrides63 applied the overrides63 stack changes but its BONUS prefixing was
     NOT idempotent: the new labels contain the old labels as substrings
     ("BONUS: The full Guide, included" contains "The full Guide, included"), so
     its 1-second re-apply loop prepended another "BONUS: " on every pass. On the
     owner's phone the two BONUS rows rendered as "BONUS: BONUS: BONUS: ..." dozens
     of times (confirmed live Dec 18, 2026, 9:36 PM EST).
   - overrides65 repaired already-corrupted labels (it collapses repeated "BONUS: "
     runs and only replaces an old label when the new one is not already present),
     but its desktop gate only processed buttons whose text already contained
     'BONUS:' (or the bank labels), so it never applied the prefix to a clean
     Guide/Desmos row: after overrides65 deployed, the desktop rows read plain
     "The full Guide, included" / "The Desmos course — included" with no BONUS at
     all (confirmed live Dec 18, 2026, 9:44 PM EST).
   - overrides68 fixes the gate: a desktop button is processed when its text
     contains ANY of the old labels, the new labels, or 'BONUS:' — so clean rows
     get the prefix, corrupted rows are collapsed back to one prefix, and rows
     that already read correctly are left untouched. Every replacement is
     idempotent (see fixTextNode): a label is never rewritten once it already
     reads correctly, and a repeated "BONUS: " run is collapsed to one.
   Audit of the other overrides63 text changes (same re-run risk):
   - Practice-bank label "2,065-question practice bank" -> "2,000+ question
     practice bank": the new label does not contain the old one, so the plain
     replacement is already idempotent; overrides68 keeps the same guarded
     replacement (replace only when the new label is not already present).
   - Practice-bank dropdown body: the new body does not start with (and does
     not contain) the old body's opening words, so the replacement cannot fire
     twice; overrides68 also skips any element that already reads exactly the
     new body. The Guide/Desmos dropdown bodies are never touched.
   - aria-labels get the same collapse + guarded treatment as the visible text.
   - Mobile rows ([data-os58-row]) are handled by exact span equality (already
     idempotent) plus the same text-node repair as the desktop rows.
   overrides63.js and overrides65.js are left untouched in the repo and are no
   longer loaded. Revert: delete this file and remove its <script> tag from
   public/index.html. */
(function () {
  "use strict";
  // 1. PRACTICE BANK ROW (row 2): label "2,065-question practice bank" becomes
  //    "2,000+ question practice bank".
  var OLD_BANK = '2,065-question practice bank';
  var NEW_BANK = '2,000+ question practice bank';
  // 2. GUIDE ROW: label "The full Guide, included" becomes
  //    "BONUS: The full Guide, included".
  var OLD_GUIDE = 'The full Guide, included';
  var NEW_GUIDE = 'BONUS: The full Guide, included';
  // 3. DESMOS ROW: label "The Desmos course — included" becomes
  //    "BONUS: The Desmos course — included".
  var OLD_DESMOS = 'The Desmos course — included';
  var NEW_DESMOS = 'BONUS: The Desmos course — included';
  // Practice-bank dropdown body, exactly as dictated.
  var OLD_BODY_START = '35 questions for every one of the 59 concepts, organized by concept';
  var NEW_BODY = '35 questions for every one of the 59 concepts we teach — each with instant feedback and a full step-by-step solution. Questions can be filtered by concept and by level of difficulty.';
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function fixTextNode(node) {
    var v = node.nodeValue, orig = v;
    if (!v) return false;
    // Collapse any run of repeated "BONUS: " prefixes left by overrides63 to one.
    v = v.replace(/(BONUS: )+/g, 'BONUS: ');
    // Replace an old label only when its new label is not already present in
    // this text node, so a re-run can never stack another prefix or rewrite a
    // label that already reads correctly.
    if (v.indexOf(OLD_BANK) !== -1 && v.indexOf(NEW_BANK) === -1) v = v.split(OLD_BANK).join(NEW_BANK);
    if (v.indexOf(OLD_GUIDE) !== -1 && v.indexOf(NEW_GUIDE) === -1) v = v.split(OLD_GUIDE).join(NEW_GUIDE);
    if (v.indexOf(OLD_DESMOS) !== -1 && v.indexOf(NEW_DESMOS) === -1) v = v.split(OLD_DESMOS).join(NEW_DESMOS);
    if (v !== orig) { node.nodeValue = v; return true; }
    return false;
  }
  function fixLabelText(el) {
    var changed = false;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (var i = 0; i < nodes.length; i++) if (fixTextNode(nodes[i])) changed = true;
    var al = el.getAttribute ? el.getAttribute('aria-label') : null;
    if (al) {
      var fixed = al.replace(/(BONUS: )+/g, 'BONUS: ');
      if (fixed.indexOf(OLD_BANK) !== -1 && fixed.indexOf(NEW_BANK) === -1) fixed = fixed.split(OLD_BANK).join(NEW_BANK);
      if (fixed.indexOf(OLD_GUIDE) !== -1 && fixed.indexOf(NEW_GUIDE) === -1) fixed = fixed.split(OLD_GUIDE).join(NEW_GUIDE);
      if (fixed.indexOf(OLD_DESMOS) !== -1 && fixed.indexOf(NEW_DESMOS) === -1) fixed = fixed.split(OLD_DESMOS).join(NEW_DESMOS);
      if (fixed !== al) { el.setAttribute('aria-label', fixed); changed = true; }
    }
    return changed;
  }
  function fixDesktopRows() {
    var count = 0;
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var t = norm(btns[i].textContent);
      // Process a button when it carries any of the three rows, in any state:
      // the ORIGINAL label (clean row — apply the prefix), the NEW label
      // (already correct — the repair below is a no-op), or a 'BONUS:' run
      // (corrupted row — collapse it back to one prefix). The old overrides65
      // gate only matched 'BONUS:' and the bank labels, so clean Guide/Desmos
      // rows were never processed at all.
      if (t.indexOf(OLD_BANK) !== -1 || t.indexOf(NEW_BANK) !== -1 ||
          t.indexOf(OLD_GUIDE) !== -1 || t.indexOf(NEW_GUIDE) !== -1 ||
          t.indexOf(OLD_DESMOS) !== -1 || t.indexOf(NEW_DESMOS) !== -1 ||
          t.indexOf('BONUS:') !== -1) {
        if (fixLabelText(btns[i])) count++;
      }
    }
    if (count) {
      var bank = 0, bonus = 0;
      for (var j = 0; j < btns.length; j++) {
        var s = norm(btns[j].textContent);
        if (s.indexOf(NEW_BANK) !== -1) bank++;
        if (s.indexOf(NEW_GUIDE) !== -1 || s.indexOf(NEW_DESMOS) !== -1) bonus++;
      }
      window.__os68BankLabelCount = bank;
      window.__os68BonusLabelCount = bonus;
    }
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
    window.__os68BankBodyCount = count;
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
