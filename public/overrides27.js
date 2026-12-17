// overrides27.js — Dec 17, 2026 (owner rulings, Dec 17, 2026: urgent pass + Phase 2 selling layer)
//
// NEW dated override layer. Never edit or delete earlier override layers;
// revert = remove this file (public/overrides27.js) and its <script> tag in
// public/index.html. Earlier layers load before this one and are left alone.
//
// URGENT PASS (owner, live on the page, Dec 17, 2026):
//  1. Packages redesign state restored: the old comparison-table body rows
//     (the tier-comparison / "Packages" rows) are hidden again — the price
//     card, the "What's included in the Academy" heading, the value stack
//     and the cancel footnote stay. Nothing is deleted; the rows are only
//     hidden, so removing this layer brings them back.
//  2. Card head restored to the pre-overrides26 look: "SAT Math Academy
//     (self-paced)" big on top; underneath it "Starting at $49" with "$49"
//     big and "Starting at" small. "monthly" and "Cancel anytime*" are out
//     of the headline entirely — "Cancel anytime" appears only in the
//     bottom asterisk footnote, where overrides26 already put it.
//  3. Two bonus lines, stacked, one instance each, in the pricing card
//     area under the price line (Guide line + Desmos line, owner's words).
//  4. Workshops are NOT part of the Academy-only launch: every workshop
//     mention is hidden from the homepage (table rows, FAQ question).
//  5. Owner's delete list (all inside the resurfaced Packages/comparison
//     material): "Weekly assessment after each live session"; the "$700
//     promise" / stay-until-700 wording; "Live workshops year-round";
//     "Every workshop in your 12 months"; "Every workshop recording";
//     "Second sibling saves 50%". The table restore takes them all; a
//     text sweep below covers any that render anywhere else.
//
// PHASE 2 (site-optimization draft, Dec 17, 2026 — section E dead, section F
// already placed by overrides26, weekly test day settled SUNDAY):
//  A. Hero support line under the hero intro paragraph.
//  B. Value-stack items 4, 8, 9 rewritten per draft; item 6 keeps its Sunday
//     wording with the draft's added value clause; items 1, 2, 3, 5, 7
//     unchanged.
//  C. Dedicated Desmos block directly under the value stack (exact copy).
//  D. "Why us vs free" block after the Desmos block, before the free
//     assessment section (exact copy).
// Claims law from the draft applies throughout: no score guarantees or
// numeric outcome promises; "concepts" never "rules"; "Academy" never
// "school"; scores /800 only.
(function () {
  "use strict";
  if (window.__os27Done) return;
  window.__os27Done = true;

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
  function hideEl(el) {
    if (!el || el.dataset.os27Hidden) return;
    el.dataset.os27Hidden = "1";
    el.style.setProperty("display", "none", "important");
  }
  function inOwn(el) {
    return !!(el && el.closest && el.closest("#os27-headline,#os27-priceline,#os27-bonus"));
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
      if (inOwn(el)) continue;
      var t = el.textContent || "";
      if (t.indexOf(needle) !== -1 && t.length < bestLen) { best = el; bestLen = t.length; }
    }
    return best;
  }

  // ---- shared CSS: comparison table body cells stay hidden even if the
  // SPA re-renders them between apply() runs; new blocks get base styling.
  function injectStyle() {
    if (document.getElementById("os27-style")) return;
    var st = document.createElement("style");
    st.id = "os27-style";
    st.textContent =
      "table[aria-label='What's included in the Academy'] [role='rowheader']{display:none !important;}" +
      "[data-os27='rowhidden']{display:none !important;}" +
      "#os27-headline{margin:6px 0 2px 0;}" +
      "#os27-priceline{font-size:0.95rem;line-height:1.5;margin-top:4px;}" +
      "#os27-bonus{margin-top:10px;} #os27-bonus p{margin:3px 0;font-size:0.95rem;line-height:1.5;}" +
      "#os27-hero-line{font-weight:600;}" +
      ".os27-block{margin:36px auto;max-width:900px;padding:0 20px;}" +
      ".os27-block h2{font-size:1.6rem;line-height:1.25;margin-bottom:12px;}" +
      ".os27-block ul{list-style:none;padding:0;margin:0;}" +
      ".os27-block li{margin:12px 0;line-height:1.55;}" +
      ".os27-block .os27-tick{color:#15803d;font-weight:700;margin-right:8px;}" +
      ".os27-block .os27-closing{margin-top:14px;}";
    document.head.appendChild(st);
  }

  // ---- 1. Packages redesign state: hide the comparison-table body rows.
  function hideComparisonRows() {
    var tables = document.querySelectorAll('[role="table"], table');
    for (var ti = 0; ti < tables.length; ti++) {
      var t = tables[ti];
      if (norm(t.getAttribute("aria-label") || "").indexOf("What's included") === -1) continue;
      var rows = t.querySelectorAll('[role="rowheader"], [role="row"], tr, th, article');
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (r.getAttribute && r.getAttribute("role") === "columnheader") continue;
        if (r.querySelector && r.querySelector('[role="columnheader"]')) continue;
        if (r.querySelector && r.querySelector("h3")) continue;
        hideEl(r);
        r.dataset.os27 = "rowhidden";
        var par = r.parentElement;
        if (par && par !== t && norm(par.textContent) === norm(r.textContent)) hideEl(par);
      }
    }
  }

  // ---- 2 + 5. Workshop mentions and the owner's delete list, anywhere.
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
  function hideDeleteList() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var bt = b.textContent || "";
      var hit = false;
      for (var p = 0; p < DELETE_PATTERNS.length; p++) { if (DELETE_PATTERNS[p].test(bt)) { hit = true; break; } }
      if (!hit) continue;
      var par = b.parentElement;
      if (par && par.querySelectorAll("button").length === 1 && norm(par.textContent).length < 600) hideEl(par);
      else hideEl(b);
    }
    walkText(document.body, function (n) {
      var v = n.nodeValue || "";
      var hit2 = false;
      for (var q = 0; q < DELETE_PATTERNS.length; q++) { if (DELETE_PATTERNS[q].test(v)) { hit2 = true; break; } }
      if (!hit2) return;
      var el = n.parentElement;
      if (!el || inOwn(el)) return;
      if (/^(P|LI|H1|H2|H3|H4|SPAN)$/.test(el.tagName) && norm(el.textContent).length < 500) hideEl(el);
    });
  }

  // ---- 3. Pricing card head: title big, "Starting at $49" with $49 big.
  function findCard() {
    var hs = document.querySelectorAll('[role="columnheader"]');
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || "").indexOf("SAT Math Academy") !== -1) return hs[i];
    }
    return null;
  }
  function fixCardHead() {
    var card = findCard();
    if (!card) return null;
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
    var priceEl = deepestContaining(card, "$99 every three months");
    var cands = [];
    var all = card.querySelectorAll("*");
    for (var j = 0; j < all.length; j++) {
      var el = all[j];
      if (inOwn(el) || el === priceEl || (priceEl && priceEl.contains(el))) continue;
      if (el.querySelector && (el.querySelector("h1,h2,h3") || el.querySelector("a,button"))) continue;
      var t = el.textContent || "";
      if ((/Starting at|Cancel anytime/.test(t)) && norm(t).length < 140) cands.push(el);
    }
    cands.sort(function (a, b) { return a.textContent.length - b.textContent.length; });
    cands.forEach(hideEl);
    var kids = Array.prototype.slice.call(card.childNodes).filter(function (n) { return n.nodeType === 3; });
    var i0 = -1, i1 = -1;
    kids.forEach(function (n, idx) {
      if ((n.nodeValue || "").indexOf("Starting at") !== -1) i0 = idx;
      if ((n.nodeValue || "").indexOf("Cancel anytime") !== -1) i1 = idx;
    });
    if (i0 !== -1 && i1 !== -1 && i1 >= i0) { for (var k = i0; k <= i1; k++) kids[k].remove(); }
    else if (i0 !== -1) { kids[i0].remove(); }
    else if (i1 !== -1) { kids[i1].remove(); }
    if (!document.getElementById("os27-headline")) {
      var hl = document.createElement("div");
      hl.id = "os27-headline";
      hl.setAttribute("data-os27", "headline");
      var s1 = document.createElement("span");
      s1.textContent = "Starting at ";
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
      if (title) title.after(hl);
      else card.insertBefore(hl, card.firstChild);
    }
    return card;
  }

  // ---- Price line under the headline (approved wording, kept small).
  function ensurePriceLine(card) {
    if (!card) return null;
    var el = deepestContaining(card, "$99 every three months");
    if (el && norm(el.textContent).indexOf("$49 monthly") !== -1) {
      el.id = el.id || "os27-priceline";
      return el;
    }
    if (document.getElementById("os27-priceline")) return document.getElementById("os27-priceline");
    var p = document.createElement("div");
    p.id = "os27-priceline";
    p.setAttribute("data-os27", "priceline");
    function money(n) { var s = document.createElement("span"); s.appendChild(document.createTextNode("$")); s.appendChild(document.createTextNode(String(n))); return s; }
    p.appendChild(money(49)); p.appendChild(document.createTextNode(" monthly \u00b7 "));
    p.appendChild(money(99)); p.appendChild(document.createTextNode(" every three months \u00b7 "));
    p.appendChild(money(149)); p.appendChild(document.createTextNode(" every six months (about $25/month)"));
    var hl = document.getElementById("os27-headline");
    if (hl) hl.after(p); else card.appendChild(p);
    return p;
  }

  // ---- 4. Two bonus lines, stacked, one instance each, in the card.
  function fixBonus(card, anchorEl) {
    if (!card) return;
    var lines = [
      "Bonus: the full comprehensive SAT Math Guide \u2014 downloadable \u2014 included free with any Academy plan.",
      "Bonus: the full Desmos video lecture series \u2014 also included free with any Academy plan."
    ];
    var box = document.getElementById("os27-bonus");
    if (!box) {
      box = document.createElement("div");
      box.id = "os27-bonus";
      box.setAttribute("data-os27", "bonus");
      lines.forEach(function (t) { var p = document.createElement("p"); p.textContent = t; box.appendChild(p); });
      if (anchorEl) anchorEl.after(box);
      else card.appendChild(box);
    } else {
      var ps = box.querySelectorAll("p");
      lines.forEach(function (t, idx) {
        if (ps[idx]) { if (ps[idx].textContent !== t) ps[idx].textContent = t; }
        else { var p = document.createElement("p"); p.textContent = t; box.appendChild(p); }
      });
      for (var i = ps.length - 1; i >= lines.length; i--) ps[i].remove();
    }
    walkText(document.body, function (n) {
      if ((n.nodeValue || "").indexOf("Bonus:") === -1) return;
      if (box.contains(n)) return;
      var el = n.parentElement;
      if (!el || el === document.body) return;
      if (/^(P|DIV|LI|SPAN)$/.test(el.tagName) && norm(el.textContent).length < 400) hideEl(el);
    });
  }

  // ---- Phase 2A. Hero support line under the hero intro paragraph.
  function fixHero() {
    if (document.getElementById("os27-hero-line")) return;
    var h1 = document.querySelector("h1");
    if (!h1) return;
    var scope = h1.parentElement || document.body;
    var ps = scope.querySelectorAll("p");
    var anchor = null;
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].textContent || "").indexOf("Start with the free assessment") !== -1) { anchor = ps[i]; break; }
    }
    if (!anchor && ps.length) anchor = ps[0];
    if (!anchor) return;
    var line = document.createElement("p");
    line.id = "os27-hero-line";
    line.setAttribute("data-os27", "hero-line");
    line.textContent = "59 concepts. 2,065 practice questions. A full Desmos course, a 24/7 instructor, and a brand-new timed test every week \u2014 all inside one Academy.";
    anchor.after(line);
  }

  // ---- Phase 2B. Value-stack rewrites (items 4, 8, 9 per draft; item 6
  // keeps its Sunday wording plus the draft's added value clause).
  var STACK = [
    { btn: "The Desmos course", headline: "The Desmos course \u2014 included", descStart: "The most comprehensive Desmos video series", desc: "The complete course on the calculator built into the test: every button from absolute zero, word problems turned into graphs, and the hardest questions solved in Desmos, step by step." },
    { btn: "A weekly progress report for parents", headline: "A weekly progress report, written for parents", descStart: "Every week, parents get a progress report", desc: "What your teen practiced, what they got right, where they\u2019re stuck \u2014 the stuck points included, not hidden \u2014 so you never have to guess how prep is going." },
    { btn: "Works on any device", headline: "Works on any device \u2014 phone, tablet, or computer", descStart: "Phone, tablet, or computer - nothing to install", desc: "Nothing to install, nothing to carry. The same login works everywhere, so practice fits the minutes they actually have." },
    { btn: "A brand-new timed SAT-style test every Sunday", headline: null, descStart: "A full math test under real timing", desc: "A full math test under real timing, every Sunday. Results are immediate: a score out of 800 and the concepts to work on \u2014 every miss points back to the concept to fix \u2014 so the next week\u2019s study has a clear target. It is the weekly rehearsal that turns practice into test-day readiness.", footnote: "Weekly tests begin at launch." }
  ];
  function fixStack() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var t = norm(b.textContent);
      for (var s = 0; s < STACK.length; s++) {
        var item = STACK[s];
        if (t.indexOf(item.btn) === -1) continue;
        if (item.headline) {
          walkText(b, function (n) {
            if ((n.nodeValue || "").indexOf(item.btn) !== -1) n.nodeValue = n.nodeValue.replace(item.btn, item.headline);
          });
        }
        var anc = b;
        for (var d = 0; d < 7 && anc; d++) {
          anc = anc.parentElement;
          if (!anc) break;
          if ((anc.textContent || "").indexOf(item.descStart) === -1) continue;
          var cands = [];
          var els = anc.querySelectorAll("p,div,span");
          for (var e = 0; e < els.length; e++) {
            if (norm(els[e].textContent).indexOf(item.descStart) === 0) cands.push(els[e]);
          }
          cands.sort(function (a, b2) { return a.textContent.length - b2.textContent.length; });
          if (cands.length) {
            var el = cands[0];
            var hadFootnote = item.footnote && (el.textContent || "").indexOf(item.footnote) !== -1;
            el.textContent = item.desc;
            if (item.footnote) {
              var rowHasFootnote = (anc.textContent || "").indexOf(item.footnote) !== -1;
              if (!rowHasFootnote) {
                var f = document.createElement("p");
                f.textContent = item.footnote;
                el.after(f);
              } else if (hadFootnote) {
                var f2 = document.createElement("p");
                f2.textContent = item.footnote;
                el.after(f2);
              }
            }
          }
          break;
        }
      }
    }
  }

  // ---- Phase 2C + 2D. Desmos block, then the "why us vs free" block.
  function makeBlock(id, headline, body, bullets, closing) {
    var sec = document.createElement("section");
    sec.id = id;
    sec.className = "os27-block";
    sec.setAttribute("data-os27", id);
    var h = document.createElement("h2");
    h.textContent = headline;
    sec.appendChild(h);
    if (body) { var p = document.createElement("p"); p.textContent = body; sec.appendChild(p); }
    if (bullets && bullets.length) {
      var ul = document.createElement("ul");
      bullets.forEach(function (t) {
        var li = document.createElement("li");
        var tick = document.createElement("span");
        tick.className = "os27-tick";
        tick.textContent = "\u2713";
        li.appendChild(tick);
        li.appendChild(document.createTextNode(t));
        ul.appendChild(li);
      });
      sec.appendChild(ul);
    }
    if (closing) { var c = document.createElement("p"); c.className = "os27-closing"; c.textContent = closing; sec.appendChild(c); }
    return sec;
  }
  function insertDesmos() {
    if (document.getElementById("os27-desmos")) return;
    var block = makeBlock(
      "os27-desmos",
      "The calculator is built into the test. We teach your teen to master it.",
      "Desmos \u2014 a full graphing calculator \u2014 sits inside the test app for the entire math section. Most students barely touch it. Ours learn it like an instrument.",
      [
        "The complete Desmos course, included \u2014 a full video series that starts at absolute zero: every button, every feature, what it does and why, one press at a time.",
        "Word problems become pictures \u2014 type the problem in, watch it turn into a graph, and read the answer off the screen.",
        "The hardest questions, solved in Desmos \u2014 the course ends where it matters most: the toughest SAT-style questions, worked end to end with the calculator.",
        "Nothing extra to buy \u2014 the course is inside every Academy plan, next to the lessons and the practice bank, ready the moment a question needs it."
      ],
      "On test day, the students who know Desmos aren\u2019t faster because they\u2019re smarter. They\u2019re faster because the calculator does the heavy lifting \u2014 once someone has shown them how."
    );
    var foot = deepestContaining(document.body, "Plans renew until cancelled");
    if (foot && norm(foot.textContent).length < 600) { foot.after(block); return; }
    var explained = document.querySelector('[aria-label="What\'s included in the Academy, explained"]');
    if (explained && explained.parentElement) { explained.parentElement.insertBefore(block, explained); return; }
    var h2s = document.querySelectorAll("h2");
    for (var i = 0; i < h2s.length; i++) {
      if ((h2s[i].textContent || "").indexOf("One powerful way") !== -1) { h2s[i].before(block); return; }
    }
  }
  function insertWhyFree() {
    if (document.getElementById("os27-why-free")) return;
    var desmos = document.getElementById("os27-desmos");
    var block = makeBlock(
      "os27-why-free",
      "Free tools give your teen questions. The Academy gives them a plan.",
      "The free options are real, and they\u2019re fine \u2014 as far as they go. What they don\u2019t do:",
      [
        "Start with a diagnosis. Our free assessment reads all 59 concepts and returns a score out of 800 plus the exact concepts costing your teen points \u2014 before a dollar is spent.",
        "Put everything in order. Lessons, practice, the Guide, and the Desmos course all follow the same 59-concept map, so your teen always works on the next right thing \u2014 never random questions.",
        "Explain every miss. All 2,065 practice questions carry a full step-by-step solution, and a 24/7 instructor answers questions the moment they\u2019re stuck \u2014 not the next day.",
        "Report back to you. A weekly parent report shows the work, the accuracy, and the stuck points. Free tools report to no one."
      ],
      "One hour of private SAT tutoring runs $175\u2013$300. A month of everything above is $49."
    );
    if (desmos) { desmos.after(block); return; }
    var h2s = document.querySelectorAll("h2");
    for (var i = 0; i < h2s.length; i++) {
      if ((h2s[i].textContent || "").indexOf("Take the free SAT assessment") !== -1) { h2s[i].before(block); return; }
    }
  }

  function apply() {
    try { injectStyle(); } catch (e) {}
    try { hideComparisonRows(); } catch (e) {}
    try { hideDeleteList(); } catch (e) {}
    var card = null;
    try { card = fixCardHead(); } catch (e) {}
    var anchorEl = null;
    try { anchorEl = ensurePriceLine(card); } catch (e) {}
    try { fixBonus(card, anchorEl); } catch (e) {}
    try { fixStack(); } catch (e) {}
    try { fixHero(); } catch (e) {}
    try { insertDesmos(); } catch (e) {}
    try { insertWhyFree(); } catch (e) {}
  }

  apply();
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n >= 120) clearInterval(iv); }, 1000);
  var mo = new MutationObserver(function () {
    clearTimeout(window.__os27T);
    window.__os27T = setTimeout(apply, 250);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
