// overrides29.js — Dec 17, 2026 (headline root-cause fix)
//
// NEW dated override layer. Never edit or delete earlier override layers;
// revert = remove this file (public/overrides29.js) and its <script> tag in
// public/index.html. Earlier layers load before this one and are left alone.
//
// Root cause found by reading overrides26 (Dec 17, 2026): its applyCard
// rewrites EVERY leaf element in the price card whose text is exactly
// "$49" into the full headline "Starting at $49 monthly · Cancel
// anytime*" — including the first "$49" span of the price line itself.
// That is why the headline rendered twice and the price line read
// "monthly · $99 every three months …" with its leading "$49" gone.
// overrides27/28 searched by headline text inside one card copy, so they
// missed the extra copies (the card renders twice: desktop + phone).
// This layer fixes it at the source, in EVERY card copy:
//  1. Every element carrying overrides26's own marker
//     [data-os26-headline="1"], and every element whose text is exactly
//     the old headline, is handled: the first per card copy is rewritten
//     IN PLACE to "Starting at" small + "$49" big (the marker is kept, so
//     overrides26 keeps skipping it); the rest are hidden (their text is
//     kept, so overrides26 still finds a headline element and keeps
//     rebuilding the price line). Elements inside the price line itself
//     are excluded from headline handling and are fixed by the price-line
//     rebuild instead.
//  2. Price line: any price-line element whose text is not exactly
//     "$49 monthly · $99 every three months · $149 every six months
//     (about $25/month)" is rebuilt with the "$49" first — including the
//     damaged line that starts with "monthly".
//  3. The redundant overrides27/28 replacement headlines are hidden so
//     they can never render as a third copy.
//  4. Hero line is re-asserted directly after the hero intro paragraph
//     ("Start with the free assessment…"), and the Desmos button fix and
//     the Packages redesign hardening are re-asserted for re-renders.
// "Cancel anytime" stays only in the bottom asterisk footnote.
(function () {
  "use strict";
  if (window.__os29Done) return;
  window.__os29Done = true;

  var HEADLINE_OLD = "Starting at $49 monthly \u00b7 Cancel anytime*";
  var EXPECTED_LINE = "$49 monthly \u00b7 $99 every three months \u00b7 $149 every six months (about $25/month)";

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
  function hideEl(el) {
    if (!el || el.dataset.os29Hidden) return;
    el.dataset.os29Hidden = "1";
    el.style.setProperty("display", "none", "important");
  }
  function findCards() {
    var out = [];
    var hs = document.querySelectorAll('[role="columnheader"]');
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || "").indexOf("SAT Math Academy") !== -1) out.push(hs[i]);
    }
    return out;
  }
  function buildHeadlineSpans(host) {
    var s1 = document.createElement("span");
    s1.appendChild(document.createTextNode("Starting "));
    s1.appendChild(document.createTextNode("at "));
    s1.style.setProperty("font-size", "1.05rem", "important");
    s1.style.setProperty("font-weight", "600", "important");
    var s2 = document.createElement("span");
    s2.appendChild(document.createTextNode("$"));
    s2.appendChild(document.createTextNode("49"));
    s2.style.setProperty("font-size", "3rem", "important");
    s2.style.setProperty("font-weight", "800", "important");
    s2.style.setProperty("line-height", "1", "important");
    host.appendChild(s1);
    host.appendChild(s2);
  }
  function buildPriceLine(line) {
    while (line.firstChild) line.removeChild(line.firstChild);
    function price(num, suffix) {
      var dollar = document.createElement("span");
      dollar.textContent = "$";
      var n = document.createElement("span");
      n.textContent = num;
      line.appendChild(dollar);
      line.appendChild(n);
      line.appendChild(document.createTextNode(suffix));
    }
    price("49", " monthly \u00b7 ");
    price("99", " every three months \u00b7 ");
    price("149", " every six months ");
    var helper = document.createElement("span");
    helper.textContent = "(about $25/month)";
    line.appendChild(helper);
  }

  // ---- 1 + 2. Per card copy: headline rewrite + price-line rebuild.
  function fixCards() {
    var cards = findCards();
    for (var ci = 0; ci < cards.length; ci++) {
      var card = cards[ci];
      var title = null;
      var hs3 = card.querySelectorAll("h1,h2,h3");
      for (var i = 0; i < hs3.length; i++) {
        if ((hs3[i].textContent || "").indexOf("SAT Math Academy") !== -1) { title = hs3[i]; break; }
      }
      if (title) {
        title.style.setProperty("font-size", "2rem", "important");
        title.style.setProperty("line-height", "1.15", "important");
        title.style.setProperty("font-weight", "800", "important");
      }
      // The price-line element(s): smallest element(s) containing the
      // "$99 every three months" text. Anything inside one is a price-line
      // internal, never a headline candidate.
      var priceEls = [];
      var all = card.querySelectorAll("*");
      for (var j = 0; j < all.length; j++) {
        var el = all[j];
        if ((el.textContent || "").indexOf("$99 every three months") !== -1 && norm(el.textContent).length < 220) priceEls.push(el);
      }
      priceEls.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
      function inPriceLine(node) {
        for (var k = 0; k < priceEls.length; k++) { if (priceEls[k].contains(node)) return true; }
        return false;
      }
      // Headline candidates: overrides26's marked elements, plus any
      // element whose text is exactly the old headline — outside the
      // price line, and not one of our own inserted blocks.
      var cands = [];
      for (var m = 0; m < all.length; m++) {
        var e2 = all[m];
        if (e2.closest && e2.closest("#os27-headline,#os27-priceline,#os27-bonus,#os28-headline,#os29-headline")) continue;
        if (inPriceLine(e2)) continue;
        if (e2.querySelector && (e2.querySelector("h1,h2,h3") || e2.querySelector("a,button"))) continue;
        var marked = e2.getAttribute && e2.getAttribute("data-os26-headline") === "1";
        var exact = norm(e2.textContent) === HEADLINE_OLD;
        if (!marked && !exact) continue;
        if (norm(e2.textContent).length > 200) continue;
        cands.push(e2);
      }
      cands.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
      var rewritten = false;
      for (var n = 0; n < cands.length; n++) {
        var cand = cands[n];
        if (norm(cand.textContent) === "Starting at $49") { rewritten = true; continue; }
        if (!rewritten) {
          cand.textContent = "";
          cand.setAttribute("data-os29-headline", "1");
          buildHeadlineSpans(cand);
          rewritten = true;
        } else {
          hideEl(cand);
        }
      }
      // Redundant replacement headlines from overrides27/28: never a third copy.
      var h27 = document.getElementById("os27-headline");
      if (h27) hideEl(h27);
      var h28 = document.getElementById("os28-headline");
      if (h28) hideEl(h28);
      // Price line rebuild (leaf-most damaged or wrong lines only).
      var lines = [];
      for (var p = 0; p < priceEls.length; p++) {
        var pe = priceEls[p];
        if (pe.closest && pe.closest("#os27-bonus")) continue;
        var inner = false;
        for (var q = 0; q < priceEls.length; q++) {
          if (priceEls[q] !== pe && priceEls[q].contains(pe)) { inner = true; break; }
        }
        if (!inner) lines.push(pe);
      }
      for (var r = 0; r < lines.length; r++) {
        var le = lines[r];
        if (norm(le.textContent) === EXPECTED_LINE) continue;
        if (le.querySelector && le.querySelector("a,button,h1,h2,h3")) continue;
        buildPriceLine(le);
      }
    }
  }

  // ---- 3. Stack item 4 button: exactly "The Desmos course — included".
  function fixDesmosButton() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null);
      var list = [], n;
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (tn) {
        var v = tn.nodeValue || "";
        if (v.indexOf("The Desmos course \u2014 included, included") !== -1) {
          tn.nodeValue = v.replace("The Desmos course \u2014 included, included", "The Desmos course \u2014 included");
        } else if (v.indexOf("The Desmos course, included") !== -1) {
          tn.nodeValue = v.replace("The Desmos course, included", "The Desmos course \u2014 included");
        }
      });
    }
  }

  // ---- 4. Hero line directly after the hero intro paragraph.
  function fixHeroPlacement() {
    var line = document.getElementById("os27-hero-line");
    if (!line) return;
    var anchor = null;
    var els = document.querySelectorAll("p, div");
    var best = Infinity;
    for (var i = 0; i < els.length; i++) {
      var t = norm(els[i].textContent);
      if (t.indexOf("Start with the free assessment") === 0 && t.length < best) { anchor = els[i]; best = t.length; }
    }
    if (!anchor) return;
    if (line.previousElementSibling !== anchor) anchor.after(line);
  }

  // ---- 5. Packages redesign state, hardened for SPA re-renders.
  function hardenPackages() {
    document.querySelectorAll("h2").forEach(function (h) {
      if (norm(h.textContent) === "Packages") h.textContent = "What's included in the Academy";
    });
    document.querySelectorAll("a").forEach(function (a) {
      if (norm(a.textContent) === "Packages") a.textContent = "What's included";
    });
    var tables = document.querySelectorAll('[role="table"], table');
    for (var ti = 0; ti < tables.length; ti++) {
      var t = tables[ti];
      var label = norm(t.getAttribute("aria-label") || "");
      if (label.indexOf("Packages compared") === -1 && label.indexOf("What's included") === -1) continue;
      var rows = t.querySelectorAll('[role="rowheader"], [role="row"], tr, th, article');
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (r.getAttribute && r.getAttribute("role") === "columnheader") continue;
        if (r.querySelector && r.querySelector('[role="columnheader"]')) continue;
        if (r.querySelector && r.querySelector("h3")) continue;
        hideEl(r);
        var par = r.parentElement;
        if (par && par !== t && norm(par.textContent) === norm(r.textContent)) hideEl(par);
      }
    }
    var pats = [/workshop/i, /Weekly assessment after each live session/i, /700 promise/i, /stay-until-700/i, /stay until 700/i, /until they hit 700/i, /Every workshop in your 12 months/i, /Every workshop recording/i, /Second sibling saves 50%/i, /Live workshops year-round/i];
    var btns = document.querySelectorAll("button");
    for (var b = 0; b < btns.length; b++) {
      var bt = btns[b].textContent || "";
      var hit = false;
      for (var p = 0; p < pats.length; p++) { if (pats[p].test(bt)) { hit = true; break; } }
      if (!hit) continue;
      var par2 = btns[b].parentElement;
      if (par2 && par2.querySelectorAll("button").length === 1 && norm(par2.textContent).length < 600) hideEl(par2);
      else hideEl(btns[b]);
    }
  }

  function apply() {
    try { hardenPackages(); } catch (e) {}
    try { fixCards(); } catch (e) {}
    try { fixDesmosButton(); } catch (e) {}
    try { fixHeroPlacement(); } catch (e) {}
  }

  apply();
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n >= 120) clearInterval(iv); }, 1000);
  var mo = new MutationObserver(function () {
    clearTimeout(window.__os29T);
    window.__os29T = setTimeout(apply, 250);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
