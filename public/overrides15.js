/* overrides15.js — URGENT REPAIR, Dec 15, 2026.
 *
 * Problem: overrides13.js (phone restack) + overrides14.js (summary layer)
 * hid the Packages feature rows on phones while leaving their striped row
 * boxes in place, and the summary lines / "See everything included"
 * never rendered on the cards — so every tier showed long runs of empty
 * rows. overrides13's `display:block !important` on table cells could also
 * undo the Guide-column hiding, turning the $37 Guide into a fifth card.
 *
 * Fix (content first, keep it simple and robust):
 *  - index.html no longer loads overrides13.js or overrides14.js at all.
 *  - This file only UNDOES any leftover ov13/ov14 work (in case a cached
 *    copy ever runs) and then leaves the bundle's own full feature lists
 *    visible. It adds nothing that hides a row and no summary layer.
 *  - It keeps the $37 Guide out of the Packages area at EVERY width:
 *    its table column and any Guide card/article inside the Packages
 *    section stay hidden with !important. It is scoped to the section
 *    whose heading is "Packages" only, so the standalone /guide page and
 *    its add-to-cart flow are untouched, and the Guide stays in the DOM
 *    (hidden) so existing purchase/cart wiring keeps working.
 *  - It changes no headline, price, name, button label or other content.
 */
(function () {
  "use strict";
  if (window.__ov15Done) return;
  window.__ov15Done = true;

  var GUIDE = "The Complete SAT Math PDF Guide";

  function isGuideText(el) {
    return el && (el.textContent || "").indexOf(GUIDE) !== -1;
  }
  function hideImportant(el) {
    if (el && el.style) el.style.setProperty("display", "none", "important");
  }
  function show(el) {
    if (!el || !el.style) return;
    el.style.removeProperty("display");
    el.style.removeProperty("visibility");
    el.style.removeProperty("opacity");
    el.style.removeProperty("height");
  }
  function packagesSection() {
    var hs = document.querySelectorAll("h2");
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || "").trim() === "Packages") {
        return hs[i].closest("section") || hs[i].parentElement;
      }
    }
    return null;
  }

  function run() {
    // 1. Remove any style block injected by ov13/ov14 (they have no id;
    //    match on their class prefixes). Their hiding rules must not apply.
    document.querySelectorAll("style").forEach(function (s) {
      var t = s.textContent || "";
      if (t.indexOf("ov13-") !== -1 || t.indexOf("ov14-") !== -1) s.remove();
    });
    // 2. Remove any summary / expander nodes ov14 inserted, and the
    //    collapsed/restack classes ov13/ov14 added.
    document.querySelectorAll(".ov14-summary, .ov14-more").forEach(function (n) {
      n.remove();
    });
    document
      .querySelectorAll(".ov14-collapsed, .ov13-table, .ov13-cards")
      .forEach(function (el) {
        el.classList.remove("ov14-collapsed", "ov13-table", "ov13-cards");
      });
    document.querySelectorAll(".ov14-feature").forEach(function (el) {
      el.classList.remove("ov14-feature");
    });

    var pkg = packagesSection();
    if (!pkg) return;

    // 3. Guide out of the Packages area, at every width. Column cells:
    //    hide the header cell and every cell whose own text names the
    //    Guide; then hide any remaining cell in that same column index.
    var guideCol = -1;
    pkg.querySelectorAll("table th, table td").forEach(function (cell) {
      if (isGuideText(cell)) hideImportant(cell);
    });
    pkg.querySelectorAll("table tr").forEach(function (tr) {
      var cells = tr.querySelectorAll("th, td");
      cells.forEach(function (cell, idx) {
        if (isGuideText(cell)) guideCol = idx;
      });
      if (guideCol >= 0 && cells[guideCol]) hideImportant(cells[guideCol]);
    });
    //    Guide card/article among the tiers (kept in DOM, hidden).
    pkg.querySelectorAll("article, [role='article']").forEach(function (a) {
      var h = a.querySelector("h2, h3, h4");
      if (h && (h.textContent || "").trim().indexOf(GUIDE) === 0) hideImportant(a);
    });
    pkg
      .querySelectorAll("button[aria-label*='The Complete SAT Math PDF Guide']")
      .forEach(function (b) {
        var card = b.closest("article") || b.closest("div");
        if (card && pkg.contains(card)) hideImportant(card);
      });

    // 4. Every other Packages feature row visible again, in both layouts:
    //    table rows/cells and card rows, including the "Included in ..." /
    //    "Not included" states and the two Gold rows overrides.js adds
    //    ("Full Academy access", "Four quarterly 30-minute check-ins").
    //    Anything naming the Guide is skipped here — it stays hidden.
    pkg.querySelectorAll("tr, th, td, li, div, p, span, button").forEach(function (el) {
      if (isGuideText(el)) return;
      var t = el.textContent || "";
      if (
        t.indexOf("Included in") !== -1 ||
        t.indexOf("Not included") !== -1 ||
        t.indexOf("Full Academy access") !== -1 ||
        t.indexOf("Four quarterly") !== -1
      ) {
        // Only un-hide the row element itself and its ancestors up to the
        // table/card; do not force-show a Guide element (handled above).
        var node = el;
        while (node && node !== pkg) {
          if (node.style && node.style.display === "none" && !isGuideText(node)) show(node);
          node = node.parentElement;
        }
        show(el);
      }
    });
    // Also clear any inline display:none the restack left on non-Guide
    // table cells/rows in this section.
    pkg.querySelectorAll("table tr, table th, table td").forEach(function (cell) {
      if (!isGuideText(cell)) show(cell);
    });
  }

  function start() {
    run();
    // Re-run while the bundle renders / re-renders, and on resize
    // (phone <-> desktop switch), so a late render cannot re-hide rows.
    setInterval(run, 1000);
    window.addEventListener("resize", run);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
