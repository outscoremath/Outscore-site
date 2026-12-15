// overrides13.js - Dec 15, 2026: phone-width comparison layout + expander toggle guard.
// Same pattern as overrides11.js/overrides12.js: run on load, repeat on an interval, re-run on DOM mutations.
//
// DEFECT 1 - At phone width (~390px) the packages comparison reads badly: a feature
// row's label is squeezed into a narrow column and wraps one word per line, while
// the "Included in <Tier>" / "Not included in <Tier>" cell runs off the right edge
// of the screen. On phone widths (<=640px) this restacks every comparison row so
// the label and the included-state each take the full row width and wrap normally.
// Content and the desktop presentation are unchanged: every rule lives inside a
// max-width:640px media query, and the wrapping spans are inline on desktop.
//
// DEFECT 2 - An expander opened on a phone would not collapse back on tap. A
// document-wide toggle guard records every expander button's state at tap time
// and, if the tap did not flip it (the tap missed the site handler, or another
// override re-applied and re-opened it), flips it explicitly. Buttons that
// already toggle correctly are left alone.
(function () {
  function injectCss() {
    if (document.getElementById("ov13-style")) return;
    var s = document.createElement("style");
    s.id = "ov13-style";
    s.textContent =
      "@media (max-width: 640px) {" +
      "  .ov13-packages, .ov13-packages article, .ov13-table { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }" +
      "  .ov13-cols { display: grid !important; grid-template-columns: 1fr !important; width: 100% !important; max-width: 100% !important; }" +
      "  .ov13-table, .ov13-table tbody, .ov13-table tr, .ov13-table td, .ov13-table th { display: block !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }" +
      "  .ov13-row { display: block !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; }" +
      "  .ov13-row > * { max-width: 100% !important; min-width: 0 !important; overflow-wrap: break-word !important; }" +
      "  .ov13-label { display: block !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; white-space: normal !important; overflow-wrap: break-word !important; text-align: left !important; }" +
      "  .ov13-state { display: block !important; width: 100% !important; max-width: 100% !important; min-width: 0 !important; white-space: normal !important; overflow-wrap: break-word !important; }" +
      "}";
    document.head.appendChild(s);
  }

  function isStateText(t) { return /Included in|Not included in/.test(t || ""); }

  function markRows() {
    if (!document.body) return;
    var tables = document.querySelectorAll("table");
    tables.forEach(function (tb) {
      if (isStateText(tb.textContent)) tb.classList.add("ov13-table");
    });
    var pkg = null;
    document.querySelectorAll("h2").forEach(function (h) {
      if (h.textContent.trim() === "Packages") pkg = h.closest("section") || h.parentElement;
    });
    var scope = pkg || document.body;
    scope.classList.add("ov13-packages");
    var arts = scope.querySelectorAll("article");
    if (arts.length > 1 && arts[0].parentElement) arts[0].parentElement.classList.add("ov13-cols");
    scope.querySelectorAll("article button[aria-expanded]").forEach(function (b) {
      b.classList.add("ov13-label");
      var el = b.parentElement;
      while (el && el !== scope && el.tagName !== "ARTICLE" && el.tagName !== "SECTION") {
        if (isStateText(el.textContent)) { el.classList.add("ov13-row"); break; }
        el = el.parentElement;
      }
    });
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (tn) {
      var t = tn.nodeValue || "";
      if (!isStateText(t)) return;
      var host = tn.parentElement;
      if (!host || host.closest("button")) return;
      if (host.classList.contains("ov13-state")) return;
      var span = document.createElement("span");
      span.className = "ov13-state";
      host.insertBefore(span, tn);
      span.appendChild(tn);
      var row = span.parentElement;
      if (row && row !== scope) row.classList.add("ov13-row");
    });
  }

  var preState = new WeakMap();
  var fromGuard = new WeakMap();
  function armGuard() {
    document.addEventListener("pointerdown", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[aria-expanded]") : null;
      if (b) preState.set(b, b.getAttribute("aria-expanded"));
    }, true);
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[aria-expanded]") : null;
      if (!b) return;
      if (fromGuard.get(b)) { fromGuard.set(b, false); return; }
      if (!preState.has(b)) return;
      var before = preState.get(b);
      var tries = 0;
      function check() {
        var now = b.getAttribute("aria-expanded");
        if (now !== before) return;
        if (++tries > 2) return;
        fromGuard.set(b, true);
        b.click();
        setTimeout(check, 300);
      }
      setTimeout(check, 250);
    }, false);
  }

  function apply() {
    if (!document.body) return;
    injectCss();
    markRows();
  }

  function schedule() {
    if (schedule.t) return;
    schedule.t = setTimeout(function () { schedule.t = null; apply(); }, 250);
  }

  armGuard();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  apply();
  var tries = 0;
  var timer = setInterval(function () { apply(); if (++tries >= 30) clearInterval(timer); }, 500);
  if (window.MutationObserver) {
    new MutationObserver(function () { schedule(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
})();
