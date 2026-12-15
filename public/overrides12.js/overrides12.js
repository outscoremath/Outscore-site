// overrides12.js - Dec 14, 2026: hero headline swap + remove "one payment" under $1,999.
// Same pattern as overrides11.js: run on load, repeat on an interval, re-run on DOM mutations.
(function () {
  var NEW_HEADLINE = "Precision SAT Math Prep. Engineered for Top-Percentile Scores.";
  var OLD_START = "Your highest SAT math score.";

  function applyHeadline() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var t = node.nodeValue || "";
      if (t.indexOf(OLD_START) !== -1 && t.indexOf("Precision SAT Math Prep") === -1) {
        node.nodeValue = t.replace(/Your highest SAT math score\.\s*That.s the goal\./, NEW_HEADLINE);
        if (node.nodeValue.indexOf(OLD_START) !== -1) node.nodeValue = NEW_HEADLINE;
      }
    }
    if (document.body.textContent.indexOf(NEW_HEADLINE) !== -1) {
      var w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var n2;
      while ((n2 = w2.nextNode())) {
        if (n2.nodeValue.trim() === "That\u2019s the goal." || n2.nodeValue.trim() === "That's the goal.") n2.nodeValue = "";
      }
    }
  }

  function applyOnePayment() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(function (n) {
      var t = n.nodeValue || "";
      if (!/one payment/i.test(t)) return;
      var host = n.parentElement;
      if (!host) return;
      var article = host.closest("article");
      var scope = article ? article.textContent : "";
      if (scope.indexOf("One Year Gold Mastery") === -1 || scope.indexOf("$1,999") === -1) return;
      if (t.trim().toLowerCase() === "one payment") {
        n.nodeValue = "";
        if (host.textContent.trim() === "" && /^(SPAN|P|DIV|SMALL)$/.test(host.tagName)) host.remove();
      } else {
        n.nodeValue = t.replace(/one payment/gi, "").replace(/\s{2,}/g, " ");
      }
    });
  }

  function apply() {
    if (!document.body) return;
    applyHeadline();
    applyOnePayment();
  }

  function schedule() {
    if (schedule.t) return;
    schedule.t = setTimeout(function () { schedule.t = null; apply(); }, 250);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  apply();
  var tries = 0;
  var timer = setInterval(function () { apply(); if (++tries >= 30) clearInterval(timer); }, 500);
  if (window.MutationObserver) {
    new MutationObserver(function () { schedule(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
})();
