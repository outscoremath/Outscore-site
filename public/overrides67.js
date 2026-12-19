/* overrides67.js — Dec 18, 2026.
   Owner-dictated (requested as "overrides65"; that number was already taken by the
   corrected stack-labels layer, so this layer is overrides67):
   1. Add a "Pick your target math score" pick-list (0–800, steps of 10, required)
      to the free two-page summary CLAIM form and to the ASSESSMENT start form,
      after each form's test-date picker and before its submit button. The chosen
      value is sent with the submission (submitLead kind "sheet"; submitAssessment)
      so it shows in the owner dashboard.
   2. Direct-open URLs: https://outscoremath.com/?claim=1 opens the claim form;
      https://outscoremath.com/?assess=1 opens the assessment form. (#claim and
      #assess are accepted as aliases.)
   Server side (already committed on main): migration 0010 adds a target_score
   column to leads and assessment_results; server-src/schema.ts and
   server-src/actions.ts accept, store and return targetScore; owner-dashboard.html
   shows it in the Recent leads list (" | target <score>").
   New layer only; earlier layers are untouched. Revert: delete this file and
   remove its <script> tag from public/index.html. */
(function () {
  "use strict";
  var SHEET_KEY = "os67-sheet-target-score";
  var ASSESS_KEY = "os67-assessment-target-score";
  var memSheet = null, memAssess = null;
  try { memSheet = localStorage.getItem(SHEET_KEY); memAssess = localStorage.getItem(ASSESS_KEY); } catch (e) {}
  window.__os67Found = 0; window.__os67Builds = 0;
  function saveScore(key, val) {
    if (key === SHEET_KEY) memSheet = val; else memAssess = val;
    try { if (val) localStorage.setItem(key, String(val)); else localStorage.removeItem(key); } catch (e) {}
  }
  function scoreSelect(kind) {
    return document.getElementById(kind === "sheet" ? "os67-sheet-score" : "os67-assess-score");
  }
  function readScore(kind) {
    var sel = scoreSelect(kind);
    if (sel && sel.value) return sel.value;
    var mem = kind === "sheet" ? memSheet : memAssess;
    if (mem) return mem;
    try { return localStorage.getItem(kind === "sheet" ? SHEET_KEY : ASSESS_KEY); } catch (e) { return null; }
  }
  function findButton(text) {
    var els = document.querySelectorAll("button, a, [role='button'], input[type='submit']");
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].textContent || els[i].value || "").trim();
      if (t && t.indexOf(text) !== -1) return els[i];
    }
    return null;
  }
  function findDateSelect(btn) {
    var form = btn.closest ? btn.closest("form") : null;
    if (form) {
      var sels = form.querySelectorAll("select");
      for (var i = 0; i < sels.length; i++) if (!sels[i].hasAttribute("data-os67-score")) return sels[i];
      return null;
    }
    var node = btn.parentElement;
    while (node && node !== document.body) {
      if (node.querySelectorAll) {
        var s2 = node.querySelectorAll("select");
        for (var j = 0; j < s2.length; j++) if (!s2[j].hasAttribute("data-os67-score")) return s2[j];
      }
      node = node.parentElement;
    }
    return null;
  }
  function buildScoreSelect(kind, dateSel) {
    var sel = document.createElement("select");
    sel.id = kind === "sheet" ? "os67-sheet-score" : "os67-assess-score";
    sel.name = "targetScore";
    sel.setAttribute("data-os67-score", kind);
    sel.setAttribute("aria-label", "Pick your target math score");
    sel.required = true;
    if (dateSel) {
      try { if (dateSel.className) sel.className = dateSel.className; } catch (e) {}
      try { sel.style.cssText = dateSel.style.cssText || ""; } catch (e) {}
    }
    var ph = document.createElement("option");
    ph.value = ""; ph.textContent = "Pick your target math score";
    sel.appendChild(ph);
    for (var v = 0; v <= 800; v += 10) {
      var o = document.createElement("option");
      o.value = String(v); o.textContent = String(v);
      sel.appendChild(o);
    }
    var prev = readScore(kind);
    if (prev) { try { sel.value = prev; } catch (e) {} }
    sel.addEventListener("change", function () {
      if (sel.value) saveScore(kind === "sheet" ? SHEET_KEY : ASSESS_KEY, sel.value);
    });
    return sel;
  }
  function buildField(kind, dateSel) {
    var wrap = document.createElement("div");
    wrap.setAttribute("data-os67-field", kind);
    wrap.style.margin = "10px 0";
    var lab = document.createElement("label");
    lab.textContent = "Pick your target math score";
    lab.setAttribute("for", kind === "sheet" ? "os67-sheet-score" : "os67-assess-score");
    var dateLab = null;
    try { if (dateSel.labels && dateSel.labels.length) dateLab = dateSel.labels[0]; } catch (e) {}
    if (dateLab) {
      try { if (dateLab.className) lab.className = dateLab.className; } catch (e) {}
      try { lab.style.cssText = dateLab.style.cssText || ""; } catch (e) {}
    }
    wrap.appendChild(lab);
    var sel = buildScoreSelect(kind, dateSel);
    wrap.appendChild(sel);
    var hid = document.createElement("input");
    hid.type = "hidden"; hid.name = "targetScore";
    hid.setAttribute("data-os67-hidden", kind);
    wrap.appendChild(hid);
    var sync = function () { hid.value = sel.value || ""; };
    sel.addEventListener("change", sync);
    sync();
    return wrap;
  }
  function anchorAfter(sel) {
    var p = sel.parentElement;
    if (!p) return sel;
    var others = 0;
    for (var i = 0; i < p.children.length; i++) if (p.children[i] !== sel) others++;
    if (others === 0) return p;
    return sel;
  }
  function ensureField(kind, btnText) {
    if (document.querySelector('[data-os67-field="' + kind + '"]')) return true;
    var btn = findButton(btnText);
    if (!btn) return false;
    var dateSel = findDateSelect(btn);
    if (!dateSel) return false;
    var field = buildField(kind, dateSel);
    var after = anchorAfter(dateSel);
    if (!after.parentNode) return false;
    after.parentNode.insertBefore(field, after.nextSibling);
    window.__os67Builds++;
    return true;
  }
  function guardForm(kind, btnText) {
    var btn = findButton(btnText);
    if (!btn) return;
    if (!btn.getAttribute("data-os67-guarded")) {
      btn.setAttribute("data-os67-guarded", "1");
      btn.addEventListener("click", function (ev) {
        var v = readScore(kind);
        if (!v) {
          var dateSel = findDateSelect(btn);
          if (dateSel && dateSel.value) {
            ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
            alert("Please pick your target math score first.");
            var s = scoreSelect(kind);
            if (s) s.focus();
          }
        } else {
          saveScore(kind === "sheet" ? SHEET_KEY : ASSESS_KEY, v);
        }
      }, true);
    }
    var form = btn.closest ? btn.closest("form") : null;
    if (form && !form.getAttribute("data-os67-submit-guarded")) {
      form.setAttribute("data-os67-submit-guarded", "1");
      form.addEventListener("submit", function (ev) {
        var dateSel = form.querySelector("select:not([data-os67-score])");
        if (dateSel && !dateSel.value) {
          ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
          alert("Please pick the test date first.");
          dateSel.focus();
          return;
        }
        var v = readScore(kind);
        if (!v) {
          ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
          alert("Please pick your target math score first.");
          var s = scoreSelect(kind);
          if (s) s.focus();
        }
      }, true);
    }
  }
  function wrapFetch() {
    if (window.__os67FetchWrapped) return;
    if (!window.fetch) return;
    window.__os67FetchWrapped = true;
    var orig = window.fetch;
    window.fetch = function (input, init) {
      var injectedAssess = false;
      try {
        var url = typeof input === "string" ? input : (input && input.url) || "";
        var body = init && init.body;
        if (url.indexOf("/actions") !== -1 && typeof body === "string" && body.indexOf("targetScore") === -1) {
          var parsed = JSON.parse(body);
          if (parsed && parsed.args) {
            if (parsed.action === "submitLead" && parsed.args.kind === "sheet") {
              var sv = readScore("sheet");
              if (sv) parsed.args.targetScore = Number(sv);
            } else if (parsed.action === "submitAssessment" || parsed.action === "submitAssessmentResult" || parsed.args.missedRules) {
              var av = readScore("assess");
              if (av) { parsed.args.targetScore = Number(av); injectedAssess = true; }
            }
            if (parsed.args.targetScore != null) {
              var nb = JSON.stringify(parsed);
              if (init) init = Object.assign({}, init, { body: nb });
              else init = { method: "POST", headers: { "Content-Type": "application/json" }, body: nb };
            }
          }
        }
      } catch (e) {}
      var p = orig.call(this, input, init);
      if (injectedAssess && p && p.then) {
        p.then(function (res) {
          try {
            var c = res.clone();
            c.json().then(function (j) {
              if (j && !j.error) { memAssess = null; try { localStorage.removeItem(ASSESS_KEY); } catch (e) {} }
            }).catch(function () {});
          } catch (e) {}
        }).catch(function () {});
      }
      return p;
    };
  }
  var directDone = { claim: false, assess: false };
  function tryDirectOpen() {
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) {}
    var hash = location.hash || "";
    var wantClaim = (q && q.get("claim") === "1") || hash === "#claim";
    var wantAssess = (q && q.get("assess") === "1") || hash === "#assess";
    if (wantClaim && !directDone.claim) {
      var claimBtn = null;
      var els = document.querySelectorAll("button, a");
      for (var i = 0; i < els.length; i++) {
        var t = (els[i].textContent || "").trim();
        if (t.indexOf("Claim your free two-page summary") !== -1) { claimBtn = els[i]; break; }
      }
      if (claimBtn) { claimBtn.click(); directDone.claim = true; }
    }
    if (wantAssess && !directDone.assess) {
      var beginBtn = findButton("Begin the 22 questions");
      if (beginBtn) {
        var form = beginBtn.closest ? beginBtn.closest("form") : null;
        var scope = form || beginBtn.parentElement;
        if (scope) {
          try { if (scope.scrollIntoView) scope.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
          var nameInput = scope.querySelector("input");
          if (nameInput) { try { nameInput.focus(); } catch (e) {} }
          directDone.assess = true;
        }
      }
    }
  }
  function tick() {
    try { wrapFetch(); } catch (e) {}
    try { ensureField("sheet", "Send me the free sheet"); } catch (e) {}
    try { ensureField("assess", "Begin the 22 questions"); } catch (e) {}
    try { guardForm("sheet", "Send me the free sheet"); } catch (e) {}
    try { guardForm("assess", "Begin the 22 questions"); } catch (e) {}
    try { tryDirectOpen(); } catch (e) {}
    try { window.__os67Found = document.querySelectorAll("[data-os67-field]").length; } catch (e) {}
  }
  tick();
  setInterval(tick, 1000);
  try {
    var mo = new MutationObserver(function () {
      if (mo._t) return;
      mo._t = setTimeout(function () { mo._t = null; tick(); }, 250);
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();
