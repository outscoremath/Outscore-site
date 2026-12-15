// overrides17.js — Dec 15, 2026: un-nest the two One Year Gold rows in the
// phone tier cards (site-owner ruling, Dec 15, 2026).
//
// The ruling: "Full Academy access" and "Four quarterly 30-minute
// check-ins with parent, student, and instructor" are standalone top-level
// rows in the One Year Gold Mastery card — "it should be it's a lone
// thing" — each with its green checkmark on the RIGHT side, like every
// other row. They do NOT belong nested under "A full year of the rolling
// live workshops".
//
// What was wrong: overrides.js (patchGoldRows) inserts those two rows into
// the Gold card next to the workshops row, and in the card's markup they
// land inside that row's expanded area — between the workshops button and
// its explanation paragraph — so they only appear when the row is expanded,
// indented, with the check on the left of the "Included in One Year Gold"
// label. The workshops row's own explanation paragraph ("12 months of the
// rolling live workshops, ...") is the only thing that belongs in that
// expanded area: it stays nested, appearing when the row is expanded and
// disappearing when it is collapsed.
//
// This file loads after every earlier override and:
//  1. Moves any copy of either row that sits inside the workshops row's
//     expanded area (or inside any other row's expanded area) out to a
//     top-level row directly after the workshops row group. If a
//     standalone copy of the row already exists further down the card,
//     that copy is left exactly where it is and the nested copies are
//     simply removed. If no copy exists at all, a top-level row is added
//     in the same markup overrides.js uses (green check on the right).
//  2. Removes nested copies of either row from any other tier card's
//     expanded areas, the same way. It never touches any other feature
//     row or any other row's expanded content.
//  3. Never touches the desktop comparison table, prices, Affirm lines,
//     the Guide, the Free column, cart/checkout, or the headline.
// Idempotent; it re-applies itself whenever the app re-renders, so a late
// render or a phone/desktop switch cannot bring the nesting back.
(function () {
  "use strict";
  if (window.__ov17Done) return;
  window.__ov17Done = true;

  var LABEL_FULL = "Full Academy access";
  var LABEL_CHECKINS = "Four quarterly 30-minute check-ins with parent, student, and instructor";
  var LABELS = [LABEL_FULL, LABEL_CHECKINS];
  var WORKSHOPS = "A full year of the rolling live workshops";
  var EXPLAIN = "12 months of the rolling live workshops";
  var EXPLAIN_ALT = "12 months of weekly workshops starting from when you join";
  var GUIDE = "The Complete SAT Math PDF Guide";
  var FOLLOWING = (typeof Node !== "undefined" && Node.DOCUMENT_POSITION_FOLLOWING) || 4;

  // One top-level row, in exactly the markup overrides.js uses for these
  // two rows: the label on the left, a green check circle plus
  // "Included in One Year Gold" on the RIGHT side of the row.
  function goldRowHtml(label) {
    return '<div data-os17-row="true" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,0.08);">' +
      '<span style="flex:1 1 auto">' + label + '</span>' +
      '<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.85em;opacity:0.92;white-space:nowrap"><span style="display:inline-flex;width:26px;height:26px;border-radius:50%;background:#22c55e;color:#fff;align-items:center;justify-content:center;font-size:15px;line-height:1">&#10003;</span>Included in One Year Gold</span></div>';
  }

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }

  function insertAfter(node, ref) {
    if (!ref || !ref.parentElement) return null;
    if (ref.nextSibling) ref.parentElement.insertBefore(node, ref.nextSibling);
    else ref.parentElement.appendChild(node);
    return node;
  }

  function createRow(label) {
    var tmp = document.createElement("div");
    tmp.innerHTML = goldRowHtml(label);
    return tmp.firstChild;
  }

  // "overrides.js" wording for these rows ("Included in One Year Gold",
  // check on the right). The bundle's own status label reads "Included in
  // One Year Gold Mastery"; a row carrying that wording is the same row,
  // only in the bundle's wording, so it is never treated as the
  // overrides.js markup when a top-level row has to be built.
  function isGoldMarkup(el) {
    var t = el.textContent || "";
    return t.indexOf("Included in One Year Gold Mastery") === -1 &&
      t.indexOf("Included in One Year Gold") !== -1;
  }

  // The row element for one of the two labels inside a card: the smallest
  // DIV/LI that holds the label and its "Included in ..." status, and
  // holds nothing else (no button, no explanation paragraph, no other
  // row). A bare mention of the label in prose is not a row, and neither
  // is a feature-row button carrying the label.
  function findRows(card, label) {
    var out = [];
    var walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue || "";
      if (v.indexOf(label) === -1) continue;
      var el = node.parentElement;
      if (!el || !card.contains(el)) continue;
      if (el.closest("button, h1, h2, h3, h4, table")) continue;
      var pEl = el.closest("p");
      if (pEl && norm(pEl.textContent).length > 200) continue;
      var row = el;
      while (row.parentElement && row.parentElement !== card) {
        var p = row.parentElement;
        if (p.tagName !== "DIV" && p.tagName !== "LI") break;
        var pt = norm(p.textContent);
        if (pt.length > 260) break;
        if (pt.indexOf(EXPLAIN) !== -1 || pt.indexOf(EXPLAIN_ALT) !== -1) break;
        if (pt.indexOf(LABEL_FULL) !== -1 && pt.indexOf(LABEL_CHECKINS) !== -1) break;
        if (p.querySelector("button")) break;
        row = p;
      }
      if ((row.textContent || "").indexOf("Included in One Year Gold") === -1) continue;
      if (out.indexOf(row) === -1) out.push(row);
    }
    return out;
  }

  function findButton(card, text) {
    var btns = card.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      if ((btns[i].textContent || "").indexOf(text) !== -1) return btns[i];
    }
    return null;
  }

  // The workshops row's explanation paragraph (the current wording, or
  // the wording overrides.js replaces, while it is still unreplaced).
  function findExplain(card) {
    var walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue || "";
      if (v.indexOf(EXPLAIN) !== -1 || v.indexOf(EXPLAIN_ALT) !== -1) {
        var el = node.parentElement;
        while (el && el !== card && el.tagName !== "P" && el.tagName !== "DIV") el = el.parentElement;
        return el;
      }
    }
    return null;
  }

  function lca(a, b) {
    var chain = [];
    var n = a;
    while (n) { chain.push(n); n = n.parentElement; }
    n = b;
    while (n) { if (chain.indexOf(n) !== -1) return n; n = n.parentElement; }
    return null;
  }

  function before(a, b) {
    if (!a || !b || !a.compareDocumentPosition) return false;
    return !!(a.compareDocumentPosition(b) & FOLLOWING);
  }

  // Buttons in `el` other than `self` that are feature-row headers
  // (not "Reserve your spot" / "Get notified" style calls to action).
  function otherFeatureButtons(el, self) {
    var count = 0;
    var btns = el.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b === self) continue;
      var t = norm(b.textContent);
      if (!t) continue;
      if (/reserve|get notified|get it free|take the free|sign up|start now/i.test(t)) continue;
      count++;
    }
    return count;
  }

  function packagesSection() {
    var hs = document.querySelectorAll("h2");
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent) === "Packages") {
        var s = hs[i];
        while (s && s.tagName !== "SECTION") s = s.parentElement;
        return s || hs[i].parentElement;
      }
    }
    return null;
  }

  function isGoldCard(card) {
    var h = card.querySelector("h2, h3, h4");
    if (!h) return false;
    return norm(h.textContent).indexOf("One Year Gold") === 0;
  }

  function isGuideCard(card) {
    var h = card.querySelector("h2, h3, h4");
    if (!h) return false;
    return norm(h.textContent).indexOf(GUIDE) === 0;
  }

  function processGold(card) {
    var btn = findButton(card, WORKSHOPS);
    if (!btn) return;
    var explain = findExplain(card);
    var group = null;
    var groupEnd = null;
    var list = null;
    if (explain) {
      var common = lca(btn, explain);
      if (common && common !== card && otherFeatureButtons(common, btn) === 0) {
        group = common;
        groupEnd = common;
        list = common.parentElement;
      } else {
        var top = explain;
        while (top.parentElement && top.parentElement !== card) top = top.parentElement;
        groupEnd = top;
        list = top.parentElement;
      }
    } else {
      // The explanation paragraph is only rendered while the row is
      // expanded, so it may not be in the DOM yet. Fall back to the
      // button's own wrapper; later passes re-check once it renders.
      var bp = btn.parentElement;
      if (bp && bp !== card && otherFeatureButtons(bp, btn) === 0) {
        group = bp;
        groupEnd = bp;
        list = bp.parentElement;
      } else {
        groupEnd = btn;
        list = bp;
      }
    }
    if (!list) list = card;
    if (!groupEnd) groupEnd = btn;

    function isNested(row) {
      if (group && group.contains(row)) return true;
      if (explain && explain.contains(row)) return true;
      if (explain && before(btn, row) && before(row, explain)) return true;
      if (!explain && groupEnd === btn) {
        var n = btn.nextSibling;
        while (n) {
          if (n === row) return true;
          if (n.nodeType === 1) {
            if (n.tagName === "BUTTON") break;
            if (n.querySelector && n.querySelector("button")) break;
          }
          n = n.nextSibling;
        }
      }
      return false;
    }

    function isStandalone(row) {
      return !isNested(row) && (row.parentElement === list || row.parentElement === card);
    }

    function hasStandaloneButton(label) {
      var btns = card.querySelectorAll("button");
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if ((b.textContent || "").indexOf(label) === -1) continue;
        if (group && group.contains(b)) continue;
        if (explain && explain.contains(b)) continue;
        return true;
      }
      return false;
    }

    var anchor = groupEnd;
    LABELS.forEach(function (label) {
      var rows = findRows(card, label);
      var nested = [];
      var standalone = [];
      rows.forEach(function (r) {
        if (isStandalone(r)) standalone.push(r);
        else nested.push(r);
      });
      // A standalone copy already exists further down the card: leave
      // it exactly where it is; only the nested copies go.
      if (standalone.length || hasStandaloneButton(label)) {
        nested.forEach(function (r) { r.remove(); });
        return;
      }
      var gold = null;
      var i;
      for (i = 0; i < nested.length; i++) {
        if (isGoldMarkup(nested[i])) { gold = nested[i]; break; }
      }
      if (gold) {
        // Move the nested row out, whole, to directly after the
        // workshops row group — it keeps its markup and its check.
        insertAfter(gold, anchor);
        anchor = gold;
      } else {
        // Only a bundle-worded copy was nested (or none at all): remove
        // the nested copies and add the row in the overrides.js markup,
        // green check on the right, directly after the workshops rows.
        var created = createRow(label);
        insertAfter(created, anchor);
        anchor = created;
      }
      nested.forEach(function (r) { if (r !== gold) r.remove(); });
    });
  }

  function processOtherCard(card) {
    // Remove nested copies of either row from any other tier card's
    // expanded areas. A row is nested when it is not a direct child of
    // the card's feature list; top-level rows are left alone, and no
    // other feature is touched.
    var firstBtn = null;
    var btns = card.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].hasAttribute("aria-expanded")) { firstBtn = btns[i]; break; }
    }
    if (!firstBtn) return;
    var bp = firstBtn.parentElement;
    var list = card;
    if (bp && bp !== card && otherFeatureButtons(bp, firstBtn) === 0) list = bp.parentElement;
    else list = bp;
    if (!list) list = card;
    LABELS.forEach(function (label) {
      findRows(card, label).forEach(function (row) {
        if (row.parentElement !== list && row.parentElement !== card) row.remove();
      });
    });
  }

  function apply() {
    try {
      var pkg = packagesSection();
      var cards = pkg ? pkg.querySelectorAll("article") : document.querySelectorAll("article");
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        if (isGuideCard(card)) continue;
        if (isGoldCard(card)) processGold(card);
        else processOtherCard(card);
      }
    } catch (err) {
      // Never break the page over a cleanup pass.
    }
  }

  function start() {
    apply();
    var tries = 0;
    var timer = setInterval(function () {
      apply();
      if (++tries >= 60) clearInterval(timer);
    }, 500);
    if (window.MutationObserver) {
      var scheduled = false;
      new MutationObserver(function () {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () { scheduled = false; apply(); }, 250);
      }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    }
    window.addEventListener("resize", function(){if(innerWidth===window.__ov17W)return;window.__ov17W=innerWidth;apply();});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
