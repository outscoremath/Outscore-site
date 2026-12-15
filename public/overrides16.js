/*
 * overrides16.js - COMBINED (grouped summary-line) Packages presentation.
 *
 * Rebuild, Dec 15 2026. Renders the grouped summary lines in BOTH layouts:
 *   - desktop: the Packages comparison table (wide screens)
 *   - phone:   the stacked article tier cards (viewport <= 640px)
 * Each paid tier (One Year Gold Mastery, 12 Weeks of Live Workshops,
 * SAT Math Academy) shows its combined summary lines, followed by a
 * "See everything included" expander that reveals that tier's full
 * feature list and collapses back when tapped again. The Free column /
 * Free card is never grouped and never removed.
 *
 * HOW THE FULL LIST IS COLLAPSED (the Dec 15 fix):
 * The full list is NEVER hidden with a class, visibility, opacity or
 * display:none on its rows. Collapsed rows are DETACHED from the DOM
 * (removeChild) and kept only in memory; expanding re-inserts the very
 * same nodes, in their original order, before their original anchor.
 * A detached row has no box, no stripe and no height, so the collapsed
 * state cannot show blank striped rows. This also means overrides15's
 * once-a-second un-hide pass cannot resurrect collapsed rows: it can
 * only show nodes that are still in the document.
 *
 * The row that is detached in a phone card is the whole row box: the
 * highest ancestor of the feature button / state text that still holds
 * exactly one "Included in" / "Not included in" state. Detaching the
 * inner cell only (the overrides14 mistake) left the striped row box
 * in place; detaching the box removes it entirely. If the list
 * container is left with no children at all, it is hidden (inline
 * style on the empty container only, restored on expand) - never a
 * row, and never via a global class.
 *
 * The desktop table body is shared by all four columns, so it is
 * detached as a whole while every tier is collapsed, and re-inserted
 * (in original order) while any tier is expanded. Per tier, the
 * expander also opens that tier's own full list inside its header
 * cell (read live from the table rows, in table order), so each tier
 * expands independently. The Guide feature row is part of those lists
 * (it is an included feature); the Guide tier column / Guide card
 * itself is not touched here - overrides15 keeps it out of the
 * Packages area, as before.
 *
 * WHAT THIS FILE DOES NOT DO (the deleted overrides13/14 approach):
 * no display:block restacking of the table, no media-query restack,
 * no global hiding classes on feature rows, no copying/rewriting of
 * feature text. The original feature rows are never edited, copied
 * into the card layout, or removed permanently - only detached and
 * re-inserted. Prices, headlines, button labels, the cart and the
 * standalone /guide page are untouched. The ruled "one payment" text
 * is removed from the Gold header / Gold card (see overrides15).
 *
 * overrides11.js is retired (now a no-op stub): its desktop-only
 * summary layer moved here, so the two layers cannot inject duplicate
 * summaries or fight over the same expander buttons.
 *
 * NOTE: summary lines use \u2014 (em dash) and \u2019 (right single
 * quote) escapes so the file stays plain ASCII while the rendered
 * lines are the verbatim task wording.
 */
(function () {
  "use strict";

  var SUMMARIES = {
    gold: [
      "A full year of live workshops \u2014 all 59 concepts, taught live, year-round, repeats included",
      "700 promise, with four clear conditions",
      "Full Academy access \u2014 11+ hours of video, the practice bank, and the PDF Guide",
      "Every question explained and mapped \u2014 step-by-step solutions, mapped to its concept, filterable by concept and difficulty",
      "Quarterly check-ins, weekly assessments, and progress reports \u2014 plus unlimited email help",
      "Recordings, logins, and family extras \u2014 every workshop recording, your own login, second sibling saves 50%"
    ],
    weeks: [
      "Live workshops \u2014 all 59 concepts, taught live, for 12 weeks",
      "11+ hours of video, the practice bank, and the PDF Guide",
      "Every question explained and mapped \u2014 step-by-step solutions, mapped to its concept, filterable by concept and difficulty",
      "Weekly assessments and progress reports, plus unlimited email help",
      "Every workshop recording \u2014 including recordings from before you joined",
      "Your own login, second sibling saves 50%, free two-page concept summary"
    ],
    academy: [
      "11+ hours of long-form video lectures and lessons, at your teen\u2019s own pace",
      "Practice bank \u2014 every question for all 59 concepts, with full step-by-step solutions",
      "Every question mapped to its concept, filterable by concept and difficulty",
      "The Complete SAT Math PDF Guide and the free two-page concept summary",
      "Progress reports, unlimited email help, and one login for the whole family"
    ]
  };

  // The 700 promise, verbatim as it now is on the live page
  // (see overrides11.js): in the full list it is its own expandable
  // line labelled "700 promise", opening to the intro below plus the
  // four conditions. The summary line above it stays the task wording.
  var PROMISE_INTRO = "The 700 promise holds when the student:";
  var PROMISE_LABEL = "700 promise";
  var PROMISE_CONDITIONS = [
    "Attend at least 90% of the workshops",
    "Complete every assessment after each workshop",
    "Do the assigned practice work in the Academy",
    "Attend the quarterly check-ins"
  ];
  // Lines removed by earlier passes are not brought back (overrides11.js).
  var REMOVED = /Leave a review|Referral program|About \$46 per|10% back/i;

  // Single source of truth for every expander, in both layouts.
  var open = { gold: false, weeks: false, academy: false };
  var tableRows = [];
  var tierColMap = {};
  var cardData = new Map();
  var styleDone = false;

  var CSS =
    ".ov16-block{margin-top:14px;text-align:left}\n" +
    ".ov16-summary{list-style:none;margin:0 0 10px;padding:0}\n" +
    ".ov16-summary li{margin:0 0 6px;font-size:14px;line-height:1.45}\n" +
    ".ov16-expander{display:block;width:100%;padding:9px 12px;border:1px solid #cbd5e1;border-radius:999px;background:#fff;color:#0f172a;font-size:14px;font-weight:600;cursor:pointer;text-align:center}\n" +
    ".ov16-expander:hover{background:#f1f5f9}\n" +
    ".ov16-full{margin-top:10px}\n" +
    ".ov16-full ul{list-style:none;margin:0;padding:0}\n" +
    ".ov16-full li{margin:0 0 6px;font-size:14px;line-height:1.45}\n" +
    ".ov16-promise-btn{display:block;width:100%;padding:0;border:0;background:none;color:#0f172a;font-size:14px;font-weight:600;cursor:pointer;text-align:left;text-decoration:underline}\n" +
    ".ov16-promise-conditions{margin:6px 0 10px}\n" +
    ".ov16-promise-conditions p{margin:0 0 4px;font-size:13px}\n" +
    ".ov16-promise-conditions ul{list-style:disc;margin:0 0 0 18px;padding:0}\n" +
    ".ov16-promise-conditions li{font-size:13px}\n";

  function tierKey(text) {
    var s = (text || "").trim().toLowerCase();
    if (s.indexOf("one year gold mastery") === 0) return "gold";
    if (s.indexOf("12 weeks") === 0) return "weeks";
    if (s.indexOf("sat math academy") === 0) return "academy";
    return null;
  }

  function findPackagesSection() {
    var hs = document.querySelectorAll("h2");
    for (var i = 0; i < hs.length; i++) {
      if (hs[i].textContent.trim() === "Packages") {
        var sec = hs[i].closest("section");
        if (sec) return sec;
      }
    }
    var t = document.querySelector("table");
    return t ? t.closest("section") : null;
  }

  function findTable() {
    var sec = findPackagesSection();
    return sec ? sec.querySelector("table") : null;
  }

  function tierFromTh(th) {
    var h = th.querySelector("h2,h3,h4");
    return tierKey(h ? h.textContent : th.textContent);
  }

  function tierFromArticle(article) {
    var h = article.querySelector("h2,h3,h4");
    var k = tierKey(h ? h.textContent : article.textContent);
    return k || tierKey(article.textContent);
  }

  function makeSummaryList(lines) {
    var ul = document.createElement("ul");
    ul.className = "ov16-summary";
    lines.forEach(function (line) {
      var li = document.createElement("li");
      li.textContent = "\u2713 " + line;
      ul.appendChild(li);
    });
    return ul;
  }

  function makeExpander(tier, controlsId) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ov16-expander";
    b.setAttribute("aria-expanded", "false");
    if (controlsId) b.setAttribute("aria-controls", controlsId);
    b.setAttribute("data-ov16-tier", tier);
    b.textContent = "See everything included";
    b.addEventListener("click", function () { toggleTier(tier); });
    return b;
  }

  function toggleTier(tier) {
    open[tier] = !open[tier];
    syncAll();
  }

  function syncAll() { syncDesktop(); syncCards(); }

  // Ruled text fix (see overrides15): drop the bare "one payment" phrase
  // from the Gold price line, in either layout. Scoped to Gold only.
  function removeOnePayment(root) {
    if (!root || !root.textContent || root.textContent.indexOf("one payment") === -1) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (tn) {
      if (/one payment/i.test(tn.nodeValue)) {
        tn.nodeValue = tn.nodeValue.replace(/ ?one payment ?/gi, " ");
      }
    });
  }

  /* ---------------- desktop comparison table ---------------- */

  function currentTableRows() {
    var table = findTable();
    if (!table) return tableRows;
    var tb = table.querySelector("tbody");
    if (tb && tb.querySelectorAll("tr").length) {
      tableRows = Array.prototype.slice.call(tb.querySelectorAll("tr"));
    }
    return tableRows;
  }

  function ensureDesktopBlock(th, tier) {
    var block = th.querySelector(".ov16-block");
    if (block) return block;
    block = document.createElement("div");
    block.className = "ov16-block";
    block.setAttribute("data-ov16-tier", tier);
    block.appendChild(makeSummaryList(SUMMARIES[tier]));
    block.appendChild(makeExpander(tier, "ov16-full-" + tier));
    var panel = document.createElement("div");
    panel.className = "ov16-full";
    panel.id = "ov16-full-" + tier;
    panel.hidden = true;
    block.appendChild(panel);
    th.appendChild(block);
    return block;
  }

  // The tier's full list, read live from the table rows (table order).
  function fillPanel(block, tier) {
    if (!block) return;
    var panel = block.querySelector(".ov16-full");
    if (!panel) return;
    var col = tierColMap[tier];
    if (col === undefined || col === null) return;
    var rows = currentTableRows();
    if (!rows.length) return;
    var names = [];
    rows.forEach(function (tr) {
      var cell = tr.children[col];
      if (!cell) return;
      if ((cell.textContent || "").indexOf("Included in") === -1) return;
      var th = tr.querySelector("th");
      var name = th ? ((th.querySelector("button") || th).textContent || "").trim() : "";
      if (name && !REMOVED.test(name)) names.push(name);
    });
    var sig = names.join("|");
    if (panel.getAttribute("data-ov16-sig") === sig) return;
    panel.setAttribute("data-ov16-sig", sig);
    panel.innerHTML = "";
    var ul = document.createElement("ul");
    names.forEach(function (name) {
      var li = document.createElement("li");
      var lowName = name.toLowerCase();
      if (lowName.indexOf("700 promise") !== -1 || lowName.indexOf("700 score promise") !== -1) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "ov16-promise-btn";
        b.setAttribute("aria-expanded", "false");
        b.textContent = "\u2713 " + PROMISE_LABEL;
        var sub = document.createElement("div");
        sub.className = "ov16-promise-conditions";
        sub.hidden = true;
        var intro = document.createElement("p");
        intro.textContent = PROMISE_INTRO;
        sub.appendChild(intro);
        var sul = document.createElement("ul");
        PROMISE_CONDITIONS.forEach(function (c) {
          var sli = document.createElement("li");
          sli.textContent = c;
          sul.appendChild(sli);
        });
        sub.appendChild(sul);
        b.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var willOpen = sub.hidden;
          sub.hidden = !willOpen;
          b.setAttribute("aria-expanded", String(willOpen));
        });
        li.appendChild(b);
        li.appendChild(sub);
      } else {
        li.textContent = "\u2713 " + name;
      }
      ul.appendChild(li);
    });
    panel.appendChild(ul);
  }

  function buildDesktop() {
    var table = findTable();
    if (!table) return;
    var tb = table.querySelector("tbody");
    if (!tb) return;
    currentTableRows();
    if (!tableRows.length) return;
    tierColMap = {};
    var ths = table.querySelectorAll("thead th");
    for (var i = 0; i < ths.length; i++) {
      var tier = tierFromTh(ths[i]);
      if (!tier) continue;
      tierColMap[tier] = ths[i].cellIndex;
      if (tier === "gold") removeOnePayment(ths[i]);
      var block = ensureDesktopBlock(ths[i], tier);
      fillPanel(block, tier);
    }
  }

  function syncDesktop() {
    var table = findTable();
    if (!table) return;
    var tb = table.querySelector("tbody");
    if (!tb) return;
    currentTableRows();
    var anyOpen = open.gold || open.weeks || open.academy;
    var ths = table.querySelectorAll("thead th");
    for (var i = 0; i < ths.length; i++) {
      var tier = tierFromTh(ths[i]);
      if (!tier) continue;
      var block = ths[i].querySelector(".ov16-block");
      if (!block) continue;
      var btn = block.querySelector(".ov16-expander");
      var panel = block.querySelector(".ov16-full");
      if (btn) {
        btn.setAttribute("aria-expanded", String(open[tier]));
        btn.textContent = open[tier] ? "See less" : "See everything included";
      }
      if (panel) panel.hidden = !open[tier];
    }
    if (anyOpen) {
      // Re-insert the shared body rows, in original order.
      for (var j = 0; j < tableRows.length; j++) {
        var tr = tableRows[j];
        if (tr.parentNode !== tb) tb.appendChild(tr);
      }
    } else {
      // Collapse: detach every body row from the DOM (no blank rows left).
      var rows = [];
      var live = tb.querySelectorAll("tr");
      for (var k = 0; k < live.length; k++) rows.push(live[k]);
      for (var m = 0; m < rows.length; m++) {
        if (rows[m].parentNode === tb) tb.removeChild(rows[m]);
      }
      if (rows.length) tableRows = rows;
    }
  }

  /* ---------------- phone tier cards (<= 640px) ---------------- */

  function ownText(el) {
    var s = "";
    for (var i = 0; i < el.childNodes.length; i++) {
      if (el.childNodes[i].nodeType === 3) s += el.childNodes[i].nodeValue;
    }
    return s.trim();
  }

  // Innermost elements whose own text is an Included / Not included state.
  function getStateEls(root) {
    var all = root.querySelectorAll("*");
    var matches = [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest(".ov16-block")) continue;
      if (/^(Included in|Not included in)\b/.test(ownText(el))) matches.push(el);
    }
    return matches.filter(function (m) {
      for (var j = 0; j < matches.length; j++) {
        if (matches[j] !== m && m.contains(matches[j])) return false;
      }
      return true;
    });
  }

  function countStates(el, stateEls) {
    var n = 0;
    for (var i = 0; i < stateEls.length; i++) {
      if (el === stateEls[i] || el.contains(stateEls[i])) n++;
    }
    return n;
  }

  // The whole row box for a feature: the highest ancestor of the seed
  // that still holds exactly one state. Climbing past the inner cell is
  // what removes the striped row box itself (overrides14 stopped at the
  // inner cell and left the box behind as a blank striped row).
  function rowBox(article, seed, stateEls) {
    var el = seed;
    var box = null;
    while (el && el !== article) {
      el = el.parentElement;
      if (!el || el === article) break;
      var c = countStates(el, stateEls);
      if (c === 1) box = el;
      else if (c === 0) { /* keep climbing through wrappers */ }
      else break; // more than one state: the list container / the card
    }
    return box;
  }

  function deriveCardBoxes(article) {
    var stateEls = getStateEls(article);
    var seeds = stateEls.slice();
    var btns = article.querySelectorAll("button[aria-expanded], button[aria-label]");
    for (var i = 0; i < btns.length; i++) {
      if (!btns[i].closest(".ov16-block")) seeds.push(btns[i]);
    }
    var boxes = [];
    seeds.forEach(function (seed) {
      var box = rowBox(article, seed, stateEls);
      if (box && boxes.indexOf(box) === -1) boxes.push(box);
    });
    boxes.sort(function (a, b) {
      return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    return boxes;
  }

  function containersFor(boxes) {
    var list = [];
    boxes.forEach(function (box) {
      var p = box.parentElement;
      if (!p) return;
      var found = null;
      for (var i = 0; i < list.length; i++) {
        if (list[i].el === p) { found = list[i]; break; }
      }
      if (!found) { found = { el: p, boxes: [], anchor: null }; list.push(found); }
      found.boxes.push(box);
    });
    list.forEach(function (c) {
      var kids = c.el.children;
      var maxIdx = -1;
      for (var i = 0; i < kids.length; i++) {
        if (c.boxes.indexOf(kids[i]) !== -1) maxIdx = i;
      }
      c.anchor = (maxIdx >= 0 && maxIdx + 1 < kids.length) ? kids[maxIdx + 1] : null;
    });
    return list;
  }

  function ensureCardBlock(article, tier, boxes) {
    var block = article.querySelector(".ov16-block");
    if (block) return block;
    var firstBox = boxes[0];
    if (!firstBox) return null;
    var top = firstBox;
    while (top.parentElement && top.parentElement !== article) top = top.parentElement;
    if (!top.id) top.id = "ov16-card-rows-" + tier;
    block = document.createElement("div");
    block.className = "ov16-block";
    block.setAttribute("data-ov16-tier", tier);
    block.appendChild(makeSummaryList(SUMMARIES[tier]));
    block.appendChild(makeExpander(tier, top.id));
    article.insertBefore(block, top);
    return block;
  }

  function anchorFor(parent, data) {
    for (var i = 0; i < data.containers.length; i++) {
      if (data.containers[i].el === parent) {
        var a = data.containers[i].anchor;
        if (a && a.parentNode === parent) return a;
        return null;
      }
    }
    return null;
  }

  function applyCardState(article, data) {
    if (!document.contains(article)) { cardData.delete(article); return; }
    var isOpen = !!open[data.tier];
    var block = article.querySelector(".ov16-block");
    if (block) {
      var btn = block.querySelector(".ov16-expander");
      if (btn) {
        btn.setAttribute("aria-expanded", String(isOpen));
        btn.textContent = isOpen ? "See less" : "See everything included";
      }
    }
    if (!data.boxes.length) return;
    if (isOpen) {
      // Restore any emptied list container, then re-insert the same
      // row boxes, in original order, before their original anchor.
      data.containers.forEach(function (c) {
        if (c.el !== article && c.el.style) c.el.style.display = "";
      });
      data.boxes.forEach(function (entry) {
        entry.parent.insertBefore(entry.box, anchorFor(entry.parent, data));
      });
    } else {
      // Collapse: detach each whole row box from the DOM.
      data.boxes.forEach(function (entry) {
        if (entry.box.parentNode) entry.box.parentNode.removeChild(entry.box);
      });
      // A list container left with no children at all would be an
      // empty box; hide that empty container only (never a row).
      data.containers.forEach(function (c) {
        if (c.el !== article && c.el.childElementCount === 0) c.el.style.display = "none";
      });
    }
  }

  function buildCards() {
    var sec = findPackagesSection();
    if (!sec) return;
    var articles = sec.querySelectorAll("article");
    for (var i = 0; i < articles.length; i++) {
      var article = articles[i];
      var tier = tierFromArticle(article);
      if (!tier) continue; // Free card, Guide card, or an explained card: untouched
      var boxes = deriveCardBoxes(article);
      var data = cardData.get(article);
      if (boxes.length) {
        data = data || { tier: tier, boxes: [], containers: [] };
        data.tier = tier;
        data.boxes = boxes.map(function (b) { return { box: b, parent: b.parentElement }; });
        data.containers = containersFor(boxes);
        cardData.set(article, data);
        ensureCardBlock(article, tier, boxes);
        if (tier === "gold") removeOnePayment(article);
        applyCardState(article, data);
      } else if (data) {
        // Rows are currently detached (collapsed) - keep the stored
        // boxes and re-apply the state (e.g. after a re-render).
        applyCardState(article, data);
      }
      // No boxes and no stored data: the article has no feature rows
      // (for example an "explained" card) - leave it completely alone.
    }
  }

  function syncCards() {
    cardData.forEach(function (data, article) { applyCardState(article, data); });
  }

  /* ---------------- boot ---------------- */

  function injectStyle() {
    if (styleDone) return;
    if (document.querySelector("style.ov16-style")) { styleDone = true; return; }
    var s = document.createElement("style");
    s.className = "ov16-style";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
    styleDone = true;
  }

  function run() {
    try {
      injectStyle();
      if (!findPackagesSection()) return;
      buildDesktop();
      buildCards();
      syncAll();
    } catch (e) { /* never break the page */ }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  }
  run();
  setInterval(run, 500);
})();
