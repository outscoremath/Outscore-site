// overrides32.js — Dec 17, 2026 (urgent pass + Phase 2 stabilization)
// ------------------------------------------------------------------
// WHY THIS LAYER EXISTS — two live defects found Dec 17, 2026 after the
// overrides31 deploy, both caused by earlier layers fighting each other:
//
// 1) HEADLINE FLICKER. The card headline "Starting at $49" (small
//    "Starting at", big "$49") rendered 0, 1, or 2 times and kept
//    changing within a single page load. Root causes, found by reading
//    the layers:
//    - overrides27's card sweep hides EVERY card element whose text
//      matches /Starting at|Cancel anytime/ and is under 140 chars.
//      overrides31's #os31-headline is only ~65 chars, so the sweep
//      hides it (inline display:none !important) on every one of
//      overrides27's applies — and overrides27's MutationObserver
//      never expires, so it re-hides it after every DOM change.
//    - overrides29 and overrides31 both hide #os27-headline, while
//      overrides30 re-shows it. The copies took turns winning.
//    THE FIX: #os27-headline is the ONE canonical headline, because
//    overrides27's own sweep skips everything inside it — its inOwn()
//    guard uses closest(), which matches the element itself. No other
//    layer's sweep can hide it or its spans. overrides29/overrides31
//    hide it only ONCE each (their hideEl is flag-gated and returns
//    early afterwards), so re-showing it here is stable. This layer
//    keeps #os27-headline visible with the exact owner wording, hides
//    #os28-headline and #os31-headline, and hides any other element in
//    the card whose text is exactly "Starting at $49" or exactly the
//    old headline. It re-asserts on a 250 ms interval for 6 minutes
//    (outlasting every earlier layer's 120 s interval) plus a
//    MutationObserver that registers LAST, so it has the last word
//    after every DOM change.
//
// 2) STACK LABEL RUNAWAY. overrides27's fixStack() rewrites the
//    stack button labels on EVERY apply with
//    nodeValue.replace(item.btn, item.headline). Each draft headline
//    CONTAINS its match string ("The Desmos course" inside
//    "The Desmos course — included"; "Works on any device" inside
//    "Works on any device — phone, tablet, or computer"), so every
//    apply appended one more suffix. After ~2 minutes the Desmos and
//    device buttons each carried ~100 repetitions of their suffix,
//    filling the whole row. (Item 8 is safe: its headline does not
//    contain its match string. Item 6 has no headline rewrite.)
//    THE FIX: this layer collapses any run of 2+ repeated suffixes
//    back to one, on the same interval + observer. The collapse is
//    idempotent and touches nothing else, so the labels settle at
//    exactly the draft short headlines once overrides27's interval
//    expires. The descriptions were already correct and are untouched.
//
// Nothing in this layer edits or deletes an earlier layer. Revert =
// remove overrides32.js and its <script> tag in public/index.html.
(function () {
  "use strict";

  var OLD_HEADLINE = "Starting at $49 monthly \u00b7 Cancel anytime*";

  function norm(t) { return (t || "").replace(/\s+/g, " ").trim(); }

  function walkText(root, fn) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) { try { fn(n); } catch (e) {} }
  }

  function injectStyle32() {
    if (document.getElementById("os32-style")) return;
    var st = document.createElement("style");
    st.id = "os32-style";
    st.textContent =
      "#os27-headline{display:block !important;}" +
      "#os28-headline,#os31-headline{display:none !important;}" +
      '[data-os26-headline="1"]{display:none !important;}';
    document.head.appendChild(st);
  }

  function findCard() {
    var ch = document.querySelectorAll('[role="columnheader"]');
    for (var i = 0; i < ch.length; i++) {
      if ((ch[i].textContent || "").indexOf("SAT Math Academy") !== -1) return ch[i];
    }
    return null;
  }

  function showBlock(el) {
    el.style.removeProperty("display");
    el.style.setProperty("display", "block", "important");
  }

  function hideImportant(el) {
    el.style.setProperty("display", "none", "important");
  }

  // ---- 1) ONE canonical headline: #os27-headline -------------------
  function headlineContentOk(hl) {
    var spans = hl.querySelectorAll("span");
    if (spans.length < 2) return false;
    return spans[0].textContent === "Starting at " && spans[1].textContent === "$49";
  }

  function buildHeadline(hl) {
    while (hl.firstChild) hl.removeChild(hl.firstChild);
    var s1 = document.createElement("span");
    s1.textContent = "Starting at ";
    s1.style.fontSize = "1.05rem";
    s1.style.fontWeight = "600";
    var s2 = document.createElement("span");
    s2.textContent = "$49";
    s2.style.fontSize = "3rem";
    s2.style.fontWeight = "800";
    hl.appendChild(s1);
    hl.appendChild(s2);
  }

  function ensureHeadline() {
    var card = findCard();
    if (!card) return;
    var title = card.querySelector("h3");
    var hl = document.getElementById("os27-headline");
    if (!hl) {
      hl = document.createElement("div");
      hl.id = "os27-headline";
      hl.setAttribute("data-os32", "canonical");
      if (title) title.after(hl);
      else card.insertBefore(hl, card.firstChild);
    }
    if (!headlineContentOk(hl)) buildHeadline(hl);
    // Force the container AND its two spans visible: overrides29 /
    // overrides31 hide the container only once each (flag-gated), and
    // no layer re-hides it afterwards, so this sticks.
    showBlock(hl);
    var spans = hl.querySelectorAll("span");
    for (var i = 0; i < spans.length; i++) {
      spans[i].style.removeProperty("display");
      spans[i].style.setProperty("display", "inline", "important");
    }
    if (title && hl.previousElementSibling !== title) title.after(hl);
  }

  function hideRedundantHeadlines() {
    var r1 = document.getElementById("os28-headline");
    if (r1) hideImportant(r1);
    var r2 = document.getElementById("os31-headline");
    if (r2) hideImportant(r2);
    var card = findCard();
    if (!card) return;
    var els = card.querySelectorAll("div,span,p");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.id === "os27-headline") continue;
      if (el.closest("#os27-headline")) continue;
      var t = norm(el.textContent);
      if (t === "Starting at $49" || t === OLD_HEADLINE) hideImportant(el);
    }
  }

  // ---- 2) Stack label repair: collapse runaway suffix repeats ------
  // overrides27 appends one suffix per apply; collapse any run of 2+
  // back to a single suffix. Idempotent: a correct label is untouched.
  var LABEL_FIXES = [
    { re: /( \u2014 included){2,}/g, rep: " \u2014 included" },
    { re: /( \u2014 phone, tablet, or computer){2,}/g, rep: " \u2014 phone, tablet, or computer" }
  ];

  function fixStackLabels() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      walkText(btns[i], function (n) {
        var v = n.nodeValue || "";
        var out = v;
        for (var k = 0; k < LABEL_FIXES.length; k++) {
          out = out.replace(LABEL_FIXES[k].re, LABEL_FIXES[k].rep);
        }
        if (out !== v) n.nodeValue = out;
      });
    }
  }

  function apply() {
    try { injectStyle32(); } catch (e) {}
    try { ensureHeadline(); } catch (e) {}
    try { hideRedundantHeadlines(); } catch (e) {}
    try { fixStackLabels(); } catch (e) {}
  }

  apply();
  var n = 0;
  var iv = setInterval(function () {
    apply();
    if (++n >= 1440) clearInterval(iv); // 250 ms x 1440 = 6 minutes
  }, 250);
  // Last-registered observer: runs after every earlier layer's
  // observer on each DOM change. Debounced a touch LONGER (300 ms)
  // than overrides31's 250 ms so this layer's apply lands last.
  var mo = new MutationObserver(function () {
    clearTimeout(window.__os32t);
    window.__os32t = setTimeout(apply, 300);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
