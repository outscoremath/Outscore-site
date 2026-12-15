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
 *
 * Ruled text fixes, Dec 15, 2026 (owner):
 *  - Remove "one payment" from the One Year Gold Mastery comparison-table
 *    header ("$1,999 one payment or as low as $334/mo for 6 months with
 *    Affirm" -> "$1,999 or as low as $334/mo for 6 months with Affirm").
 *    An earlier override removed it only in the card layout.
 *  - Remove the $199/$299 one-time prepay mentions from the SAT Math
 *    Academy explained card body (and any waitlist/upgrade text that
 *    repeats them). The Academy is two subscriptions only: $49/month
 *    and $99 every 3 months. Those two wordings are left untouched.
 *  - Apart from the two ruled text fixes above, it changes no headline,
 *    price, name, button label or other content.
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

  // Ruled text fixes: clean one text node at a time, so a sentence split
  // across nodes is still caught by the fallbacks below.
  function cleanText(t) {
    var out = t;
    if (out.indexOf("one payment") !== -1) {
      out = out.replace(/ ?one payment ?/g, " ");
      out = out.replace(/  +/g, " ");
      if (out.trim() === "") out = "";
    }
    if (out.indexOf("$199") !== -1 || out.indexOf("$299") !== -1) {
      // Academy card body: "Pick the length that fits the test date —
      // $49/month as a subscription that renews monthly until you cancel,
      // or prepay one-time (no subscription): 3 months $99, 6 months
      // $199, or 1 year $299." -> subscriptions only.
      out = out.replace(
        /, or prepay one-time \(no subscription\): 3 months \$99, 6 months \$199, or 1 year \$299\./,
        ", or $99 every 3 months."
      );
      // Waitlist/upgrade wording: "You can go month to month at
      // $49/month or $99 every 3 months, or you can prepay: $199 for
      // 4 months or $299 for 6 months." -> subscriptions only.
      out = out.replace(
        /, or you can prepay: \$199 for 4 months or \$299 for 6 months\./,
        "."
      );
      // Generic fallback: drop a whole prepay clause that still names
      // a ruled-off amount, then any stray amount token itself.
      var guard = 0;
      while ((out.indexOf("$199") !== -1 || out.indexOf("$299") !== -1) && guard < 5) {
        guard++;
        var m = out.match(/,?\s*or prepay[^.]*\./);
        if (m) {
          out = out.replace(m[0], ".");
          continue;
        }
        var m2 = out.match(/[^.]*prepay[^.]*\./);
        if (m2) {
          out = out.replace(m2[0], "");
          continue;
        }
        out = out
          .replace(/,?\s*6 months \$199/g, "")
          .replace(/,?\s*or 1 year \$299/g, "")
          .replace(/,?\s*\$199 for 4 months/g, "")
          .replace(/,?\s*or \$299 for 6 months/g, "")
          .replace(/\$199/g, "")
          .replace(/\$299/g, "");
      }
      out = out.replace(/  +/g, " ").replace(/ \./g, ".").replace(/ ,/g, ",");
    }
    return out;
  }
  function cleanPageText() {
    if (!document.body) return;
    // Walk every text node in the document, so the fixes also catch
    // text outside the Packages section (waitlist/upgrade text) and
    // text that renders later, e.g. a collapsed panel that opens.
    var walker = document.createTreeWalker(document.body, 4);
    var node;
    var nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(function (n) {
      var v = n.nodeValue || "";
      if (v.indexOf("one payment") === -1 && v.indexOf("$199") === -1 && v.indexOf("$299") === -1) return;
      var cleaned = cleanText(v);
      if (cleaned !== v) n.nodeValue = cleaned;
    });
  }

  function run() {
    // 0. Ruled text fixes above (document-wide, re-run every second so
    //    a late render cannot bring the ruled-off wording back).
    cleanPageText();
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
