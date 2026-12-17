// overrides30.js — Dec 17, 2026 (canonical headline, kept visible)
//
// NEW dated override layer. Never edit or delete earlier override layers;
// revert = remove this file (public/overrides30.js) and its <script> tag in
// public/index.html. Earlier layers load before this one and are left alone.
//
// What live verification of the overrides29 deploy showed (Dec 17, 2026):
// overrides29 fixed the price line ("$49 monthly · $99 every three months
// · $149 every six months (about $25/month)" now renders with its "$49"),
// hid the duplicated old headline, and kept everything else — but the new
// headline itself was not visible. Cause: overrides29 rewrote headline
// copies and hid overrides27's own headline element (#os27-headline) on
// every apply, while overrides27's card sweep hides any card element whose
// text contains "Starting at". The rewritten copies therefore ended up
// hidden, and no visible headline remained.
// This layer ends that fight by reusing overrides27's OWN headline
// container (#os27-headline) as the one canonical headline, because every
// earlier layer already skips it:
//  - overrides27 skips anything inside #os27-headline (its inOwn check
//    uses closest(), which matches the element itself too);
//  - overrides26 only rewrites leaf elements whose text is exactly "$49"
//    or exactly "Starting at", and skips data-os26-headline elements —
//    this container's text is "Starting at $49", neither;
//  - overrides28 only hides #os27-headline when it rewrote nothing, and
//    its headline search needs the word "monthly", which this container
//    does not contain.
// So on every apply (500 ms interval + MutationObserver, which runs after
// the earlier layers' observers and therefore has the last word), this
// layer makes sure #os27-headline exists, holds exactly "Starting at"
// small + "$49" big, sits right after the VISIBLE card title, and is
// visibly displayed — undoing any hiding an earlier layer applied to it.
// "Cancel anytime" stays only in the bottom asterisk footnote.
(function () {
  "use strict";
  if (window.__os30Done) return;
  window.__os30Done = true;

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
  function hideEl(el) {
    if (!el || el.dataset.os30Hidden) return;
    el.dataset.os30Hidden = "1";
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
  function setHeadlineContent(hl) {
    if (norm(hl.textContent) === "Starting at $49" && hl.querySelectorAll("span").length >= 2) return;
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
  }

  // ---- Canonical headline: reuse #os27-headline, keep it visible.
  function ensureHeadline() {
    var title = visibleTitle();
    var hl = document.getElementById("os27-headline");
    if (!hl) {
      hl = document.createElement("div");
      hl.id = "os27-headline";
      hl.setAttribute("data-os27", "headline");
      hl.setAttribute("data-os30", "canonical");
      if (title) title.after(hl);
      else {
        var cards = findCards();
        if (cards.length) cards[0].insertBefore(hl, cards[0].firstChild);
        else return;
      }
    }
    // Undo any hiding an earlier layer applied to this container.
    delete hl.dataset.os27Hidden;
    delete hl.dataset.os28Hidden;
    delete hl.dataset.os29Hidden;
    hl.style.removeProperty("display");
    hl.style.setProperty("display", "block", "important");
    hl.style.setProperty("margin", "6px 0 2px 0", "important");
    setHeadlineContent(hl);
    // It belongs right after the visible card title.
    if (title && hl.previousElementSibling !== title) title.after(hl);
    // Any other "Starting at $49 monthly" headline copies stay hidden.
    var cards2 = findCards();
    for (var c = 0; c < cards2.length; c++) {
      var all = cards2[c].querySelectorAll("*");
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el === hl || (hl.contains && hl.contains(el))) continue;
        if (el.closest && el.closest("#os27-priceline,#os27-bonus")) continue;
        if (el.querySelector && (el.querySelector("h1,h2,h3") || el.querySelector("a,button"))) continue;
        if (norm(el.textContent) === "Starting at $49 monthly \u00b7 Cancel anytime*") hideEl(el);
      }
    }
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
    try { ensureHeadline(); } catch (e) {}
    try { fixHeroPlacement(); } catch (e) {}
    try { fixDesmosButton(); } catch (e) {}
    try { hardenPackages(); } catch (e) {}
  }

  apply();
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n >= 240) clearInterval(iv); }, 500);
  var mo = new MutationObserver(function () {
    clearTimeout(window.__os30T);
    window.__os30T = setTimeout(apply, 250);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
