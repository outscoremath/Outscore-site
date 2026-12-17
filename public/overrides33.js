// overrides33.js — Dec 17, 2026 (headline immunity: nested "$49" spans)
// ------------------------------------------------------------------
// WHY THIS LAYER EXISTS — the headline kept flickering between the
// correct "Starting at $49" ("Starting at" small, "$49" big) and
// the old "Starting at $49 monthly · Cancel anytime*" at one size,
// even after overrides32. Root cause, found by reading overrides26:
// overrides26's applyCard() rewrites ANY LEAF element in the price
// card (an element with no ELEMENT children) whose text is exactly
// "$49" into the old headline (and marks it data-os26-headline="1",
// 1.3rem), and hides any leaf whose text is exactly "Starting at".
// overrides30 and overrides32 both built the headline from two FLAT
// spans — "Starting at " and "$49" — so overrides26 corrupted the
// "$49" span and hid the "Starting at" span on every apply, and
// every rebuild by overrides30/32 re-triggered overrides26's
// observer: the headline ping-ponged for as long as the tab stayed
// open. (The screenshots kept catching the corrupted phase; the
// accessibility tree kept catching the rebuilt phase — that is why
// the two disagreed.) overrides30's split of "$"/"49" into two
// TEXT NODES inside one span did not help: overrides26 counts
// ELEMENT children, so that span was still a leaf.
// THE FIX — make the headline structurally invisible to
// overrides26's patterns, using the same element-level split
// overrides26 itself uses for its price line ("$" and "49" as
// separate ELEMENTS):
//   <div id="os27-headline">
//     <span A small>Starting at <i aria-hidden="true"></i></span>
//     <span B big><span>$</span><span>49</span></span>
//   </div>
// - A carries an (empty, aria-hidden) <i> child, so it is NOT a
//   leaf — overrides26 skips it. (The child is an <i>, not a span,
//   so overrides32's span check still sees A then B as its first
//   two spans.)
// - B carries "$" and "49" as separate span children, so B is NOT
//   a leaf either; the inner spans' texts ("$", "49") match neither
//   of overrides26's patterns.
// - The structure still passes overrides30's and overrides32's own
//   content checks (textContent "Starting at $49", 2+ spans), so
//   neither of them rebuilds it back to flat spans.
// - It stays inside #os27-headline, which overrides27's own sweep
//   skips (inOwn), and no element in it carries the old headline
//   text or overrides26's marker.
// This layer also keeps overrides32's two other jobs: hiding the
// redundant #os28/#os31-headline containers and any other exact-text
// headline copy, and collapsing the runaway stack-label suffixes.
// Nothing in this layer edits or deletes an earlier layer. Revert =
// remove overrides33.js and its <script> tag in public/index.html.
(function () {
  "use strict";

  var OLD_HEADLINE = "Starting at $49 monthly \u00b7 Cancel anytime*";

  function norm(t) { return (t || "").replace(/\s+/g, " ").trim(); }

  function walkText(root, fn) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) { try { fn(n); } catch (e) {} }
  }

  function injectStyle33() {
    if (document.getElementById("os33-style")) return;
    var st = document.createElement("style");
    st.id = "os33-style";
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

  // ---- headline: nested structure immune to overrides26 -----------
  function headlineStructureOk(hl) {
    var kids = hl.children;
    if (!kids || kids.length !== 2) return false;
    if (kids[0].tagName !== "SPAN" || kids[1].tagName !== "SPAN") return false;
    if (norm(kids[0].textContent) !== "Starting at") return false;
    if (kids[0].children.length < 1) return false; // A must not be a leaf
    var bKids = kids[1].children;
    if (bKids.length !== 2) return false;
    if (bKids[0].tagName !== "SPAN" || bKids[1].tagName !== "SPAN") return false;
    if (bKids[0].textContent !== "$" || bKids[1].textContent !== "49") return false;
    return true;
  }

  function buildHeadline(hl) {
    while (hl.firstChild) hl.removeChild(hl.firstChild);
    var a = document.createElement("span");
    a.appendChild(document.createTextNode("Starting at "));
    var guard = document.createElement("i");
    guard.setAttribute("aria-hidden", "true");
    a.appendChild(guard);
    a.style.setProperty("font-size", "1.05rem", "important");
    a.style.setProperty("font-weight", "600", "important");
    var b = document.createElement("span");
    var dollar = document.createElement("span");
    dollar.textContent = "$";
    var digits = document.createElement("span");
    digits.textContent = "49";
    b.appendChild(dollar);
    b.appendChild(digits);
    b.style.setProperty("font-size", "3rem", "important");
    b.style.setProperty("font-weight", "800", "important");
    b.style.setProperty("line-height", "1", "important");
    hl.appendChild(a);
    hl.appendChild(b);
  }

  function ensureHeadline() {
    var card = findCard();
    if (!card) return;
    var title = card.querySelector("h3");
    var hl = document.getElementById("os27-headline");
    if (!hl) {
      hl = document.createElement("div");
      hl.id = "os27-headline";
      hl.setAttribute("data-os33", "canonical");
      if (title) title.after(hl);
      else card.insertBefore(hl, card.firstChild);
    }
    if (!headlineStructureOk(hl)) buildHeadline(hl);
    showBlock(hl);
    // Un-hide the container and its spans, EXCEPT anything overrides26
    // marked as its headline (let the stylesheet keep those hidden;
    // the rebuild above already removed any marked span).
    var spans = hl.querySelectorAll("span");
    for (var i = 0; i < spans.length; i++) {
      if (spans[i].getAttribute("data-os26-headline") === "1") continue;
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

  // ---- stack label repair: collapse runaway suffix repeats --------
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
    try { injectStyle33(); } catch (e) {}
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
    clearTimeout(window.__os33t);
    window.__os33t = setTimeout(apply, 300);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
