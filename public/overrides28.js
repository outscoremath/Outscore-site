// overrides28.js — Dec 17, 2026 (verification fixes for the overrides27 pass)
//
// NEW dated override layer. Never edit or delete earlier override layers;
// revert = remove this file (public/overrides28.js) and its <script> tag in
// public/index.html. Earlier layers load before this one and are left alone.
//
// Live verification of the overrides27 deploy (Dec 17, 2026, 10:31 AM EST)
// found four defects, fixed here — overrides27's own content is untouched:
//  1. Card headline: the old "Starting at $49 monthly · Cancel anytime*"
//     headline was still rendering (twice), with $49 at the same size as
//     the rest, and the overrides27 replacement headline was not visible.
//     This layer rewrites the visible headline element IN PLACE — the
//     element the earlier layer created — into "Starting at" small plus
//     "$49" big, hides any extra copies, and re-applies on every DOM
//     change, so a re-created copy gets rewritten too. "Cancel anytime"
//     stays only in the bottom asterisk footnote.
//  2. Price line: the leading "$49" had dropped off the line, which read
//     "monthly · $99 every three months · $149 every six months (about
//     $25/month)". This layer restores the leading "$49 monthly · " when
//     it is missing.
//  3. Stack item 4 button read "The Desmos course — included, included"
//     (the draft headline was appended to the old ", included" suffix).
//     Fixed to exactly "The Desmos course — included".
//  4. Hero support line landed under the hero tagline instead of directly
//     under the hero intro paragraph ("Start with the free assessment…").
//     This layer moves it to directly after that paragraph.
//  5. Hardening for the Packages redesign state: the live table's label
//     is "Packages compared" (not "What's included"), so overrides27's
//     table selector missed it on renders where the earlier layer's hiding
//     had been wiped by a SPA re-render. This layer hides the comparison
//     body rows for BOTH labels and re-asserts the heading/nav rename
//     ("Packages" -> "What's included in the Academy" / "What's
//     included") whenever a re-render restores them, plus the workshop /
//     delete-list sweep for any rows that resurface.
(function () {
  "use strict";
  if (window.__os28Done) return;
  window.__os28Done = true;

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
  function hideEl(el) {
    if (!el || el.dataset.os28Hidden) return;
    el.dataset.os28Hidden = "1";
    el.style.setProperty("display", "none", "important");
  }
  function walkText(root, fn) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(fn);
  }
  function deepestContaining(root, needle) {
    var best = null, bestLen = Infinity;
    var els = root.getElementsByTagName("*");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var t = el.textContent || "";
      if (t.indexOf(needle) !== -1 && t.length < bestLen) { best = el; bestLen = t.length; }
    }
    return best;
  }
  function inOwn28(el) {
    return !!(el && el.closest && el.closest("#os27-headline,#os27-priceline,#os27-bonus,#os28-headline"));
  }
  function findCard() {
    var hs = document.querySelectorAll('[role="columnheader"]');
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || "").indexOf("SAT Math Academy") !== -1) return hs[i];
    }
    return null;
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

  // ---- 1. Card headline, rewritten in place in the visible element.
  function fixHeadline() {
    var card = findCard();
    if (!card) return;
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
    var copies = [];
    var all = card.querySelectorAll("*");
    for (var j = 0; j < all.length; j++) {
      var el = all[j];
      if (inOwn28(el)) continue;
      if (el.querySelector && (el.querySelector("h1,h2,h3") || el.querySelector("a,button"))) continue;
      var t = el.textContent || "";
      if (t.indexOf("Starting at $49 monthly") !== -1 && norm(t).length < 200) copies.push(el);
    }
    copies.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
    var rewritten = false;
    copies.forEach(function (el) {
      var t = el.textContent || "";
      if (t.indexOf("$99 every three months") !== -1) {
        // Headline and price line share this wrapper: strip only the
        // headline text nodes, keep the price line.
        walkText(el, function (n) {
          var v = n.nodeValue || "";
          if (v.indexOf("Starting at") === -1 && v.indexOf("Cancel anytime") === -1) return;
          if (v.indexOf("$99 every three months") !== -1) {
            n.nodeValue = v.replace(/Starting at \$49 monthly \u00b7 Cancel anytime\*/g, "");
          } else {
            n.nodeValue = "";
          }
        });
        return;
      }
      if (!rewritten) {
        el.textContent = "";
        el.setAttribute("data-os28", "headline");
        buildHeadlineSpans(el);
        rewritten = true;
      } else {
        hideEl(el);
      }
    });
    // If no headline element existed at all, create one after the title.
    if (!rewritten && !document.getElementById("os28-headline")) {
      var hl = document.createElement("div");
      hl.id = "os28-headline";
      hl.setAttribute("data-os28", "headline");
      buildHeadlineSpans(hl);
      if (title) title.after(hl);
      else card.insertBefore(hl, card.firstChild);
    }
    // The overrides27 headline (hidden by an earlier layer) stays hidden
    // and harmless; never let it reappear as a third copy.
    var old27 = document.getElementById("os27-headline");
    if (old27 && !rewritten) hideEl(old27);
  }

  // ---- 2. Price line: restore the leading "$49 monthly" if it dropped.
  function fixPriceLine() {
    var card = findCard();
    if (!card) return;
    var el = deepestContaining(card, "$99 every three months");
    if (!el || el === card || inOwn28(el)) return;
    if (!/^(P|DIV|SPAN)$/.test(el.tagName)) return;
    if (norm(el.textContent).indexOf("$49 monthly") !== -1) return;
    var pre = document.createElement("span");
    pre.appendChild(document.createTextNode("$"));
    pre.appendChild(document.createTextNode("49 monthly \u00b7 "));
    el.insertBefore(pre, el.firstChild);
  }

  // ---- 3. Stack item 4 button: exactly "The Desmos course — included".
  function fixDesmosButton() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      walkText(btns[i], function (n) {
        var v = n.nodeValue || "";
        if (v.indexOf("The Desmos course \u2014 included, included") !== -1) {
          n.nodeValue = v.replace("The Desmos course \u2014 included, included", "The Desmos course \u2014 included");
        } else if (v.indexOf("The Desmos course, included") !== -1) {
          n.nodeValue = v.replace("The Desmos course, included", "The Desmos course \u2014 included");
        }
      });
    }
  }

  // ---- 4. Hero line directly after the hero intro paragraph.
  function fixHeroPlacement() {
    var line = document.getElementById("os27-hero-line");
    if (!line) return;
    var anchor = null;
    var ps = document.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].textContent || "").indexOf("Start with the free assessment") !== -1) { anchor = ps[i]; break; }
    }
    if (!anchor) return;
    if (line.previousElementSibling !== anchor) anchor.after(line);
  }

  // ---- 5. Packages redesign state, hardened for SPA re-renders.
  function injectStyle28() {
    if (document.getElementById("os28-style")) return;
    var st = document.createElement("style");
    st.id = "os28-style";
    st.textContent =
      "table[aria-label='Packages compared — what each package includes'] [role='rowheader']{display:none !important;}" +
      "table[aria-label=\"What's included in the Academy\"] [role='rowheader']{display:none !important;}" +
      "[data-os28='rowhidden']{display:none !important;}";
    document.head.appendChild(st);
  }
  var DELETE_PATTERNS = [
    /workshop/i,
    /Weekly assessment after each live session/i,
    /700 promise/i,
    /stay-until-700/i,
    /stay until 700/i,
    /until they hit 700/i,
    /Every workshop in your 12 months/i,
    /Every workshop recording/i,
    /Second sibling saves 50%/i,
    /Live workshops year-round/i
  ];
  function hardenPackages() {
    // Heading / nav rename, re-asserted if a re-render restores "Packages".
    document.querySelectorAll("h2").forEach(function (h) {
      if (norm(h.textContent) === "Packages") h.textContent = "What's included in the Academy";
    });
    document.querySelectorAll("a").forEach(function (a) {
      if (norm(a.textContent) === "Packages") a.textContent = "What's included";
    });
    // Comparison body rows, for BOTH table labels seen live.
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
        r.dataset.os28 = "rowhidden";
        var par = r.parentElement;
        if (par && par !== t && norm(par.textContent) === norm(r.textContent)) hideEl(par);
      }
    }
    // Workshop / delete-list sweep for anything that resurfaces.
    var btns = document.querySelectorAll("button");
    for (var b = 0; b < btns.length; b++) {
      var bt = btns[b].textContent || "";
      var hit = false;
      for (var p = 0; p < DELETE_PATTERNS.length; p++) { if (DELETE_PATTERNS[p].test(bt)) { hit = true; break; } }
      if (!hit) continue;
      var par2 = btns[b].parentElement;
      if (par2 && par2.querySelectorAll("button").length === 1 && norm(par2.textContent).length < 600) hideEl(par2);
      else hideEl(btns[b]);
    }
  }

  function apply() {
    try { injectStyle28(); } catch (e) {}
    try { hardenPackages(); } catch (e) {}
    try { fixHeadline(); } catch (e) {}
    try { fixPriceLine(); } catch (e) {}
    try { fixDesmosButton(); } catch (e) {}
    try { fixHeroPlacement(); } catch (e) {}
  }

  apply();
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n >= 120) clearInterval(iv); }, 1000);
  var mo = new MutationObserver(function () {
    clearTimeout(window.__os28T);
    window.__os28T = setTimeout(apply, 250);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
