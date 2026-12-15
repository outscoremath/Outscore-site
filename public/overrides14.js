/* overrides14.js — Dec 15, 2026
 *
 * WHY THIS FILE EXISTS
 * The Packages comparison renders in TWO layouts, chosen by viewport width:
 *   - wide/desktop: a real <table> (role="table") whose columns are the tiers;
 *   - narrow/phone: stacked <article> cards, one per tier.
 * Earlier overrides were written against only one layout each, so each fix
 * only showed in one layout:
 *   - overrides11.js adds the tier summary lines + "See everything included"
 *     expander, but only by reading the <table>. On a phone (cards) there is
 *     no table, so no summaries appear — that is why Change 8 (Dec 14,
 *     11:32 PM) was missing from the live page on the owner's iPhone.
 *   - overrides12.js removes the "one payment" line, but only inside an
 *     <article>. On desktop (table) there is no article holding the $1,999
 *     price, so "one payment" stayed visible under $1,999 there.
 * This file closes both gaps without touching the other layout's working
 * behaviour: it adds the summary layer to the CARD layout (leaving the
 * table layout, and overrides11's summaries there, alone), it removes the
 * "one payment" line in EITHER layout, and it fixes the package buttons'
 * aria-labels (still "Add ... to your saved cart") to match their visible
 * "Reserve Your Spot" label.
 *
 * CARD LAYOUT — SUMMARY LAYER (restores Change 8)
 * Each paid tier card (Gold Mastery, 12 Weeks, Academy) gets a short, clean
 * set of SUMMARY lines plus a "See everything included" expander. The
 * expander opens and closes the tier's FULL original checkmark list — the
 * list itself is never copied, edited, or removed; its rows are only hidden
 * while the summary is shown, so nothing is lost (Gold 21 items, 12 Weeks
 * 15, Academy 11). The 700 promise keeps its four conditions inside the
 * full list (it stays its own expandable row). No "mentorship", no
 * "guarantee" anywhere. The Free column gets no summary block.
 *
 * PERSISTENCE — React re-renders this page, which can wipe nodes an
 * override inserted. Like overrides12/13, this file re-applies itself on
 * an interval (30 x 500 ms) and on a persistent MutationObserver, and it
 * remembers each card's open/closed choice on the card itself, so a
 * re-render restores the same state instead of resetting it.
 */
(function () {
  "use strict";

  /* Owner-ruled summary lines (Dec 14, 11:32 PM), verbatim. */
  var SUMMARY = {
    "One Year Gold Mastery": [
      "A full year of live workshops — all 59 concepts, taught live, year-round, repeats included",
      "700 promise, with four clear conditions",
      "Full Academy access — 11+ hours of video, the practice bank, and the PDF Guide",
      "Every question explained and mapped — step-by-step solutions, mapped to its concept, filterable by concept and difficulty",
      "Quarterly check-ins, weekly assessments, and progress reports — plus unlimited email help",
      "Recordings, logins, and family extras — every workshop recording, your own login, second sibling saves 50%, free two-page concept summary"
    ],
    "12 Weeks of Live Workshops": [
      "Live workshops — all 59 concepts, taught live, for 12 weeks",
      "11+ hours of video, the practice bank, and the PDF Guide",
      "Every question explained and mapped — step-by-step solutions, mapped to its concept, filterable by concept and difficulty",
      "Weekly assessments and progress reports, plus unlimited email help",
      "Every workshop recording — including recordings from before you joined",
      "Your own login, second sibling saves 50%, free two-page concept summary"
    ],
    "SAT Math Academy": [
      "11+ hours of long-form video lectures and lessons, at your teen's own pace",
      "Practice bank — every question for all 59 concepts, with full step-by-step solutions",
      "Every question mapped to its concept, filterable by concept and difficulty",
      "The Complete SAT Math PDF Guide and the free two-page concept summary",
      "Progress reports, unlimited email help, and one login for the whole family"
    ]
  };

  var STATE = /Included in|Not included in/;

  function ensureStyle() {
    if (document.getElementById("ov14-style")) return;
    var css =
      ".ov14-summary{margin:12px 0 6px}" +
      ".ov14-summary p{margin:3px 0}" +
      ".ov14-expander{background:none;border:0;padding:0;margin:6px 0 0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer;text-align:left}" +
      ".ov14-collapsed .ov14-feature{display:none !important}";
    var style = document.createElement("style");
    style.id = "ov14-style";
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  function findPackages() {
    var heads = document.querySelectorAll("h2");
    for (var i = 0; i < heads.length; i++) {
      if ((heads[i].textContent || "").trim() === "Packages") {
        var sec = heads[i].closest ? heads[i].closest("section") : null;
        if (sec) return sec;
        return heads[i].parentElement;
      }
    }
    return null;
  }

  function tierKey(article) {
    var h = article.querySelector("h1,h2,h3,h4,h5,h6");
    var name = h ? (h.textContent || "").trim() : "";
    if (!name) {
      var first = article.firstElementChild;
      name = first ? (first.textContent || "").trim() : "";
    }
    if (SUMMARY[name]) return name;
    if (name.indexOf("SAT Math Academy") === 0) return "SAT Math Academy";
    return null;
  }

  /* Walk up from a feature button (or a state text node) to the row that
     holds that one feature's label and its Included / Not included state.
     A row holds exactly one state; a container holding many rows does not
     qualify, so the walk never climbs far enough to hide the whole list. */
  function findRow(node, stopEl) {
    var el = node.nodeType === 3 ? node.parentElement : node;
    while (el && el !== stopEl) {
      var t = el.textContent || "";
      var states = t.match(/Included in|Not included in/g);
      if (states && states.length === 1) {
        var hasBtn = !!el.querySelector("button");
        var stripped = t
          .replace(/Included in[^\n]*/g, "")
          .replace(/Not included in[^\n]*/g, "")
          .trim();
        if (hasBtn || stripped) return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  function markRows(article) {
    var rows = [];
    function add(row) {
      if (row && rows.indexOf(row) === -1) {
        row.classList.add("ov14-feature");
        rows.push(row);
      }
    }
    var btns = article.querySelectorAll("button[aria-expanded]");
    for (var i = 0; i < btns.length; i++) add(findRow(btns[i], article));
    var walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (STATE.test(node.nodeValue || "")) add(findRow(node, article));
    }
    rows.sort(function (a, b) {
      return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    return rows;
  }

  function buildBlock(key, expanded) {
    var wrap = document.createElement("div");
    wrap.className = "ov14-summary";
    var lines = SUMMARY[key];
    for (var i = 0; i < lines.length; i++) {
      var p = document.createElement("p");
      p.className = "ov14-line";
      p.textContent = "\u2713 " + lines[i];
      wrap.appendChild(p);
    }
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ov14-expander";
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    btn.textContent = "See everything included " + (expanded ? "\u25BE" : "\u25B8");
    btn.addEventListener("click", function () {
      var art = btn.closest ? btn.closest("article") : null;
      if (!art) return;
      var nowOpen = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
      btn.textContent = "See everything included " + (nowOpen ? "\u25BE" : "\u25B8");
      art.classList.toggle("ov14-collapsed", !nowOpen);
      art.setAttribute("data-ov14-expanded", nowOpen ? "true" : "false");
    });
    wrap.appendChild(btn);
    return wrap;
  }

  function applyCard(article) {
    var key = tierKey(article);
    if (!key) return;
    var rows = markRows(article);
    if (!rows.length) return;
    var expanded = article.getAttribute("data-ov14-expanded") === "true";
    if (!article.querySelector(".ov14-summary")) {
      rows[0].parentNode.insertBefore(buildBlock(key, expanded), rows[0]);
    }
    article.classList.toggle("ov14-collapsed", !expanded);
    var btn = article.querySelector(".ov14-expander");
    if (btn) {
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      btn.textContent = "See everything included " + (expanded ? "\u25BE" : "\u25B8");
    }
  }

  /* Change B, in either layout: remove the bare "one payment" text node
     inside the Gold Mastery price block ($1,999). */
  function removeOnePayment() {
    if (!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node;
    var targets = [];
    while ((node = walker.nextNode())) {
      if ((node.nodeValue || "").trim() === "one payment") targets.push(node);
    }
    for (var i = 0; i < targets.length; i++) {
      var n = targets[i];
      var el = n.parentElement;
      var ok = false;
      var guard = 0;
      while (el && guard < 8) {
        var t = el.textContent || "";
        if (t.indexOf("One Year Gold Mastery") !== -1 && t.indexOf("$1,999") !== -1) {
          ok = true;
          break;
        }
        el = el.parentElement;
        guard += 1;
      }
      if (ok && n.parentNode) n.parentNode.removeChild(n);
    }
  }

  /* The package buttons read "Reserve Your Spot" but still carry
     aria-labels like "Add ... to your saved cart". Make the label match. */
  function fixAriaLabels() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if ((b.textContent || "").trim() === "Reserve Your Spot" &&
          b.getAttribute("aria-label") !== "Reserve Your Spot") {
        b.setAttribute("aria-label", "Reserve Your Spot");
      }
    }
  }

  function run() {
    ensureStyle();
    fixAriaLabels();
    removeOnePayment();
    var pkg = findPackages();
    if (!pkg) return;
    var articles = pkg.querySelectorAll("article");
    for (var i = 0; i < articles.length; i++) applyCard(articles[i]);
  }

  function boot() {
    run();
    var tries = 0;
    var id = setInterval(function () {
      run();
      tries += 1;
      if (tries >= 30) clearInterval(id);
    }, 500);
    var pending = null;
    function schedule() {
      if (pending) return;
      pending = setTimeout(function () {
        pending = null;
        run();
      }, 50);
    }
    if (window.MutationObserver && document.body) {
      new MutationObserver(function () {
        schedule();
      }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", run);
    }
  }

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
