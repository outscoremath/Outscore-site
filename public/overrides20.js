// overrides20.js — Dec 16, 2026 copy fix (top layer; loaded last, after overrides19.js).
//
// Removes the "repeats" wording from workshop copy and every "email help"
// promise from the rendered site. This layer works on the text the earlier
// layers (and the bundle) actually render, so it matches override OUTPUTS,
// not bundle originals. It re-applies on mutations and on an interval, so
// copy rendered later (expanded panels, Academy views, phone cards) is fixed too.
//
// What it does, in order:
//   1a. Feature-row label: "Every workshop we run in your 12 months — repeats included"
//       -> "Every workshop in your 12 months — every one different, with brand-new questions"
//       (overrides19.js FEATURE_LABELS was updated to the new label in the same fix,
//       so the phone-card logic still recognises this row.)
//   1b. Gold workshops expanded text (from overrides.js): the "including repeats,
//       so a student can re-attend any part of the loop" sentence -> new wording.
//   1c. Gold body (from overrides2.js NEW_GOLD_BODY): same sentence, lowercase -> new wording.
//   2a. Gold card summary: strips " — plus unlimited email help" at the text-node level.
//   2b. Removes the entire "Unlimited email help" packages feature row (desktop
//       table and phone cards), in the style of overrides8.js / overrides10.js.
//   2c. Academy Upgrade checklist: " + unlimited email help" stripped.
//   2d. Academy preview home card: "plus unlimited email help" stripped.
//   2e. Academy explained body: the "Email help is private email help ..." sentence removed.
//   2f. Any remaining "... and Academy email help — ..." clause removed.
// Nothing here changes prices, the recordings line, layout, or the desktop
// year-round wording.
(function () {
  "use strict";
  if (window.__ov20Loaded) return;
  window.__ov20Loaded = true;

  // Exact replacements, longest / most specific first. Each pair is applied
  // to every text node; a later, more general pair only catches leftovers.
  var REPLACEMENTS = [
    // 1a — feature-row label.
    ["Every workshop we run in your 12 months — repeats included",
     "Every workshop in your 12 months — every one different, with brand-new questions"],
    // 1b — Gold workshops expanded text (overrides.js output).
    ["We run a workshop for every SAT test. If there are 10 SAT tests in your 12 months, you may join all 10 — including repeats of a workshop you've already taken.", "Every Saturday session in your 12 months is included — and no two workshops are the same: when a concept comes around again, it comes with brand-new questions."], ["Every Saturday session in your 12 months is included — including repeats, so a student can re-attend any part of the loop.",
     "Every Saturday session in your 12 months is included — and no two workshops are the same: when a concept comes around again, it comes with brand-new questions."],
    // 1c — Gold body (overrides2.js NEW_GOLD_BODY).
    ["every session in your 12 months is included, including repeats, so a student can re-attend any part of the loop.",
     "every session in your 12 months is included, and every workshop is different — when a concept comes around again, it comes with brand-new questions."],
    // 2d — Academy preview home card (full sentence, then the shorter clause).
    ["A questions board under every concept, plus unlimited email help — ask where you got stuck and the answer stays on that concept's page for the next student.",
     "A questions board under every concept — ask where you got stuck and the answer stays on that concept's page for the next student."],
    ["A questions board under every concept, plus unlimited email help",
     "A questions board under every concept"],
    // 2c — Academy Upgrade view checklist.
    ["✓ A questions board under every concept + unlimited email help",
     "✓ A questions board under every concept"],
    // 2e — Academy explained body: remove only that sentence.
    [" Email help is private email help — send a question about any concept and get help by email.", ""],
    ["Email help is private email help — send a question about any concept and get help by email.", ""],
    // 2a — Gold card summary line (composed at render time).
    [" — plus unlimited email help", ""],
    ["— plus unlimited email help", ""],
    [", plus unlimited email help", ""],
    [" + unlimited email help", ""],
    // 2f — "... workshop and Academy email help — not private one-on-one tutoring."
    [" and Academy email help", ""],
    ["Academy email help — ", ""],
    // 2b — expanded text of the removed row (row removal below is the primary fix).
    ["Unlimited email help — email a question about any concept any time and get a step-by-step answer back, by private email", ""],
    // Last-resort workshop wording, longest first, so a leftover sentence still reads.
    ["including repeats, so a student can re-attend any part of the loop",
     "and every workshop is different — when a concept comes around again, it comes with brand-new questions"],
    // Short tail pair removed Dec 16: it could leave "including repeats" behind.
     // Generic repeats pair removed Dec 16: it broke overrides.js exact matches.
    // (generic pair removed Dec 16 — see above)
  ];

  function cleanNode(node) {
    var v = node.nodeValue;
    if (!v || v.trim() === "Unlimited email help" || v.indexOf("Unlimited email help — email a question") !== -1) return;
    var orig = v;
    var i;
    for (i = 0; i < REPLACEMENTS.length; i++) {
      var from = REPLACEMENTS[i][0];
      if (from && v.indexOf(from) !== -1) v = v.split(from).join(REPLACEMENTS[i][1]);
    }
    // Last-resort sweeps: no "email help" and no workshop "re-attend" wording
    // may survive anywhere on the rendered site.
    if (/email help/i.test(v)) {
      v = v.replace(/ — plus unlimited email help/gi, "")
           .replace(/, plus unlimited email help/gi, "")
           .replace(/ \+ unlimited email help/gi, "")
           .replace(/unlimited email help/gi, "")
           .replace(/email help/gi, "");
    }
    if (false) { // (re-attend sweep disabled Dec 16)
      v = v.replace(/so a student can re-attend any part of the loop\.?/gi,
        "when a concept comes around again, it comes with brand-new questions.");
    }
    if (v !== orig) node.nodeValue = v.replace(/ {2,}/g, " ");
  }

  function textNodesUnder(el) {
    var out = [];
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  }

  // Some rendered sentences are split across neighbouring text nodes (React
  // splits them), so no single node contains the whole phrase. If a phrase
  // is still present in the page after the per-node pass, rewrite it across
  // the text nodes of the smallest element that contains it.
  function replaceAcross() {
    if (!document.body) return;
    for (var i = 0; i < REPLACEMENTS.length; i++) {
      var from = REPLACEMENTS[i][0];
      var to = REPLACEMENTS[i][1];
      if (!from || document.body.textContent.indexOf(from) === -1) continue;
      var els = document.body.querySelectorAll("*");
      var cands = [];
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (el.textContent && el.textContent.indexOf(from) !== -1 && el.textContent.length < 2000) cands.push(el);
      }
      cands.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
      for (var k = 0; k < cands.length; k++) {
        var target = cands[k];
        if (!target.isConnected || target.textContent.indexOf(from) === -1) continue;
        var childHas = false;
        for (var c = 0; c < target.children.length; c++) {
          if (target.children[c].textContent.indexOf(from) !== -1) { childHas = true; break; }
        }
        if (childHas) continue;
        var nodes = textNodesUnder(target);
        if (!nodes.length) continue;
        var joined = nodes.map(function (n) { return n.nodeValue; }).join("");
        if (joined.indexOf(from) === -1) continue;
        nodes[0].nodeValue = joined.split(from).join(to);
        for (var m = 1; m < nodes.length; m++) nodes[m].nodeValue = "";
      }
    }
  }

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }

  // 2b — remove the whole "Unlimited email help" feature row, desktop and phone.
  // Desktop: the row is a [role="row"] / tr / li containing the label button.
  // Phone: overrides19.js moves the label buttons into cards, so the button
  // itself is removed. Both copies are removed if both are in the DOM.
  function removeEmailHelpRows() {
    var els = document.querySelectorAll("*");
    var targets = [];
    var i;
    for (i = 0; i < els.length; i++) {
      if (norm(els[i].textContent) === "Unlimited email help") targets.push(els[i]);
    }
    targets.sort(function (a, b) {
      var da = 0, db = 0, x = a, y = b;
      while (x) { da++; x = x.parentElement; }
      while (y) { db++; y = y.parentElement; }
      return db - da;
    });
    targets.forEach(function (el) {
      if (!el.isConnected) return;
      var row = el.closest('[role="row"], tr, li');
      if (row && row !== document.body && row !== document.documentElement) { row.remove(); return; }
      var btn = el.closest("button");
      if (btn) { btn.remove(); return; }
      el.remove();
    });
    // Expanded-text copies, if any survive outside a removed row.
    var all = document.querySelectorAll("*");
    for (i = 0; i < all.length; i++) {
      var e2 = all[i];
      if (e2.children.length === 0 && e2.textContent &&
          e2.textContent.indexOf("Unlimited email help — email a question") !== -1) {
        var container = e2.closest('[role="row"], tr, li, button');
        if (container) container.remove(); else e2.remove();
      }
    }
  }

  function apply() {
    try {
      if (!document.body) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var nodes = [];
      var n;
      while ((n = walker.nextNode())) nodes.push(n);
      for (var i = 0; i < nodes.length; i++) {
        var p = nodes[i].parentElement;
        if (!p) continue;
        var tag = p.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "INPUT") continue;
        cleanNode(nodes[i]);
      }
      replaceAcross();
      removeEmailHelpRows();
    } catch (e) { /* never break the page */ }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; apply(); }, 100);
  }

  var tries = 0;
  var timer = setInterval(function () {
    apply();
    tries++;
    if (tries > 240) clearInterval(timer);
  }, 250);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  apply();
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { schedule(); });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
  window.addEventListener("click", function () { setTimeout(apply, 50); });
})();
