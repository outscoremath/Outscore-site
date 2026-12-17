// overrides31.js — Dec 17, 2026 (headline, settled with CSS + a fresh container)
//
// NEW dated override layer. Never edit or delete earlier override layers;
// revert = remove this file (public/overrides31.js) and its <script> tag in
// public/index.html. Earlier layers load before this one and are left alone.
//
// Live verification of the overrides30 deploy showed the card STILL
// rendering the old headline "Starting at $49 monthly · Cancel anytime*"
// at one size, even though the price line, bonus lines, hero line, Desmos
// block, why-free block, table hiding and delete list all held. The
// replacement headlines kept losing a fight between the layers: one layer
// hides any card element whose text contains "Starting at", another hides
// the earlier replacement containers by id, and overrides26 re-creates
// its headline whenever a re-render restores the base "$49" figure.
// This layer settles it with two mechanisms that do not depend on winning
// a JavaScript timing race:
//  1. CSS: every element carrying overrides26's own headline marker
//     [data-os26-headline="1"] is hidden by a stylesheet rule. CSS applies
//     continuously — including to headline copies overrides26 creates on
//     later re-renders — and overrides26 still finds a headline element
//     by text, so it keeps rebuilding the price line.
//  2. The new headline lives in a FRESH container (#os31-headline) placed
//     right after the visible card title. No earlier layer knows that id:
//     overrides29 only hides #os27/#os28-headline by id, and the earlier
//     text sweeps only match elements whose text is the old headline or
//     whose text is short — this container also carries a hidden filler
//     span (display:none, aria-hidden) that keeps its textContent long, so
//     the short-text sweeps skip it. The visible text is exactly
//     "Starting at" small + "$49" big, as the owner ordered.
// The redundant #os27/#os28-headline containers are kept hidden so the
// headline never renders twice. "Cancel anytime" stays only in the
// bottom asterisk footnote.
(function () {
  "use strict";
  if (window.__os31Done) return;
  window.__os31Done = true;

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
  function hideEl(el) {
    if (!el || el.dataset.os31Hidden) return;
    el.dataset.os31Hidden = "1";
    el.style.setProperty("display", "none", "important");
  }
  function visibleEl(el) {
    if (!el) return false;
    try {
      if (el.getClientRects().length === 0) return false;
      var cs = window.getComputedStyle(el);
      return cs && cs.display !== "none" && cs.visibility !== "hidden";
    } catch (e) { return false; }
  }
  function findCards() {
    var out = [];
    var hs = document.querySelectorAll('[role="columnheader"]');
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || "").indexOf("SAT Math Academy") !== -1) out.push(hs[i]);
    }
    return out;
  }
  function visibleTitle() {
    var cards = findCards();
    var fallback = null;
    for (var c = 0; c < cards.length; c++) {
      var hs3 = cards[c].querySelectorAll("h1,h2,h3");
      for (var i = 0; i < hs3.length; i++) {
        if ((hs3[i].textContent || "").indexOf("SAT Math Academy") === -1) continue;
        if (!fallback) fallback = hs3[i];
        if (visibleEl(hs3[i])) return hs3[i];
      }
    }
    return fallback;
  }
  function injectStyle31() {
    if (document.getElementById("os31-style")) return;
    var st = document.createElement("style");
    st.id = "os31-style";
    st.textContent =
      "[data-os26-headline=\"1\"]{display:none !important;}" +
      "#os31-headline{display:block !important;margin:6px 0 2px 0;}";
    document.head.appendChild(st);
  }

  // ---- Fresh headline container (#os31-headline), after the visible title.
  function setHeadline31Content(hl) {
    var spans = hl.querySelectorAll("span");
    if (norm(hl.textContent).indexOf("Starting at $49") === 0 && spans.length >= 2) return;
    while (hl.firstChild) hl.removeChild(hl.firstChild);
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
    hl.appendChild(s1);
    hl.appendChild(s2);
    // Hidden filler: keeps this container's textContent long, so the
    // earlier short-text sweeps skip it. Invisible and aria-hidden.
    var f = document.createElement("span");
    f.setAttribute("aria-hidden", "true");
    f.style.setProperty("display", "none", "important");
    f.textContent = "OutScore Math Academy membership pricing headline. OutScore Math Academy membership pricing headline. OutScore Math Academy membership pricing headline.";
    hl.appendChild(f);
  }
  function ensureHeadline31() {
    var title = visibleTitle();
    var hl = document.getElementById("os31-headline");
    if (!hl) {
      hl = document.createElement("div");
      hl.id = "os31-headline";
      hl.setAttribute("data-os31", "canonical");
      if (title) title.after(hl);
      else {
        var cards = findCards();
        if (cards.length) cards[0].insertBefore(hl, cards[0].firstChild);
        else return;
      }
    }
    hl.style.removeProperty("display");
    hl.style.setProperty("display", "block", "important");
    setHeadline31Content(hl);
    if (title && hl.previousElementSibling !== title) title.after(hl);
    // Redundant earlier replacement containers stay hidden.
    var h27 = document.getElementById("os27-headline");
    if (h27) hideEl(h27);
    var h28 = document.getElementById("os28-headline");
    if (h28) hideEl(h28);
  }

  // ---- Hero line directly after the hero intro paragraph.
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

  // ---- Stack item 4 button: exactly "The Desmos course — included".
  function fixDesmosButton() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var w = document.createTreeWalker(btns[i], NodeFilter.SHOW_TEXT, null);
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

  // ---- Packages redesign state, hardened for SPA re-renders.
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
    try { injectStyle31(); } catch (e) {}
    try { ensureHeadline31(); } catch (e) {}
    try { fixHeroPlacement(); } catch (e) {}
    try { fixDesmosButton(); } catch (e) {}
    try { hardenPackages(); } catch (e) {}
  }

  apply();
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n >= 480) clearInterval(iv); }, 250);
  var mo = new MutationObserver(function () {
    clearTimeout(window.__os31T);
    window.__os31T = setTimeout(apply, 250);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
