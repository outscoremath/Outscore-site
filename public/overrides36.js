// overrides36.js — Unlisted Desmos course page + Guide-page Academy wiring — 2026-12-17.
// Additive override layer only: it does not edit or delete any earlier layer.
// The Desmos course page lives at /desmos-course and is UNLISTED: it is not
// linked from the homepage, the nav, or any public page. It carries what is
// inside the course and its own checkout plumbing. NO Desmos price exists in
// the site internals (confirmed by code search, Dec 17, 2026), so the price
// is left unset and the page is not purchasable until the owner sets the
// final price after reviewing the finished course. Do not invent a price.
// A Desmos purchase unlocks Desmos-only scope in the buyer's Academy account
// (it does not unlock the full Academy). The same plain-language purchase
// disclosures from overrides35.js apply once the price is set.
(function () {
  "use strict";
  try { if (window.top !== window.self) return; } catch (e) { return; }
  if (window.__OS36) return;
  window.__OS36 = true;

  var PARTS = [
    ["Part 1", "Desmos from A to Z", "Getting started: the Desmos tools you will actually use on SAT Math."],
    ["Part 2", "The next core moves", "The core moves that turn Desmos from a calculator into a problem-solving tool."],
    ["Part 3", "Two Graphs Walk In", "Systems of equations, solved by watching two graphs meet."],
    ["Part 4", "The Parabola, Read Like a Book", "Reading a parabola the way the test asks you to."],
    ["Part 5", "Shade It and See", "Inequalities, shaded and seen instead of guessed."],
    ["Part 6", "The Slider Lab", "Sliders: change one number and watch the whole graph move."],
    ["Part 7", "Data Doesn\u2019t Stand a Chance", "Data and statistics questions, handled with Desmos."],
    ["Finale", "Top 10 Hardest SAT Questions, Solved with Desmos", "The ten hardest SAT questions, each solved with Desmos."]
  ];

  function pageHTML() {
    var items = "";
    PARTS.forEach(function (p) {
      items += '<li><strong>' + p[0] + ' \u2014 ' + p[1] + '.</strong> ' + p[2] + '</li>';
    });
    return '<div class="os36-wrap">' +
      '<p class="os36-crumb"><a href="/">OutScore Math</a> \u00b7 Unlisted page</p>' +
      '<h1>Desmos Course</h1>' +
      '<p class="os36-lede">Learn to solve SAT Math with Desmos \u2014 the graphing calculator that can carry the hard questions.</p>' +
      '<h2>What\u2019s inside</h2>' +
      '<ol class="os36-parts">' + items + '</ol>' +
      '<h2>How it works</h2>' +
      '<p>The Desmos course is a standalone course. Buying it unlocks <strong>Desmos-only access</strong> in your Academy account. It does not unlock the full SAT Math Academy.</p>' +
      '<h2>Price</h2>' +
      '<p><strong>Price coming soon.</strong> The final price has not been set yet \u2014 the owner sets it after reviewing the finished course. The checkout for this course is built and ready; it opens as soon as the price is set. Until then, this page is informational only and nothing here can be purchased.</p>' +
      '<div class="os36-checkout"><button type="button" id="os36-buy" class="os36-btn">Get the Desmos Course</button>' +
      '<p id="os36-buy-note" class="os36-note">Checkout opens when the price is set. The same plain-language purchase disclosure used at Academy and Guide checkout will appear directly above the pay button.</p></div>' +
      '<p class="os36-small">This page is unlisted. It is not linked from the homepage or the navigation \u2014 share this link directly. Secure checkout by Stripe (cards, PayPal, Apple Pay, Google Pay and Link) once the price is set.</p>' +
      '<p><a href="/">Back to the site</a></p>' +
      '</div>';
  }
  function pageStyles() {
    if (document.getElementById("os36-styles")) return;
    var s = document.createElement("style");
    s.id = "os36-styles";
    s.textContent = [
      "#os36-desmos{background:#fff;color:#1a1a2e;min-height:100vh;padding:24px 18px 48px;box-sizing:border-box}",
      ".os36-wrap{max-width:680px;margin:0 auto;font-family:inherit}",
      ".os36-wrap h1{font-size:32px;line-height:1.15;margin:8px 0}",
      ".os36-wrap h2{font-size:20px;margin:24px 0 8px}",
      ".os36-wrap p{font-size:16px;line-height:1.6;margin:8px 0}",
      ".os36-lede{font-size:18px}",
      ".os36-parts{font-size:16px;line-height:1.6;padding-left:22px}",
      ".os36-parts li{margin:8px 0}",
      ".os36-crumb{font-size:14px;color:#5a6478}",
      ".os36-checkout{border:2px solid #dfe3ee;border-radius:12px;padding:16px;margin:20px 0}",
      ".os36-btn{background:#1f6feb;color:#fff;border:0;border-radius:10px;padding:13px 18px;font-size:16px;font-weight:700;cursor:pointer}",
      ".os36-note{font-size:15px;line-height:1.55}",
      ".os36-small{font-size:14px;color:#5a6478}"
    ].join("\n");
    document.head.appendChild(s);
  }
  function renderDesmosPage() {
    if (document.getElementById("os36-desmos")) return;
    pageStyles();
    var root = document.getElementById("root");
    if (root) { root.setAttribute("data-os36-hidden", "1"); root.style.display = "none"; } var app2 = document.querySelector("[data-generated-space-root]"); if (app2) { app2.setAttribute("data-os36-hidden", "1"); app2.style.display = "none"; }
    var div = document.createElement("div");
    div.id = "os36-desmos";
    div.setAttribute("data-os35-skip", "");
    div.innerHTML = pageHTML();
    document.body.appendChild(div);
    document.title = "Desmos Course \u2014 OutScore Math";
    var buy = document.getElementById("os36-buy");
    if (buy) {
      buy.addEventListener("click", function () {
        if (window.__OS35 && window.__OS35.openCheckout) {
          window.__OS35.openCheckout({ product: "desmos", plan: null, upsell: null });
        } else {
          var note = document.getElementById("os36-buy-note");
          if (note) { note.textContent = "Checkout for the Desmos course opens when the price is set. Nothing can be purchased from this page yet."; }
        }
      });
    }
  }
  function restoreSite() {
    var div = document.getElementById("os36-desmos");
    if (div) { div.remove(); }
    var root = document.getElementById("root");
    if (root && root.getAttribute("data-os36-hidden")) { root.removeAttribute("data-os36-hidden"); root.style.display = ""; } var app2 = document.querySelector("[data-generated-space-root]"); if (app2 && app2.getAttribute("data-os36-hidden")) { app2.removeAttribute("data-os36-hidden"); app2.style.display = ""; }
  }
  /* The built app has no /desmos-course route: unknown paths fall back to
     the homepage. This layer takes over the page at that exact path and
     restores the site on any other path. It adds no link to /desmos-course
     anywhere public, and no link to /guide either. */
  function checkRoute() {
    try {
      if (location.pathname === "/desmos-course") {
        try{document.body.classList.add("os36-page");var _s2=document.getElementById("os36-hide");if(!_s2){_s2=document.createElement("style");_s2.id="os36-hide";_s2.textContent="body.os36-page #root,body.os36-page [data-generated-space-root]{display:none!important;}body.os36-page #os36-desmos{display:block!important;}";document.head.appendChild(_s2);}}catch(e){}var _r=document.getElementById("root");if(_r)_r.style.display="none";var _a=document.querySelector("[data-generated-space-root]");if(_a)_a.style.display="none";renderDesmosPage();document.body.classList.add("os36-page");var _st=document.getElementById("os36-hide");if(!_st){_st=document.createElement("style");_st.id="os36-hide";_st.textContent="body.os36-page #root,body.os36-page [data-generated-space-root]{display:none!important;}";document.head.appendChild(_st);}
      } else {
        restoreSite();document.body.classList.remove("os36-page");
      }
    } catch (e) {}
  }
  function wireGuideAcademy() {
    if (window.__OS36GUIDE) return;
    window.__OS36GUIDE = true;
    document.addEventListener("click", function (ev) {
      if (location.pathname !== "/guide") return;
      var t = ev.target && ev.target.closest ? ev.target.closest("button, a") : null;
      if (!t) return;
      var txt = (t.textContent || "").trim();
      if (/add the academy/i.test(txt) && window.__OS35 && window.__OS35.openCheckout) {
        ev.preventDefault();
        ev.stopPropagation();
        window.__OS35.openCheckout({ product: "academy", plan: "monthly", upsell: null });
      }
    }, true);
  }
  function init() {
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); return; }
    checkRoute();
    wireGuideAcademy();
    window.addEventListener("popstate", checkRoute);
    // The SPA can change the visible page without a navigation event.
    setInterval(checkRoute, 800);
  }
  init();
})();
