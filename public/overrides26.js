// overrides26.js — Dec 17, 2026 (site-owner rulings, Dec 17, 2026)
//
// NEW dated override layer. Never edit or delete earlier override layers;
// revert = remove this file (public/overrides26.js) and its <script> tag in
// public/index.html. Earlier layers load before this one and are left alone.
//
// FUNNEL AMENDMENT (Dec 17, 2026 — supersedes the on-page trial offer):
// Nobody gets the Academy free from the website. The page sells the free
// SAT Math Assessment plus the Academy at its prices. The 3-day free trial
// is NO LONGER offered cold on the page: it is offered by EMAIL, two days
// after someone takes the assessment and doesn't sign up, together with a
// step-by-step starting blueprint from their assessment results. So this
// layer no longer puts any trial offer on the public page: the card headline
// is price-led (item 1), the footnote carries only the cancel explanation
// (item 3, no trial sentence), the waitlist heading is the plain
// "Reserve your spot" wording (item 6), and walk-in "Try free" buttons
// become "Join the Academy" (item 11). The trial MECHANICS stay built in
// checkout (Phase 3) because the day-2 email link leads into them — the
// trial just isn't advertised on the public page.
//
// What this layer does:
//  1. Academy price-card headline (price-led, per the funnel amendment):
//       "Starting at $49 monthly \u00b7 Cancel anytime*"
//     The "Starting at" label in front of the old big "$49" figure is
//     hidden; the headline itself now carries the starting-at-$49 framing.
//  2. Directly underneath the headline, one smaller secondary line, in the
//     owner's exact words (stopping at six months — the 1-year plan is NOT
//     in this line):
//       "$49 monthly \u00b7 $99 every three months \u00b7 $149 every six months"
//     with the already-live "(about $25/month)" helper as smaller text after
//     the six-month plan. The full plans list further down the page is left
//     exactly as overrides25 left it, including the 1-year $199 item — and
//     if that list is ever found missing its 6-month / 1-year items (an
//     earlier layer's $199/$299 sweep can remove them before overrides25
//     rewrites them), this layer restores them in overrides25's wording
//     (see 10 below).
//     The superseded card lines ("$49/mo subscription ...", "Also available:
//     $149 ... $199 ..." and the mid-card cancel sentence) are hidden, not
//     rewritten: overrides25 still owns their text and re-applies it, so this
//     layer hides those nodes instead of fighting over their wording.
//  3. Bottom asterisk footnote: the "* Plans renew until cancelled."
//     footnote at the VERY bottom of the pricing area — after ALL the
//     checkmark rows of the value stack — carries the plain-language
//     cancel-anytime explanation (small print, leading "*"). It does NOT
//     advertise the trial: the trial is email-only under the funnel
//     amendment. If the footnote element is present it is rewritten in
//     place; if it is absent (it does not survive every render), this layer
//     creates it at the end of the Academy card. The top of the card carries
//     just the short "Cancel anytime*" label pointing down to it.
//  4. Phone check order (iPhone check, Dec 17): the bundle feature-list rows
//     rendered with the chevron on the left and the green check / X marker on
//     the right, because the rows are the base React-rendered list and the
//     earlier layers' check-left work never reordered their actual rendered
//     structure. This layer reorders each row's real DOM: marker FIRST
//     (left), feature text, gold chevron LAST (right), with inline flex
//     styles (including !important) so no stylesheet media query can flip
//     them back at phone width. The marker is the row's "Included in" /
//     "Not included in" element (its icon is an SVG, not a text glyph). The
//     chevron may be a text glyph, an SVG inside the row's button, the
//     button's sibling in the row, or a ::before/::after on the button — all
//     four are handled: glyphs and SVGs are moved to the end of their
//     element, siblings are moved to the end of the row, and a CSS rule
//     pushes any ::before/::after chevron to the right edge. The marker is
//     found independently of the chevron, so a row is fixed even when only
//     one of the two can be identified.
//  5. The "Free two-page concept summary" row is removed entirely from the
//     Academy bundle feature list at every width (the summary is delivered
//     through the assessment instead). Only that list row goes: the FAQ
//     question about the summary, the assessment copy and the separate Free
//     Two-Page Concept Summary card are untouched.
//  6. Waitlist form heading: under the funnel amendment the heading is the
//     plain "Reserve your spot in SAT Math Academy" (no free-trial promise
//     on the page). If it is ever found reading "Try the SAT Math Academy
//     for free", this layer puts the plain wording back. Form fields and
//     waitlist behaviour are unchanged; links/buttons with that wording are
//     left alone.
//  7. A closing call-to-action line is added at the bottom of the page,
//     linking to the assessment:
//       "Take the free SAT Math Assessment and claim your free two-page summary."
//     ("two-page summary" — never "guide".) The assessment itself stays at
//     the top of the page where it is, and its CTA stays prominent.
//  8. Nothing else changes: hero headline, plan prices, waitlist/assessment
//     forms, X-row hiding and left checks from overrides24/25 are untouched.
//     Checkout stays closed; plan items stay informational / non-selectable
//     as overrides25 left them.
//  9. (Phase 2 / 3 / 4 are separate layers — overrides27 and later — and
//     are not part of this file.)
// 10. Plans-list restore: the waitlist plans list must show all four plans
//     ($49 / $99 / $149 / $199). If its 6-month or 1-year item is missing,
//     this layer appends it in overrides25's wording. The $199 figures in
//     a restored item are protected exactly as overrides25 protects them:
//     the "$" lives in a CSS ::before rule, so the item's text never
//     contains "$199" and the earlier $199 sweep cannot remove it again.
//     The list is found by its aria-label (it is a div with role="list",
//     not a <ul>), and restored items copy the existing items' tag and role.
// 11. Walk-in trial buttons: any link/button reading exactly "Try free"
//     that does not lead to the assessment is relabelled "Join the Academy"
//     (the Academy is sold at its prices; the free trial is email-only).
//     The assessment's own CTAs ("Take the free SAT Math Assessment" etc.)
//     are untouched.
//
// Technique, following overrides25: re-apply on a 1s interval (120 runs) and
// via a debounced MutationObserver, because the page re-renders and earlier
// layers re-apply after this one. Prices in the new line are split across
// separate text nodes ("$" + "49" etc.) so earlier text-node rewriters that
// match a whole "$49" / "$99" / "$149" string do not pick them up; the
// rendered text still reads exactly as the owner worded it.
(function () {
  "use strict";

  var HEADLINE = "Starting at $49 monthly \u00b7 Cancel anytime*";
  var FOOTNOTE =
    "* Plans renew until cancelled. Cancel anytime inside your own account " +
    "\u2014 no phone call or email needed. Access continues to the end of the " +
    "paid period, with no further charges after cancelling.";
  var EXPECTED_LINE_TEXT =
    "$49 monthly \u00b7 $99 every three months \u00b7 $149 every six months (about $25/month)";
  var WAITLIST_TRIAL = "Try the SAT Math Academy for free";
  var WAITLIST_SPOT = "Reserve your spot in SAT Math Academy";
  var BOTTOM_CTA =
    "Take the free SAT Math Assessment and claim your free two-page summary.";
  var SUMMARY_ROW = "Free two-page concept summary";
  var CHECK_GLYPHS = ["\u2713", "\u2717", "\u00d7", "\u2714"];
  var CHEV_GLYPHS = ["\u2304", "\u25be", "\u2303", "\u203a", "\u00bb"];

  function txt(el) {
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  function hideEl(el) {
    el.style.display = "none";
    el.setAttribute("data-os26-hidden", "1");
  }

  function setImp(el, prop, value) {
    el.style.setProperty(prop, value, "important");
  }

  function ensureStyle() {
    if (document.querySelector('[data-os26-style="1"]')) return;
    var st = document.createElement("style");
    st.setAttribute("data-os26-style", "1");
    st.textContent =
      '[data-os26-dollar="1"]::before { content: "$"; }' +
      " article button[aria-expanded]::before, article button[aria-expanded]::after { order: 99 !important; margin-left: auto !important; left: auto !important; right: 14px !important; }";
    if (document.head) document.head.appendChild(st);
  }

  function findCard() {
    var heads = document.querySelectorAll("h1, h2, h3");
    for (var i = 0; i < heads.length; i++) {
      if (txt(heads[i]).indexOf("SAT Math Academy") !== -1) {
        var a =
          heads[i].closest("article") ||
          heads[i].closest("section") ||
          heads[i].parentElement;
        if (a) return a;
      }
    }
    var arts = document.querySelectorAll("article, section");
    for (var j = 0; j < arts.length; j++) {
      if (
        arts[j].textContent.indexOf("SAT Math Academy") !== -1 &&
        arts[j].textContent.indexOf("$49") !== -1
      ) {
        return arts[j];
      }
    }
    return null;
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
    price("149", " every six months");
    var helper = document.createElement("span");
    helper.textContent = " (about $25/month)";
    helper.style.fontSize = "0.85em";
    line.appendChild(helper);
  }

  function applyCard(card) {
    var els = card.querySelectorAll("p, div, span");
    var headlineEl = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var t = txt(el);
      if (el.children.length === 0 && t === "Starting at") hideEl(el);
      if (el.children.length === 0 && t === "$49") {
        el.textContent = HEADLINE;
        el.setAttribute("data-os26-headline", "1");
        el.style.fontSize = "1.3rem";
        el.style.lineHeight = "1.3";
        el.style.fontWeight = "700";
        headlineEl = el;
      }
      if (t === HEADLINE) headlineEl = el;
    }
    if (!headlineEl) return;

    var line = card.querySelector('[data-os26-price-line="1"]');
    if (!line) {
      line = document.createElement("div");
      line.setAttribute("data-os26-price-line", "1");
      line.style.fontSize = "0.95rem";
      line.style.lineHeight = "1.5";
      line.style.marginTop = "6px";
      buildPriceLine(line);
      headlineEl.parentNode.insertBefore(line, headlineEl.nextSibling);
    } else if (txt(line) !== EXPECTED_LINE_TEXT) {
      buildPriceLine(line);
    }

    for (var j = 0; j < els.length; j++) {
      var e2 = els[j];
      if (
        e2.getAttribute("data-os26-headline") === "1" ||
        e2.getAttribute("data-os26-price-line") === "1"
      ) {
        continue;
      }
      if (e2.getAttribute("data-os25-plans-line") === "1") {
        hideEl(e2);
        continue;
      }
      if (e2.tagName !== "P") continue;
      var t2 = txt(e2);
      if (t2.indexOf("$49/mo") !== -1) hideEl(e2);
      else if (t2.indexOf("Also available:") === 0) hideEl(e2);
      else if (t2.indexOf("Cancel anytime before the next cycle") === 0)
        hideEl(e2);
    }
  }

  function applyFootnote() {
    var found = false;
    var nodes = document.querySelectorAll("p, div, small");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.children.length !== 0 && el.tagName !== "P") continue;
      if (txt(el).indexOf("* Plans renew") === 0) {
        found = true;
        if (txt(el) !== FOOTNOTE) el.textContent = FOOTNOTE;
        el.setAttribute("data-os26-footnote", "1");
        el.style.fontSize = "0.8rem";
        el.style.lineHeight = "1.5";
      }
    }
    if (!found) {
      var card = findCard();
      if (card && !card.querySelector('[data-os26-footnote="1"]')) {
        var p = document.createElement("p");
        p.setAttribute("data-os26-footnote", "1");
        p.textContent = FOOTNOTE;
        p.style.fontSize = "0.8rem";
        p.style.lineHeight = "1.5";
        card.appendChild(p);
      }
    }
  }

  function applyWaitlistHeading() {
    var heads = document.querySelectorAll("h1, h2, h3");
    for (var i = 0; i < heads.length; i++) {
      if (txt(heads[i]) === WAITLIST_TRIAL) {
        heads[i].textContent = WAITLIST_SPOT;
        heads[i].setAttribute("data-os26-waitlist-heading", "1");
      }
    }
  }

  function applyTryFreeButtons() {
    var els = document.querySelectorAll("a, button");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (txt(el) !== "Try free") continue;
      var href = el.getAttribute("href") || "";
      if (href.indexOf("assessment") !== -1) continue;
      el.textContent = "Join the Academy";
      el.setAttribute("data-os26-join", "1");
    }
  }

  function applyBottomCta() {
    if (document.querySelector('[data-os26-bottom-cta="1"]')) return;
    var wrap = document.createElement("div");
    wrap.setAttribute("data-os26-bottom-cta", "1");
    wrap.style.textAlign = "center";
    wrap.style.padding = "28px 20px";
    var a = document.createElement("a");
    a.href = "#assessment";
    a.textContent = BOTTOM_CTA;
    a.style.fontSize = "1.05rem";
    a.style.fontWeight = "600";
    a.style.color = "#F59E0B";
    a.style.textDecoration = "underline";
    wrap.appendChild(a);
    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(wrap, footer);
    } else if (document.body) {
      document.body.appendChild(wrap);
    }
  }

  function applyFreeSummaryRow() {
    var card = findCard();
    if (!card) return;
    var btns = card.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      if (txt(btns[i]) !== SUMMARY_ROW) continue;
      var row = btns[i];
      var parent = row.parentElement;
      while (
        parent &&
        parent !== card &&
        parent.tagName !== "ARTICLE" &&
        parent.tagName !== "SECTION" &&
        parent.tagName !== "BODY" &&
        txt(parent).length < 260
      ) {
        row = parent;
        parent = parent.parentElement;
      }
      row.remove();
    }
  }

  function glyphKind(el) {
    var t = (el.textContent || "").trim();
    if (CHECK_GLYPHS.indexOf(t) !== -1) return "check";
    if (CHEV_GLYPHS.indexOf(t) !== -1) return "chev";
    return null;
  }

  function wrapTextGlyph(node, kind) {
    var span = document.createElement("span");
    span.setAttribute("data-os26-" + kind, "1");
    span.textContent = node.nodeValue;
    node.parentNode.replaceChild(span, node);
    return span;
  }

  function applyCheckOrder() {
    var btns = document.querySelectorAll("button[aria-expanded]");
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var parent = btn.parentElement;
      var isRowWrapper = !!parent && txt(parent).length < 400;
      var row = isRowWrapper ? parent : btn;
      var checkEl = null;
      var chevEl = null;
      var inBtn = btn.querySelectorAll("*");
      for (var a = 0; a < inBtn.length; a++) {
        var k = glyphKind(inBtn[a]);
        if (k === "check" && !checkEl) checkEl = inBtn[a];
        else if (k === "chev" && !chevEl) chevEl = inBtn[a];
      }
      if (!chevEl || !checkEl) {
        var nodes = Array.prototype.slice.call(btn.childNodes);
        for (var b = 0; b < nodes.length; b++) {
          var nd = nodes[b];
          if (nd.nodeType !== 3) continue;
          var v = (nd.nodeValue || "").trim();
          if (CHECK_GLYPHS.indexOf(v) !== -1 && !checkEl)
            checkEl = wrapTextGlyph(nd, "check");
          else if (CHEV_GLYPHS.indexOf(v) !== -1 && !chevEl)
            chevEl = wrapTextGlyph(nd, "chev");
        }
      }
      if (!chevEl) {
        var btnSvgs = btn.querySelectorAll("svg");
        if (btnSvgs.length === 1) chevEl = btnSvgs[0];
      }
      var markerEl = null;
      if (isRowWrapper) {
        for (var c = 0; c < row.children.length; c++) {
          var ch = row.children[c];
          if (ch === btn) continue;
          var t = ch.textContent || "";
          if (t.indexOf("Included in") !== -1 || t.indexOf("Not included in") !== -1) {
            markerEl = ch;
            break;
          }
        }
      }
      if (markerEl && !checkEl) checkEl = markerEl;
      if (!chevEl && isRowWrapper) {
        for (var g = 0; g < row.children.length; g++) {
          var ch3 = row.children[g];
          if (ch3 === btn || ch3 === checkEl) continue;
          if (glyphKind(ch3) === "chev") { chevEl = ch3; break; }
        }
        if (!chevEl) {
          var rowNodes = Array.prototype.slice.call(row.childNodes);
          for (var h = 0; h < rowNodes.length; h++) {
            var rn = rowNodes[h];
            if (rn.nodeType !== 3) continue;
            var rv = (rn.nodeValue || "").trim();
            if (CHEV_GLYPHS.indexOf(rv) !== -1) { chevEl = wrapTextGlyph(rn, "chev"); break; }
          }
        }
      }
      if (chevEl) {
        if (btn.contains(chevEl)) {
          btn.appendChild(chevEl);
        } else if (isRowWrapper) {
          row.appendChild(chevEl);
        }
        setImp(chevEl, "order", "99");
        setImp(chevEl, "flex-shrink", "0");
        chevEl.style.marginLeft = "auto";
      }
      if (checkEl) {
        if (btn.contains(checkEl)) {
          btn.insertBefore(checkEl, btn.firstChild);
        } else if (isRowWrapper) {
          row.insertBefore(checkEl, row.firstChild);
          setImp(checkEl, "order", "0");
          setImp(btn, "order", "1");
        }
        setImp(checkEl, "flex-shrink", "0");
        checkEl.style.marginRight = "10px";
        checkEl.setAttribute("data-os26-check-order", "1");
      }
      if (isRowWrapper && markerEl) {
        var frontEls = [];
        for (var e = 0; e < row.children.length; e++) {
          var ch2 = row.children[e];
          if (ch2 === btn || ch2 === checkEl) continue;
          var t2 = ch2.textContent || "";
          if (
            ch2.tagName === "svg" ||
            t2.indexOf("Included in") !== -1 ||
            t2.indexOf("Not included in") !== -1 ||
            glyphKind(ch2) === "check"
          ) {
            frontEls.push(ch2);
          }
        }
        for (var f = 0; f < frontEls.length; f++) {
          row.insertBefore(frontEls[f], btn);
          setImp(frontEls[f], "order", "0");
          setImp(frontEls[f], "flex-shrink", "0");
        }
      }
      if (checkEl || chevEl) {
        if (isRowWrapper) {
          setImp(row, "display", "flex");
          setImp(row, "flex-direction", "row");
          setImp(row, "align-items", "flex-start");
        }
        setImp(btn, "display", "flex");
        setImp(btn, "flex-direction", "row");
        setImp(btn, "align-items", "flex-start");
        btn.style.flex = "1 1 auto";
        btn.style.minWidth = "0";
        var kids = btn.querySelectorAll("*");
        for (var d = 0; d < kids.length; d++) {
          var kid = kids[d];
          if (kid !== checkEl && kid !== chevEl && !kid.contains(checkEl) && !kid.contains(chevEl) && kid.textContent.trim()) {
            kid.style.flex = "1 1 auto";
            kid.style.minWidth = "0";
          }
        }
        btn.setAttribute("data-os26-row-fixed", "1");
      }
    }
  }

  function protect199In(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    for (var i = 0; i < textNodes.length; i++) {
      var node = textNodes[i];
      var v = node.nodeValue || "";
      if (v.indexOf("$199") === -1) continue;
      var frag = document.createDocumentFragment();
      var parts = v.split("$199");
      for (var j = 0; j < parts.length; j++) {
        if (j > 0) {
          var dollar = document.createElement("span");
          dollar.setAttribute("data-os26-dollar", "1");
          frag.appendChild(dollar);
          frag.appendChild(document.createTextNode("199"));
        }
        if (parts[j]) frag.appendChild(document.createTextNode(parts[j]));
      }
      node.parentNode.replaceChild(frag, node);
    }
  }

  function findPlansList() {
    var byLabel = document.querySelector('[aria-label="SAT Math Academy plans"]');
    if (byLabel) return byLabel;
    var lists = document.querySelectorAll('ul, ol, [role="list"]');
    for (var i = 0; i < lists.length; i++) {
      var label = lists[i].getAttribute("aria-label") || "";
      if (label.indexOf("plans") !== -1) return lists[i];
      var t = txt(lists[i]);
      if (t.indexOf("1 month") !== -1 && t.indexOf("$49/month subscription") !== -1) return lists[i];
    }
    return null;
  }

  function applyPlansListRestore() {
    var list = findPlansList();
    if (!list) return;
    var listText = txt(list);
    var template = list.querySelector('li, [role="listitem"]');
    function restore(key, text) {
      if (listText.indexOf(key) !== -1) return;
      var item = document.createElement(template ? template.tagName : "LI");
      if (template && template.className) item.className = template.className;
      if (template && template.getAttribute("role")) item.setAttribute("role", template.getAttribute("role"));
      item.setAttribute("data-os26-restored", "1");
      item.textContent = text;
      protect199In(item);
      list.appendChild(item);
      listText = txt(list);
    }
    restore(
      "6 months",
      "6 months $149 $149 every 6 months \u2014 a $149 six-month subscription, renewing every 6 months until cancelled (about $25/month). Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle."
    );
    restore(
      "1 year",
      "1 year $199 $199 every year \u2014 a $199 one-year subscription, renewing every year until cancelled (about $17/month). Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle."
    );
  }

  function apply() {
    try {
      ensureStyle();
      var card = findCard();
      if (card) applyCard(card);
      applyFootnote();
      applyWaitlistHeading();
      applyTryFreeButtons();
      applyBottomCta();
      applyFreeSummaryRow();
      applyCheckOrder();
      applyPlansListRestore();
    } catch (err) {
      /* overrides must never break the page */
    }
  }

  function start() {
    apply();
    var n = 0;
    var timer = setInterval(function () {
      apply();
      n++;
      if (n >= 120) clearInterval(timer);
    }, 1000);
    var pending = null;
    var observer = new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () {
        pending = null;
        apply();
      }, 250);
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener("click", function () {
      setTimeout(apply, 250);
    });
    window.addEventListener("resize", function () {
      setTimeout(apply, 250);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
