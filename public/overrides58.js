// overrides58.js — Dec 18, 2026, URGENT regression fix (owner iPhone screenshot 7:02 PM EST).
//
// ROOT CAUSE (confirmed from public/overrides24.js, overrides55.js, overrides57.js
// and the app bundle): overrides57 cloned the desktop 15-row stack
// ([data-ov24-stack], built by overrides24 and inserted next to the desktop
// role=table, i.e. INSIDE the desktop wrapper the bundle renders as
// "hidden ... lg:block"). On phone widths that desktop wrapper is display:none,
// so the desktop stack buttons' innerText is empty (innerText only reports
// rendered text). overrides55's auditBlankRows() — which runs on an interval
// and a MutationObserver and reads labels with innerText — therefore treats
// every desktop row as "blank" and hides its button / label span inline
// (display:none !important on the button, display:none on the head span).
// overrides57's cloneNode(true) copied those inline hiding styles into the
// mobile clone, and overrides57 never checked computed visibility, so the
// clone rendered on the phone as an empty shell. The $175-$300 / $49 closer
// had no independent mobile placement either — overrides55 inserts it
// (#os55-closer) only inside that same desktop stack — so it depended
// entirely on the same clone and was lost with it.
//
// overrides58 therefore does NOT clone anything. It builds a fresh mobile
// stack from the 15 known labels (label-only rows: green check + label, no
// dropdown bodies), gives the stack / rows / closer NO class attribute at
// all, forces visibility with inline !important styles, and self-checks the
// real render (getComputedStyle + offsetHeight) after insertion and on DOM
// mutations, healing any row that is not actually visible. It only ever
// touches the mobile (lg:hidden) wrapper, so the desktop render is unchanged.
// It does not re-show the hidden non-Academy tier cards or the old mobile
// list, and it leaves overrides57's hiding logic alone; it only hides
// overrides57's failed clone ([data-os57-stack]) and moves that clone's
// renewal footnote to after the closer, so the mobile section reads:
// price card -> 15 rows -> closer -> footnote.
// Revert: delete this file and remove its <script> tag from public/index.html.
// (Override-layer discipline: earlier layers are never edited or deleted.)
(function () {
  "use strict";
  if (window.__os58Started) return;
  window.__os58Started = true;

  var ROWS = [
    "11+ hours of video lessons",
    "2,065-question practice bank",
    "The full Guide, included",
    "The Desmos course — included",
    "Word problems become pictures",
    "The hardest questions, solved in Desmos",
    "Nothing extra to buy",
    "24/7 AI instructor - instant answers, unlimited questions",
    "Explain every miss",
    "A brand-new timed SAT-style test every Sunday",
    "Start with a diagnosis",
    "A personal roadmap from your assessment",
    "Put everything in order",
    "A weekly progress report, written for parents",
    "Works on any device — phone, tablet, or computer"
  ];
  var CLOSER_LINES = [
    "One hour of private SAT tutoring runs $175–$300.",
    "A month of everything above is $49."
  ];
  var FOOTNOTE_TEXT = "* Plans renew until cancelled. Cancel anytime.";
  var LG_BREAKPOINT = 1024;
  var verifyUntil = 0;
  var scheduled = false;

  function norm(s) {
    return (s || "").replace(/[\u00a0\s]+/g, " ").trim();
  }
  function isMobileWidth() {
    return window.innerWidth < LG_BREAKPOINT;
  }
  function isAfter(el, ref) {
    if (!el || !ref || !el.isConnected || !ref.isConnected) return false;
    return !!(el.compareDocumentPosition(ref) & Node.DOCUMENT_POSITION_PRECEDING);
  }

  function injectStyle() {
    if (document.getElementById("os58-style")) return;
    var st = document.createElement("style");
    st.id = "os58-style";
    st.textContent =
      "[data-os58-stack]{display:block !important;visibility:visible !important;opacity:1 !important;}" +
      "[data-os58-row]{display:flex !important;visibility:visible !important;opacity:1 !important;}" +
      "[data-os58-row] span{display:inline-block !important;visibility:visible !important;opacity:1 !important;}" +
      "[data-os58-closer]{display:block !important;visibility:visible !important;opacity:1 !important;}" +
      "[data-os58-footnote]{display:block !important;visibility:visible !important;opacity:1 !important;}";
    (document.head || document.documentElement).appendChild(st);
  }

  // Force an element visible with inline !important styles, after stripping
  // any class attribute that could carry a hiding / responsive rule.
  function force(el, display) {
    if (!el) return;
    try { el.removeAttribute("class"); } catch (e) {}
    el.style.setProperty("display", display || "block", "important");
    el.style.setProperty("visibility", "visible", "important");
    el.style.setProperty("opacity", "1", "important");
  }

  function buildStack() {
    var stack = document.createElement("div");
    stack.setAttribute("data-os58-stack", "1");
    stack.setAttribute("role", "list");
    stack.setAttribute("aria-label", "What's included in the Academy");
    stack.style.setProperty("display", "block", "important");
    stack.style.setProperty("width", "100%", "important");
    stack.style.setProperty("margin", "16px 0 0 0", "important");
    stack.style.setProperty("padding", "0", "important");
    stack.style.setProperty("background", "transparent", "important");
    stack.style.setProperty("box-sizing", "border-box", "important");
    stack.style.setProperty("visibility", "visible", "important");
    stack.style.setProperty("opacity", "1", "important");
    for (var i = 0; i < ROWS.length; i++) {
      var row = document.createElement("div");
      row.setAttribute("data-os58-row", String(i + 1));
      row.setAttribute("role", "listitem");
      row.style.setProperty("display", "flex", "important");
      row.style.setProperty("align-items", "center", "important");
      row.style.setProperty("gap", "10px", "important");
      row.style.setProperty("width", "100%", "important");
      row.style.setProperty("box-sizing", "border-box", "important");
      row.style.setProperty("margin", "0 0 8px 0", "important");
      row.style.setProperty("padding", "14px 16px", "important");
      row.style.setProperty("border-radius", "10px", "important");
      row.style.setProperty("background", "#1B2A4A", "important");
      row.style.setProperty("color", "#FFFFFF", "important");
      row.style.setProperty("font-size", "1rem", "important");
      row.style.setProperty("font-weight", "600", "important");
      row.style.setProperty("line-height", "1.45", "important");
      row.style.setProperty("text-align", "left", "important");
      row.style.setProperty("visibility", "visible", "important");
      row.style.setProperty("opacity", "1", "important");
      var check = document.createElement("span");
      check.setAttribute("aria-hidden", "true");
      check.textContent = "\u2713";
      check.style.setProperty("display", "inline-block", "important");
      check.style.setProperty("flex-shrink", "0", "important");
      check.style.setProperty("color", "#22C55E", "important");
      check.style.setProperty("font-size", "1.2rem", "important");
      check.style.setProperty("font-weight", "800", "important");
      check.style.setProperty("line-height", "1", "important");
      check.style.setProperty("visibility", "visible", "important");
      check.style.setProperty("opacity", "1", "important");
      var label = document.createElement("span");
      label.textContent = ROWS[i];
      label.style.setProperty("display", "inline-block", "important");
      label.style.setProperty("color", "#FFFFFF", "important");
      label.style.setProperty("visibility", "visible", "important");
      label.style.setProperty("opacity", "1", "important");
      row.appendChild(check);
      row.appendChild(label);
      stack.appendChild(row);
    }
    return stack;
  }

  function buildCloser() {
    var c = document.createElement("div");
    c.setAttribute("data-os58-closer", "1");
    c.style.setProperty("display", "block", "important");
    c.style.setProperty("width", "100%", "important");
    c.style.setProperty("visibility", "visible", "important");
    c.style.setProperty("opacity", "1", "important");
    for (var i = 0; i < CLOSER_LINES.length; i++) {
      var p = document.createElement("p");
      p.textContent = CLOSER_LINES[i];
      p.style.setProperty("margin", i === 0 ? "18px 0 2px 0" : "2px 0 0 0", "important");
      p.style.setProperty("padding", "0", "important");
      p.style.setProperty("text-align", "center", "important");
      p.style.setProperty("font-weight", "700", "important");
      p.style.setProperty("font-size", "1.05rem", "important");
      p.style.setProperty("line-height", "1.5", "important");
      p.style.setProperty("color", "#1B2A4A", "important");
      p.style.setProperty("visibility", "visible", "important");
      p.style.setProperty("opacity", "1", "important");
      c.appendChild(p);
    }
    return c;
  }

  // The mobile Academy article: prefer the article whose ancestor is the
  // lg:hidden mobile wrapper, so the desktop layout can never be picked.
  function findMobileAcademy() {
    var arts = document.querySelectorAll('article[aria-label*="SAT Math Academy"]');
    for (var i = 0; i < arts.length; i++) {
      var p = arts[i].parentNode;
      while (p) {
        var cn = (p.className && typeof p.className === "string") ? p.className : "";
        if (cn.indexOf("lg:hidden") !== -1) return arts[i];
        p = p.parentNode;
      }
    }
    return arts.length ? arts[0] : null;
  }

  // Hide overrides57's failed clone outright (never remove it: overrides57
  // would just re-create it). Its rows carry the copied hiding styles, so
  // the whole clone must stay invisible; the footnote is rescued below.
  function hideFailedClones(wrap) {
    var clones = wrap.querySelectorAll("[data-os57-stack]");
    for (var i = 0; i < clones.length; i++) {
      var cl = clones[i];
      if (cl.getAttribute("data-os58-hidden") === "1") continue;
      cl.setAttribute("data-os58-hidden", "1");
      cl.setAttribute("aria-hidden", "true");
      cl.style.setProperty("display", "none", "important");
      cl.style.setProperty("visibility", "hidden", "important");
      cl.style.setProperty("opacity", "0", "important");
    }
  }

  function ensureFootnote(wrap, closerEl) {
    var existing = wrap.querySelector("[data-os58-footnote]");
    if (existing && existing.isConnected) {
      if (isAfter(existing, closerEl)) {
        force(existing, "block");
        return existing;
      }
      wrap.insertBefore(existing, closerEl.nextSibling);
      force(existing, "block");
      return existing;
    }
    var cands = wrap.querySelectorAll("*");
    var best = null;
    var bestLen = 1000000;
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (el.closest && (el.closest("[data-os58-stack]") || el.closest("[data-os58-closer]"))) continue;
      var t = norm(el.textContent || "");
      if (t.indexOf("Plans renew until cancelled") === -1) continue;
      if (t.length > 220) continue;
      if (t.length < bestLen) { best = el; bestLen = t.length; }
    }
    if (best) {
      best.setAttribute("data-os58-footnote", "1");
      wrap.insertBefore(best, closerEl.nextSibling);
      force(best, "block");
      return best;
    }
    var p = document.createElement("p");
    p.setAttribute("data-os58-footnote", "1");
    p.textContent = FOOTNOTE_TEXT;
    p.style.setProperty("margin", "10px 0 0 0", "important");
    p.style.setProperty("text-align", "center", "important");
    p.style.setProperty("font-size", "0.85rem", "important");
    p.style.setProperty("line-height", "1.5", "important");
    p.style.setProperty("color", "#6B7280", "important");
    force(p, "block");
    wrap.insertBefore(p, closerEl.nextSibling);
    return p;
  }

  function apply() {
    try { injectStyle(); } catch (e) {}
    var acad;
    try { acad = findMobileAcademy(); } catch (e) { return; }
    if (!acad || !acad.parentNode) return;
    var wrap = acad.parentNode;
    try { hideFailedClones(wrap); } catch (e) {}
    var inserted = false;
    var stack = document.querySelector("[data-os58-stack]");
    if (!stack || !stack.isConnected) {
      stack = buildStack();
      wrap.insertBefore(stack, acad.nextSibling);
      inserted = true;
    } else if (stack.parentNode !== wrap || stack.previousSibling !== acad) {
      wrap.insertBefore(stack, acad.nextSibling);
      inserted = true;
    }
    var closer = document.querySelector("[data-os58-closer]");
    if (!closer || !closer.isConnected) {
      closer = buildCloser();
      wrap.insertBefore(closer, stack.nextSibling);
      inserted = true;
    } else if (closer.parentNode !== wrap || closer.previousSibling !== stack) {
      wrap.insertBefore(closer, stack.nextSibling);
      inserted = true;
    }
    try { ensureFootnote(wrap, closer); } catch (e) {}
    if (inserted) {
      verifyUntil = Date.now() + 12000;
      verify();
    } else {
      verify();
    }
  }

  // ---- Runtime self-check: verify the REAL render, heal what fails. ----
  function isRendered(el) {
    if (!el || !el.isConnected) return false;
    var cs;
    try { cs = window.getComputedStyle(el); } catch (e) { return false; }
    if (!cs) return false;
    if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") return false;
    var op = parseFloat(cs.opacity === "" ? "1" : cs.opacity);
    if (isNaN(op) || op <= 0) return false;
    if (el.offsetHeight <= 0) return false;
    return true;
  }
  function heal(el, display) {
    // Strip any class that could hide the element, then re-apply inline
    // !important styles until it renders. Repeat for its spans too.
    force(el, display);
    var kids = el.querySelectorAll ? el.querySelectorAll("span") : [];
    for (var i = 0; i < kids.length; i++) {
      force(kids[i], "inline-block");
    }
  }
  function verify() {
    // On desktop widths the stack lives inside the lg:hidden wrapper and is
    // correctly hidden by that wrapper; there is nothing to heal there.
    if (!isMobileWidth()) return;
    var stack = document.querySelector("[data-os58-stack]");
    if (!stack) return;
    if (!isRendered(stack)) heal(stack, "block");
    var rows = stack.querySelectorAll("[data-os58-row]");
    for (var i = 0; i < rows.length; i++) {
      if (!isRendered(rows[i])) heal(rows[i], "flex");
    }
    var closer = document.querySelector("[data-os58-closer]");
    if (closer && !isRendered(closer)) heal(closer, "block");
    var foot = document.querySelector("[data-os58-footnote]");
    if (foot && foot.isConnected && !isRendered(foot)) heal(foot, "block");
    try {
      window.__os58LastVerify = { at: new Date().toISOString(), rows: rows.length };
    } catch (e) {}
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () {
      scheduled = false;
      apply();
      if (Date.now() < verifyUntil) verify();
    }, 150);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { apply(); });
  } else {
    apply();
  }
  var iv = setInterval(function () {
    apply();
    if (Date.now() < verifyUntil) verify();
  }, 500);
  setTimeout(function () { clearInterval(iv); }, 180000);
  var fast = setInterval(function () {
    if (Date.now() < verifyUntil) verify();
  }, 400);
  setTimeout(function () { clearInterval(fast); }, 20000);
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { schedule(); });
    try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  }
})();
