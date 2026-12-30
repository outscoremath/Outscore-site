/* fold.js — OutScore Math clean fold build, Dec 19, 2026.
   All client behavior for the folded site in one file: router (/, /guide,
   /join, /privacy, /terms — legal views added Dec 19, 2026 from the
   owner-approved draft, sample only until the owner approves it —
   and /desmos-course, the unlisted Desmos course page restored
   Dec 19, 2026 from the pre-fold overrides36.js),
   /checkout/success), stack + FAQ accordions, claim form, the
   22-question assessment (restore / run / score / results), join capture,
   account + cart, and the checkout modal. Every server call uses the exact
   wire format of the previous build: POST /actions {action, args}. */
(function () {
  "use strict";

  /* ---------------- helpers ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function postAction(name, args) {
    var payload = { action: name, args: args || {} };
    return fetch("/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); })
      .then(function (j) { return (j && j.data) ? j.data : j; })
      .catch(function (e) { return { ok: false, error: "network error", message: String(e && e.message || e) }; });
  }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(d) { return MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function fmtUSD(cents) { return "$" + (cents / 100).toFixed(0); }
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------------- analytics beacon (replicates overrides34) ---------------- */
  (function beacon() {
    try {
      function getId(key, store) {
        var v = null;
        try { v = store.getItem(key); } catch (e) {}
        if (!v) {
          v = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
          try { store.setItem(key, v); } catch (e) {}
        }
        return v;
      }
      var visitorId = getId("os_visitor_id", window.localStorage);
      var sessionId = getId("os_session_id", window.sessionStorage);
      function send(event, label, value) {
        var payload = JSON.stringify({ action: "recordAnalyticsEvent", args: { visitorId: visitorId, sessionId: sessionId, event: event, path: window.location.pathname || "/", label: label || undefined, value: value == null ? undefined : value } });
        if (navigator.sendBeacon) { navigator.sendBeacon("/actions", new Blob([payload], { type: "application/json" })); return; }
        fetch("/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(function () {});
        if (typeof window.gtag === "function") { try { window.gtag("event", event, { event_label: label || "" }); } catch (e) {} }
      }
      send("pageview");
      document.addEventListener("click", function (e) {
        var t = e.target && e.target.closest ? e.target.closest("a, button, [role='button'], input[type='submit']") : null;
        if (!t) return;
        var label = (t.getAttribute("aria-label") || t.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
        if (label) send("click", label);
      });
      document.addEventListener("submit", function (e) {
        var f = e.target;
        var label = f && f.id === "assess-form" ? "assessment submit" : (f ? (f.getAttribute("aria-label") || f.id || "form submit") : "form submit");
        send("submit", label);
      });
      setTimeout(function () { send("engagement-30s", null, 30); }, 30000);
    } catch (e) {}
  })();

  /* ---------------- router ---------------- */
  var path = window.location.pathname;
  var isGuide = path === "/guide" || path === "/guide/";
  var isJoin = path === "/join" || path === "/join/";
  var isPrivacy = path === "/privacy" || path === "/privacy/";
  var isTerms = path === "/terms" || path === "/terms/";
  var isRefund = path === "/refund-policy" || path === "/refund-policy/";
  var isDesmos = path === "/desmos-course" || path === "/desmos-course/";
  /* Per-view SEO meta (Dec 19, 2026): the static <head> carries the
     homepage title/description; each view swaps in its own description
     alongside its document.title. Text is built only from the settled,
     on-page facts for that view — no free-period mention, no guarantees. */
  var HOME_TITLE = "Math SAT Prep — OutScore Math Academy | Free Math SAT Assessment";
  var META_DESCS = {
    home: "Self-paced Math SAT prep: 59 concepts on video, 2,000+ practice questions with step-by-step solutions, and a free Math SAT assessment. Plans from $49/month.",
    guide: "The Complete Math SAT PDF Guide — all 59 concepts explained step by step, 254 worked examples, 323 practice questions with step-by-step solutions. $37 one-time.",
    join: "Join OutScore Math Academy — self-paced Math SAT prep: 59 concepts on video, 2,000+ practice questions with step-by-step solutions. Plans from $49/month.",
    desmos: "Learn Math SAT with Desmos, the calculator built into the test: every button from absolute zero, word problems as graphs, hardest questions step by step. $19 one-time."
  };
  function setMetaDesc(text) {
    var m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", text);
  }
  function showView() {
    var home = $("#view-home"), guide = $("#view-guide"), join = $("#view-join");
    var privacy = $("#view-privacy"), terms = $("#view-terms"), desmos = $("#view-desmos");
    var refund = $("#view-refund");
    if (refund) refund.hidden = true;
    if (isGuide) {
      home.hidden = true; join.hidden = true; privacy.hidden = true; terms.hidden = true; desmos.hidden = true; guide.hidden = false;
      document.title = "The Complete Math SAT PDF Guide — OutScore Math Academy";
      setMetaDesc(META_DESCS.guide);
    } else if (isJoin) {
      home.hidden = true; guide.hidden = true; privacy.hidden = true; terms.hidden = true; desmos.hidden = true; join.hidden = false;
      document.title = "Join — OutScore Math";
      setMetaDesc(META_DESCS.join);
    } else if (isPrivacy) {
      home.hidden = true; guide.hidden = true; join.hidden = true; terms.hidden = true; desmos.hidden = true; privacy.hidden = false;
      document.title = "Privacy Policy — OutScore Math Academy";
    } else if (isTerms) {
      home.hidden = true; guide.hidden = true; join.hidden = true; privacy.hidden = true; desmos.hidden = true; terms.hidden = false;
      document.title = "Terms of Use — OutScore Math Academy";
    } else if (isRefund) {
      home.hidden = true; guide.hidden = true; join.hidden = true; privacy.hidden = true; terms.hidden = true; desmos.hidden = true; refund.hidden = false;
      document.title = "Refund Policy — OutScore Math Academy";
    } else if (isDesmos) {
      home.hidden = true; guide.hidden = true; join.hidden = true; privacy.hidden = true; terms.hidden = true; desmos.hidden = false;
      document.title = "Desmos Course — OutScore Math";
      setMetaDesc(META_DESCS.desmos);
    } else {
      guide.hidden = true; join.hidden = true; privacy.hidden = true; terms.hidden = true; desmos.hidden = true; home.hidden = false;
      document.title = HOME_TITLE;
      setMetaDesc(META_DESCS.home);
    }
    if (isGuide || isJoin || isPrivacy || isTerms || isRefund || isDesmos) {
      // Section links must lead back to the homepage from the sub-pages.
      $$(".main-nav a").forEach(function (a) {
        var h = a.getAttribute("href");
        if (h && h.charAt(0) === "#") a.setAttribute("href", "/" + h);
      });
      var brand = $(".brand");
      if (brand) brand.setAttribute("href", "/");
    }
  }

  /* ---------------- accordions (stack + FAQ) ---------------- */
  function wireAccordions() {
    $$(".stack-head").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".stack-item");
        var open = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.querySelector(".chev").textContent = open ? "▴" : "▾";
      });
    });
    $$(".faq-q").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        var open = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.querySelector(".pm").textContent = open ? "−" : "+";
      });
    });
  }

  /* ---------------- shared form helpers ---------------- */
  function showErr(id, msg) { var b = $(id); if (b) { b.textContent = msg; b.classList.add("show"); } }
  function hideErr(id) { var b = $(id); if (b) { b.textContent = ""; b.classList.remove("show"); } }
  function validPerson(name, email, phone) {
    if (!name) return "Please add a name so we know who this is for.";
    if (!EMAIL_RE.test(email)) return "Please enter a valid email address.";
    if (phone.replace(/\D/g, "").length < 7) return "Please add a valid phone number — at least 7 digits.";
    return null;
  }

  /* ---------------- claim form ---------------- */
  function wireClaim() {
    var form = $("#claim-form");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      hideErr("#claim-err");
      var name = $("#c-name").value.trim(), email = $("#c-email").value.trim(), phone = $("#c-phone").value.trim();
      var testDate = $("#c-date").value, target = $("#c-target").value || "800"; // Dec 23, 2026 (owner standing rule): target defaults to 800 if somehow unset — every target picker on the site pre-selects 800 and an empty target is saved as 800 (server defaults it too, in actions.ts).
      var bad = validPerson(name, email, phone);
      if (bad) { showErr("#claim-err", bad); return; }
      if (!testDate) { showErr("#claim-err", "Please pick the test date."); return; }
      if (!target) { showErr("#claim-err", "Please pick your target math score."); return; }
      var btn = form.querySelector("button[type='submit']");
      btn.disabled = true;
      postAction("submitLead", { kind: "sheet", name: name, email: email, phone: phone, testDate: testDate, targetScore: parseInt(target, 10) }).then(function (res) {
        btn.disabled = false;
        if (!res || res.ok === false) { showErr("#claim-err", "We couldn't save your claim just now — please try again."); return; }
        $("#claim-ok").classList.add("show");
        $("#claim-download").classList.add("show");
        form.hidden = true;
      });
    });
  }

  /* ---------------- assessment ---------------- */
  var A = null; // {name,email,phone,testDate,targetScore,answers[],current,restored}
  function domainIndex(c) {
    if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 31].indexOf(c) !== -1) return 0;
    if ((c >= 11 && c <= 30) || c === 57 || c === 58) return 1;
    if ((c >= 44 && c <= 56) || c === 59) return 2;
    return 3;
  }
  var CHECK_NOTE = "This concept travels with a concept on the same missed question, so it hasn't been proven either — on the real test they show up together. Check it too.";
  function scoreAssessment(answers) {
    var Q = window.OS_ASSESSMENT.questions, TITLES = window.OS_ASSESSMENT.titles;
    var groups = [], score = 0;
    Q.forEach(function (q, m) {
      var x = answers[m];
      if (x === q.correct) { score += 1; return; }
      if (x === null || x === undefined) return;
      var h = q.diag[x];
      if (!h) return;
      var items = h.concepts.map(function (c) { return { concept: c, kind: "focus", diagnosis: h.text }; });
      if (!h.noAlso) {
        var extra = {};
        if (q.alsoRest) { q.cluster.forEach(function (f) { if (h.concepts.indexOf(f) === -1) extra[f] = 1; }); }
        (q.alsoAlways || []).forEach(function (f) { if (h.concepts.indexOf(f) === -1) extra[f] = 1; });
        var sorted = Object.keys(extra).map(Number).sort(function (a, b) { return domainIndex(a) - domainIndex(b) || a - b; });
        sorted.forEach(function (f) { items.push({ concept: f, kind: "check", diagnosis: CHECK_NOTE }); });
      }
      var concepts = items.map(function (i) { return i.concept; });
      var first = concepts.reduce(function (best, c) { return (domainIndex(c) < domainIndex(best) || (domainIndex(c) === domainIndex(best) && c < best)) ? c : best; }, concepts[0] !== undefined ? concepts[0] : 56);
      groups.push({ key: [domainIndex(first), first], items: items });
    });
    groups.sort(function (a, b) { return a.key[0] - b.key[0] || a.key[1] - b.key[1]; });
    var byConcept = {}, order = {}, seq = 0;
    groups.forEach(function (g) { g.items.forEach(function (it) {
      var cur = byConcept[it.concept];
      if (!cur || (cur.kind === "check" && it.kind === "focus")) byConcept[it.concept] = it;
      if (!(it.concept in order)) { /* keep first-seen order below */ }
    }); });
    groups.forEach(function (g) { g.items.forEach(function (it) { if (order[it.concept] === undefined) order[it.concept] = seq++; }); });
    var fixList = Object.keys(byConcept).map(function (k) { return byConcept[k]; })
      .sort(function (a, b) { return (order[a.concept] || 0) - (order[b.concept] || 0); });
    var inFix = {};
    fixList.forEach(function (f) { inFix[f.concept] = 1; });
    var solid = Object.keys(TITLES).map(Number).filter(function (c) { return !inFix[c]; });
    return { score: score, fixList: fixList, solid: solid };
  }
  function bandLabel(score) {
    if (score >= 17) return "The foundations are solid.";
    if (score >= 13) return "Close — with named gaps.";
    if (score >= 8) return "Real gaps in the core concepts.";
    return "Start with the foundations.";
  }
  // Score presentation (owner ruling, Dec 27, 2026 — audit Q6): results show
  // ONLY a score out of 800 with a predicted range — never the raw count.
  // Mirrors scaledEstimate/predictedRange in server-src/actions.ts exactly;
  // presentation only, the raw score itself is unchanged.
  function scaledEstimate(raw) {
    return Math.min(800, Math.max(200, Math.round((200 + (raw / 22) * 600) / 10) * 10));
  }
  function predictedRange(raw) {
    var s = scaledEstimate(raw);
    return [Math.max(200, s - 40), Math.min(800, s + 40)];
  }
  function bandDetail(score) {
    if (score >= 17) return "These questions were built at the hard end — if the traps mostly didn't catch them, what's left is polish, speed, and the harder concepts further down the list of 59.";
    if (score >= 13) return "A small number of specific concepts are costing questions. They're listed below, and every one is fixable.";
    if (score >= 8) return "The misses aren't random — they cluster in the concepts the test asks about most. That's actually good news: the fix list is short and ordered.";
    return "The test's basic moves aren't automatic yet, so harder questions never get a fair chance. We start at the start — that's what the order of the 59 concepts is for.";
  }
  var saveTimer = null;
  function saveProgress(immediate) {
    if (!A) return;
    var payload = { name: A.name, email: A.email, phone: A.phone, testDate: A.testDate, answers: A.answers, current: A.current };
    if (immediate) { postAction("saveAssessmentProgress", payload); return; }
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () { postAction("saveAssessmentProgress", payload); }, 700);
  }
  function renderQuestion() {
    var Q = window.OS_ASSESSMENT.questions;
    var runner = $("#assess-runner");
    var i = A.current, q = Q[i];
    var answered = A.answers.filter(function (x) { return x !== null && x !== undefined; }).length;
    var html = "";
    if (A.restored) {
      html += '<div class="welcome-back">Welcome back — your saved progress is restored. You\'re on question ' + (i + 1) + ' of 22, with ' + answered + ' answered so far.</div>';
      A.restored = false;
    }
    html += '<p class="q-head">Question ' + (i + 1) + ' of 22 · Topic: ' + esc(q.topic) + '</p>';
    html += '<p class="q-progress">' + answered + ' of 22 answered · Progress saves automatically as you go — pause anytime and come back with the same email.</p>';
    if (q.exhibit && window.OS_ASSESSMENT.exhibits[q.exhibit]) {
      html += '<figure class="q-exhibit">' + window.OS_ASSESSMENT.exhibits[q.exhibit] + '</figure>';
    }
    html += '<p class="q-prompt">' + esc(q.prompt) + '</p>';
    html += '<div class="opts" role="radiogroup" aria-label="Answer choices">';
    q.options.forEach(function (opt, oi) {
      html += '<button type="button" class="opt" role="radio" aria-checked="' + (A.answers[i] === oi ? "true" : "false") + '" data-opt="' + oi + '"><span class="letter">' + "ABCD"[oi] + '.</span><span>' + esc(opt) + '</span></button>';
    });
    html += '</div>';
    html += '<div class="q-nav">';
    if (i > 0) html += '<button type="button" class="btn-ghost" id="q-back">Back</button>';
    if (i < Q.length - 1) {
      html += '<button type="button" class="btn-primary" id="q-next" style="margin-top:0">Next question</button>';
    } else {
      var allAnswered = A.answers.every(function (x) { return x !== null && x !== undefined; });
      html += '<button type="button" class="btn-primary" id="q-finish" style="margin-top:0" ' + (allAnswered ? "" : "disabled") + '>See my full analysis</button>';
    }
    html += '<button type="button" class="btn-ghost" id="q-pause">Pause — save &amp; come back later</button>';
    html += '</div>';
    if (A.answers[i] === null || A.answers[i] === undefined) {
      html += '<p class="q-hint">Pick an answer to continue — a guess tells us more than a blank.</p>';
    }
    if (i === Q.length - 1 && A.answers.some(function (x) { return x === null || x === undefined; })) {
      html += '<p class="q-hint">Some questions are still unanswered — use Back to reach them. The full analysis needs all 22.</p>';
    }
    html += '<div class="form-err" id="runner-err" role="alert"></div>';
    runner.innerHTML = html;
    $$(".opt", runner).forEach(function (b) {
      b.addEventListener("click", function () {
        A.answers[i] = parseInt(b.getAttribute("data-opt"), 10);
        saveProgress(false);
        renderQuestion();
      });
    });
    var back = $("#q-back"), next = $("#q-next"), fin = $("#q-finish"), pause = $("#q-pause");
    if (back) back.addEventListener("click", function () { A.current = Math.max(0, A.current - 1); saveProgress(false); renderQuestion(); });
    if (next) next.addEventListener("click", function () { A.current = Math.min(21, A.current + 1); saveProgress(false); renderQuestion(); });
    if (pause) pause.addEventListener("click", function () {
      saveProgress(true);
      $("#assess-runner").hidden = true;
      $("#assess-start-box").hidden = false;
      $("#assessment").scrollIntoView();
    });
    if (fin) fin.addEventListener("click", submitResults);
  }
  function submitResults() {
    var E = scoreAssessment(A.answers);
    var payload = { name: A.name, email: A.email, phone: A.phone, testDate: A.testDate, score: E.score, missedRules: E.fixList.map(function (f) { return f.concept; }), fixList: E.fixList };
    if (A.targetScore) payload.targetScore = A.targetScore;
    postAction("submitAssessment", payload).then(function (res) {
      if (!res || res.ok === false) {
        showErr("#runner-err", (res && (res.message || res.error)) || "We couldn't save your result — your answers are still on screen.");
        return;
      }
      renderResults(E);
    });
  }
  function renderResults(E) {
    var TITLES = window.OS_ASSESSMENT.titles;
    $("#assess-runner").hidden = true;
    var box = $("#assess-results");
    var html = '<p class="r-eyebrow">Your full comprehensive concept analysis</p>';
    html += '<h3 class="r-score">Estimated score: ' + scaledEstimate(E.score) + ' out of 800 — ' + esc(bandLabel(E.score)) + '</h3>';
    html += '<p>Your predicted score range: ' + predictedRange(E.score)[0] + '–' + predictedRange(E.score)[1] + ' on the Math SAT, estimated from how these hard questions went.</p>';
    html += '<p>' + esc(A.name ? A.name + ", your" : "Your") + ' complete analysis — covering all 59 concepts — is on its way to ' + esc(A.email || "your inbox") + ', together with your predicted score range and the free two-page concept summary — every formula that matters, like a cheat sheet to study beside.</p>';
    html += '<p>' + esc(bandDetail(E.score)) + '</p>';
    if (E.fixList.length === 0) {
      html += '<div class="all-solid">None of the traps caught you — every one of the 59 concepts came back solid on this check. What\'s left is polish, speed, and going deeper: the full summary attached to your email is the map.</div>';
    } else {
      html += '<h4 style="margin:20px 0 0;font-size:17px">Concepts to focus on — in the order to fix them</h4>';
      html += '<p style="font-size:14.5px;color:var(--dim);margin:5px 0 0">So study time goes only to what\'s actually needed — no wasted time. Entries marked “check this one too” travel with a missed concept on the same question, so they haven\'t been proven either.</p>';
      E.fixList.forEach(function (f, idx) {
        html += '<div class="fix-item"><p class="f-title">' + (idx + 1) + '. Concept ' + f.concept + ' — ' + esc(TITLES[f.concept] || "") + (f.kind === "check" ? '<span class="check-badge">same question — check this one too</span>' : '') + '</p><p class="f-diag">' + esc(f.diagnosis) + '</p></div>';
      });
    }
    html += '<details class="solid"><summary>Concepts that came back solid — ' + E.solid.length + ' of the 59</summary>';
    if (E.solid.length === 0) {
      html += '<p style="font-size:14.5px;color:var(--dim)">None of the 59 came back fully solid this time — that\'s what the fix list above is for, and it is ordered so the highest-value concepts come first.</p>';
    } else {
      html += '<ul>' + E.solid.map(function (c) { return '<li>Concept ' + c + ' — ' + esc(TITLES[c] || "") + '</li>'; }).join("") + '</ul>';
    }
    html += '</details>';
    html += '<p style="font-size:14.5px;color:var(--dim)">This check names the concepts it can prove something about — all 59 of them. A few rest on a single step inside one question rather than a trap of their own; on your list those are marked “check this one too.”</p>';
    html += '<p style="font-size:14.5px;color:var(--dim)">This was 22 questions — the hard versions. It doesn\'t measure everything — it finds the leaks that cost the most, first.</p>';
    html += '<div class="next-step"><p class="ns-title">Your next step — all free</p><p class="ns-body">Your email carries this same full analysis and your predicted score range, with the free two-page concept summary attached — every formula that matters. Work the fix list one concept at a time, in order. Follow us on social media for free videos every day.</p><a class="btn-bright" href="#free">Get the free concept summary</a></div>';
    box.innerHTML = html;
    box.hidden = false;
    box.scrollIntoView();
  }
  function wireAssessment() {
    var form = $("#assess-form");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      hideErr("#assess-err");
      var name = $("#a-name").value.trim(), email = $("#a-email").value.trim(), phone = $("#a-phone").value.trim();
      var testDate = $("#a-date").value, target = $("#a-target").value || "800";
      if (!name) { showErr("#assess-err", "Add a name first — the analysis is addressed to them."); return; }
      var bad = validPerson(name, email, phone);
      if (bad) { showErr("#assess-err", bad); return; }
      if (!testDate) { showErr("#assess-err", "Please pick the SAT test date."); return; }
      if (!target) { showErr("#assess-err", "Please pick your target math score."); return; }
      var btn = form.querySelector("button[type='submit']");
      btn.disabled = true;
      postAction("getAssessmentProgress", { email: email }).then(function (res) {
        btn.disabled = false;
        var answers = [], current = 0, restored = false;
        if (res && res.found && Array.isArray(res.answers) && res.answers.some(function (x) { return x !== null && x !== undefined; })) {
          answers = res.answers.slice(0, 22);
          while (answers.length < 22) answers.push(null);
          current = Math.min(21, Math.max(0, res.current || 0));
          restored = true;
        } else {
          for (var i = 0; i < 22; i++) answers.push(null);
        }
        A = { name: name, email: email, phone: phone, testDate: testDate, targetScore: parseInt(target, 10), answers: answers, current: current, restored: restored };
        $("#assess-start-box").hidden = true;
        $("#assess-results").hidden = true;
        var runner = $("#assess-runner");
        runner.hidden = false;
        renderQuestion();
        runner.scrollIntoView();
      });
    });
  }

  /* ---------------- join page ---------------- */
  /* Plan-row format (owner ruling Dec 27, 2026, 12:37 AM): premium
     pattern — the period is stated ONCE, in the plan name; the bold
     first line is name + total price; a small muted second line (sub)
     carries the per-month equivalent and the savings vs monthly.
     Renewal terms live only in the "You pay $X today…" sentence under
     the Pay button. Supersedes the Dec 26 "every" wording on these
     rows, which repeated the period twice per line. */
  /* Naming pass (owner ruling Dec 30, 2026): the plans carry names —
     Kick Start / Momentum / Locked In — shown name-first with the plan
     length underneath (UWorld style). The old "per month" subline under
     the monthly plan is gone (it only repeated the period); Momentum and
     Locked In keep their ≈$/month · Save lines after the length.
     "Best value" rides on Locked In only. Prices unchanged.
     Update (owner ruling Dec 30, 2026, ~4:58 AM): a fourth plan joins —
     All In, $299 every 12 months (≈ $25/month · Save 49%) — and
     "Best value" moves to All In, the cheapest per month.
     Badge split (owner ruling Dec 30, 2026, ~5:04 AM): Locked In — the
     pre-selected default — carries "Recommended"; All In keeps
     "Best value". One badge each, two different true claims. */
  var JOIN_PLANS = [
    { key: "monthly", label: "Kick Start", price: "$49", sub: "Monthly", detail: "$49 every month" },
    { key: "quarterly", label: "Momentum", price: "$119", sub: "Every 3 months · ≈ $40/month · Save 19%", detail: "$119 every 3 months" },
    { key: "semiannual", label: "Locked In", price: "$199", sub: "Every 6 months · ≈ $33/month · Save 32%", detail: "$199 every 6 months", badge: "Recommended" },
    /* Annual plan: hidden Dec 20, 2026 (owner ruling) at $199; UNHIDDEN and repriced Dec 30, 2026 (owner ruling, ~4:58 AM) as "All In" — $299 every 12 months, offered publicly like the others. */
    { key: "annual", label: "All In", price: "$299", sub: "Every 12 months · ≈ $25/month · Save 49%", detail: "$299 every 12 months", badge: "Best value" }
  ];
  var joinCaptured = null;
  function wireJoin() {
    var form = $("#join-form");
    if (!form) return;
    var pc = $("#join-plans");
    /* Plan selector (owner ruling Dec 20, 2026, ~10:27 AM): ONE box of
       radio rows replaces the three separate plan cards — she rejected a
       "Join the Academy" button under every plan ("you can't say join the
       academy, join the academy, join the academy"). Tap a row to pick
       that plan; Locked In ($199) starts pre-selected.
       Updated ~11:11 AM the same day (owner ruling): NO button under the
       box at all and NO popup — the checkout form is inline directly
       underneath the picker (see renderJoinCheckout below), and the
       "What you're getting" list sits underneath the form, last. */
    var picker = document.createElement("div");
    picker.className = "join-picker";
    /* Box 1 (owner ruling, Dec 20, 2026, ~11:45 AM live call): the
       "Choose your plan" heading lives INSIDE the picker box, at its
       top, above the three plan rows, so heading + options read as one
       unit. (The heading used to sit in the page markup above the box,
       with a "Your plan renews automatically..." line under it - that
       line was removed in the ~11:44 AM ruling; it duplicates the
       renewal block above Pay now.) */
    var pickerTitle = document.createElement("h2");
    pickerTitle.className = "join-picker-title";
    pickerTitle.textContent = "Choose your plan";
    picker.appendChild(pickerTitle);
    var selectedPlan = null;
    function selectPlan(key) {
      selectedPlan = key;
      var rows = picker.querySelectorAll(".join-plan-row");
      for (var i = 0; i < rows.length; i++) {
        var on = rows[i].getAttribute("data-plan") === key;
        if (on) rows[i].classList.add("selected"); else rows[i].classList.remove("selected");
        rows[i].querySelector("input[type='radio']").checked = on;
      }
      if (typeof renderJoinCheckout === "function") renderJoinCheckout(true);
    }
    JOIN_PLANS.forEach(function (p) {
      if (p.hidden) return;
      var row = document.createElement("label");
      row.className = "join-plan-row";
      row.setAttribute("data-plan", p.key);
      row.innerHTML = '<input type="radio" name="join-plan" value="' + esc(p.key) + '" /><span class="jpr-circle" aria-hidden="true"></span><span class="jpr-text"><span class="jpr-main">' + esc(p.label) + ' — ' + esc(p.price) + (p.badge ? '<span class="jpr-badge">' + esc(p.badge) + '</span>' : '') + '</span><span class="jpr-sub">' + esc(p.sub) + '</span></span>';
      row.addEventListener("click", function () { selectPlan(p.key); });
      row.querySelector("input[type='radio']").addEventListener("change", function () { selectPlan(p.key); });
      picker.appendChild(row);
    });
    /* Dec 26, 2026 (owner ruling, late night): the Academy join view's
       Checkout buttons land here with ?plan=<key> (monthly / quarterly /
       semiannual) so the plan the visitor picked in the Academy is the
       plan selected here. No or invalid param keeps the standing
       default: semiannual (Locked In, $199) pre-selected. */
    var initialPlan = "semiannual";
    try {
      var planParam = new URLSearchParams(window.location.search).get("plan");
      JOIN_PLANS.forEach(function (p) { if (!p.hidden && p.key === planParam) initialPlan = p.key; });
    } catch (e) { /* keep the default */ }
    selectPlan(initialPlan);
    pc.appendChild(picker);
    /* Inline checkout (owner rulings Dec 20, 2026, ~11:10-11:11 AM): NO
       popup and NO "Join the Academy" button on /join. The checkout form
       sits directly under the picker on this same page - pick a plan,
       enter your information, pay. The button that used to open the
       checkout modal from here was removed; its original lines are
       preserved in git history and in the
       2026-12-20 pre-change snapshot.
       Updated ~11:22 AM the same day (owner ruling, after she saw the
       live form on her phone): EVERYTHING is collected on this page -
       name, email, mailing address, and the payment information itself
       through Stripe's embedded Payment Element (card data goes
       straight to Stripe, never to this site's server, and the buyer is
       NOT sent to a Stripe-hosted page). The blue "Before you pay"
       disclosure box is GONE from this form; the full disclosure now
       travels with the post-payment receipt email as fine print
       (server-src/checkout-actions.ts), and the only line left here is
       the short cancel note (cancelNoteHTML). Stripe keys are not
       connected yet: until getCheckoutConfig reports a publishable key
       and the server returns an embedded client secret, the payment
       section renders an honest placeholder in place and Pay now keeps
       the "payments are being connected - no card was charged" note. */
    var joinCo = $("#join-checkout");
    var jcStripeCfg = null;
    var jcEmbedded = null;
    function loadStripeJs() {
      return new Promise(function (resolve, reject) {
        if (window.Stripe) { resolve(); return; }
        var s = document.createElement("script");
        s.src = "https://js.stripe.com/v3";
        s.onload = function () { resolve(); };
        s.onerror = function () { reject(new Error("stripe_js_failed")); };
        document.head.appendChild(s);
      });
    }
    var renderJoinCheckout = function (keep) {
      if (!joinCo) return;
      function prev(id) { var el = keep && $(id, joinCo); return el ? el.value : null; }
      var sel = { product: "academy", plan: selectedPlan, upsell: null };
      var nameVal = prev("#jc-name") !== null ? prev("#jc-name") : (joinCaptured ? joinCaptured.name : "");
      var emailVal = prev("#jc-email") !== null ? prev("#jc-email") : (joinCaptured ? joinCaptured.email : "");
      var streetVal = prev("#jc-street") || "", cityVal = prev("#jc-city") || "", stateVal = prev("#jc-state") || "", zipVal = prev("#jc-zip") || "";
      joinCo.innerHTML =
        '<h2>Your information &amp; payment</h2>' +
        /* No plan-summary line inside this section (owner ruling, Dec
           20, 2026, ~11:42 AM live call): the plan picker directly
           above already names the plan and its price, so repeating
           "SAT Math Academy - Locked In - $199 every 6 months"
           here was redundant. The Guide/Desmos/Academy MODAL checkouts
           keep their summary line - it is their only product
           identification. */
        '<label for="jc-name">Your name</label>' +
        '<input id="jc-name" type="text" autocomplete="name" value="' + esc(nameVal) + '" />' +
        '<label for="jc-email">Email for this purchase</label>' +
        '<input id="jc-email" type="email" autocomplete="email" placeholder="you@example.com" value="' + esc(emailVal) + '" />' +
        '<label for="jc-street">Mailing address</label>' +
        '<input id="jc-street" type="text" autocomplete="street-address" placeholder="Street address" value="' + esc(streetVal) + '" />' +
        '<div class="jc-addr-row">' +
        '<span><label for="jc-city">City</label><input id="jc-city" type="text" autocomplete="address-level2" value="' + esc(cityVal) + '" /></span>' +
        '<span><label for="jc-state">State</label><input id="jc-state" type="text" autocomplete="address-level1" value="' + esc(stateVal) + '" /></span>' +
        '<span><label for="jc-zip">ZIP</label><input id="jc-zip" type="text" autocomplete="postal-code" value="' + esc(zipVal) + '" /></span>' +
        '</div>' +
        '<h3>Payment information</h3>' +
        '<div id="jc-payment-box" class="jc-payment-box"><p class="jc-payment-placeholder">Secure payment entry by Stripe will appear here once payments are connected. No card can be charged yet.</p></div>' +
        '<p style="font-size:14px;color:#5a6478">Your payment is processed securely by Stripe.</p>' +
        '<p class="cancel-note">' + cancelNoteHTML(sel) + '</p>' +
        '<button type="button" class="pay-btn" id="jc-pay">' + esc(payButtonLabel(sel)) + '</button>' +
        '<div id="jc-pay-msg"></div>';
      $("#jc-pay", joinCo).addEventListener("click", function () { submitJoinPay(sel); });
      initJoinPayment(sel);
    };
    /* Activates the on-page Stripe payment section when the keys land:
       getCheckoutConfig must report stripeConfigured + a publishable
       key; then a checkout session is created with ui_mode "embedded"
       and Stripe's embedded checkout mounts into #jc-payment-box (card
       data goes straight to Stripe; the buyer never leaves this page).
       Until then this is a no-op and the placeholder stays. */
    function initJoinPayment(sel) {
      var box = $("#jc-payment-box", joinCo);
      if (!box) return;
      postAction("getCheckoutConfig", {}).then(function (cfg) {
        jcStripeCfg = cfg;
        if (!cfg || !cfg.stripeConfigured || !cfg.publishableKey) return;
        box.innerHTML = '<p class="jc-payment-placeholder">Secure payment entry by Stripe loads with the pay button below.</p>';
      }).catch(function () {});
    }
    function submitJoinPay(sel) {
      var name = ($("#jc-name", joinCo).value || "").trim();
      var email = ($("#jc-email", joinCo).value || "").trim();
      var street = ($("#jc-street", joinCo).value || "").trim();
      var city = ($("#jc-city", joinCo).value || "").trim();
      var state = ($("#jc-state", joinCo).value || "").trim();
      var zip = ($("#jc-zip", joinCo).value || "").trim();
      var msg = $("#jc-pay-msg", joinCo);
      if (!EMAIL_RE.test(email)) { msg.innerHTML = '<div class="err-box">Enter the email for this purchase so we can link it to your account.</div>'; return; }
      if (!name || !street || !city || !state || !zip) { msg.innerHTML = '<div class="err-box">Enter your name and mailing address so we have them with your order.</div>'; return; }
      var btn = $("#jc-pay", joinCo);
      btn.disabled = true;
      btn.textContent = "Opening secure checkout\u2026";
      /* Save the mailing address with the lead data, like the other
         fields (it also rides with the checkout session below and is
         stored on the order). */
      if (joinCaptured && joinCaptured.phone) {
        postAction("submitLead", { kind: "join", name: name, email: email, phone: joinCaptured.phone, testDate: joinCaptured.testDate, grade: joinCaptured.grade, targetScore: joinCaptured.targetScore, source: "join_checkout", addressStreet: street, addressCity: city, addressState: state, addressZip: zip }).catch(function () {});
      }
      postAction("createCheckoutSession", {
        product: sel.product,
        plan: sel.plan || null,
        upsell: null,
        email: email,
        name: name,
        address_street: street,
        address_city: city,
        address_state: state,
        address_zip: zip,
        ui_mode: "embedded",
        success_url: location.origin + "/?session_id={CHECKOUT_SESSION_ID}",
        cancel_url: location.origin + "/?checkout=cancelled"
      }).then(function (res) {
        if (res && res.ok && res.client_secret && jcStripeCfg && jcStripeCfg.publishableKey) {
          loadStripeJs().then(function () {
            var box = $("#jc-payment-box", joinCo);
            box.innerHTML = "";
            jcEmbedded = window.Stripe(jcStripeCfg.publishableKey).initEmbeddedCheckout({ clientSecret: res.client_secret });
            jcEmbedded.mount(box);
            btn.disabled = false;
            btn.textContent = payButtonLabel(sel);
            msg.innerHTML = '<div class="note-box">Enter your payment information in the secure Stripe form above to finish joining.</div>';
          }).catch(function () {
            btn.disabled = false;
            btn.textContent = payButtonLabel(sel);
            msg.innerHTML = '<div class="err-box">The secure payment form could not load. Please try again.</div>';
          });
          return;
        }
        if (res && res.ok && res.url) { location.href = res.url; return; }
        btn.disabled = false;
        btn.textContent = payButtonLabel(sel);
        if (res && res.error === "stripe_not_configured") {
          msg.innerHTML = '<div class="note-box"><strong>Card payments are being connected.</strong><br>' +
            'Stripe is the payment processor, and the owner is setting up the Stripe account and test keys. ' +
            'No card was charged and no payment was taken. Your plan is saved here; ' +
            'secure Stripe checkout (cards, PayPal, Apple Pay, Google Pay and Link) opens as soon as the keys are in. ' +
            'If you already paid by another route, the owner can link your purchase from your email in the Academy Instructor view.</div>';
          return;
        }
        msg.innerHTML = '<div class="err-box">Checkout could not be opened. ' + esc((res && res.message) || (res && res.error) || "Please try again.") + '</div>';
      });
    }
    renderJoinCheckout(false);
    /* Dec 23, 2026 (owner ruling): #join-step1 is hidden in index.html —
       /join opens directly on the plan picker + this checkout (steps 3
       and 2 visible on arrival). This submit handler is kept verbatim
       for revertibility; it simply never fires while step 1 is hidden. */
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var err = $("#join-err");
      function fail(msg) { err.hidden = false; err.textContent = msg; }
      err.hidden = true;
      var name = $("#j-name").value.trim(), email = $("#j-email").value.trim(), phone = $("#j-phone").value.trim();
      var testDate = $("#j-date").value, grade = $("#j-grade").value, target = $("#j-target").value || "800";
      if (!name || !email || !phone || !testDate || !grade || !target) { fail("Please fill in every field so we can save your details."); return; }
      if (!EMAIL_RE.test(email)) { fail("Please enter a valid email address."); return; }
      var btn = form.querySelector("button[type='submit']");
      btn.disabled = true;
      postAction("submitLead", { kind: "join", name: name, email: email, phone: phone, testDate: testDate, grade: grade, targetScore: parseInt(target, 10), source: "join" }).then(function (res) {
        btn.disabled = false;
        if (!res || res.ok === false) { fail("We couldn't save your details just now — please try again."); return; }
        joinCaptured = { name: name, email: email, phone: phone, testDate: testDate, grade: grade, targetScore: parseInt(target, 10) };
        try { sessionStorage.setItem("os_join_email", email); } catch (e) {}
        $("#join-step1").hidden = true;
        $("#join-step2").hidden = false;
        $("#join-step3").hidden = false;
        renderJoinCheckout(false);
        window.scrollTo(0, 0);
      });
    });
  }

  /* ---------------- account ---------------- */
  function getAccount() {
    try { var v = localStorage.getItem("os-account"); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function setAccount(a) {
    try {
      if (a) localStorage.setItem("os-account", JSON.stringify(a)); else localStorage.removeItem("os-account");
    } catch (e) {}
    refreshAccountUI();
    refreshCartBadge();
  }
  function refreshAccountUI() {
    var dot = $("#signed-dot");
    if (dot) dot.hidden = !getAccount();
  }

  /* ---------------- cart ---------------- */
  var GUIDE_ITEM = { packageKey: "guide", packageTitle: "The Complete Math SAT PDF Guide", priceLabel: "$37 one-time", priceCents: 3700 };
  function getGuestCart() {
    try { var v = localStorage.getItem("os-guest-cart"); return v ? JSON.parse(v) : []; } catch (e) { return []; }
  }
  function setGuestCart(items) {
    try { localStorage.setItem("os-guest-cart", JSON.stringify(items)); } catch (e) {}
    refreshCartBadge();
  }
  function cartCount() {
    var a = getAccount();
    if (a && a._cartCount !== undefined) return a._cartCount;
    return getGuestCart().length;
  }
  function refreshCartBadge() {
    var badge = $("#cart-badge");
    if (!badge) return;
    var a = getAccount();
    if (a) {
      postAction("getCart", { accountId: a.id }).then(function (res) {
        var n = res && res.items ? res.items.length : 0;
        badge.textContent = n; badge.hidden = n === 0;
      });
    } else {
      var n = getGuestCart().length;
      badge.textContent = n; badge.hidden = n === 0;
    }
  }
  function addGuideToCart(done) {
    var a = getAccount();
    if (a) {
      postAction("addToCart", { accountId: a.id, packageKey: GUIDE_ITEM.packageKey, packageTitle: GUIDE_ITEM.packageTitle, priceLabel: GUIDE_ITEM.priceLabel }).then(function () { refreshCartBadge(); done && done(); });
    } else {
      var items = getGuestCart();
      if (!items.some(function (i) { return i.packageKey === GUIDE_ITEM.packageKey; })) { items.push(GUIDE_ITEM); setGuestCart(items); }
      refreshCartBadge();
      done && done();
    }
  }

  /* ---------------- dialogs ---------------- */
  var dialogRoot = null;
  function openDialog(html, label) {
    closeDialog();
    dialogRoot = $("#dialog-root");
    var ov = document.createElement("div");
    ov.className = "overlay";
    ov.innerHTML = '<div class="dialog" role="dialog" aria-modal="true" aria-label="' + esc(label || "Dialog") + '"><button type="button" class="close-x" aria-label="Close">×</button><div class="dialog-body"></div></div>';
    ov.addEventListener("click", function (ev) { if (ev.target === ov) closeDialog(); });
    $(".close-x", ov).addEventListener("click", closeDialog);
    $(".dialog-body", ov).innerHTML = html;
    dialogRoot.appendChild(ov);
    return $(".dialog-body", ov);
  }
  function closeDialog() {
    var r = $("#dialog-root");
    if (r) r.innerHTML = "";
  }

  function openAccountDialog() {
    var a = getAccount();
    if (a) {
      var body = openDialog(
        '<h2>My account</h2>' +
        '<p><strong>' + esc(a.name) + '</strong><br>' + esc(a.email) + '<br>Access: ' + esc(a.access || "Free account") + '</p>' +
        '<button type="button" class="btn-secondary" id="acct-purchases">Purchases &amp; subscription</button>' +
        '<button type="button" class="btn-secondary" id="acct-logout">Log out</button>',
        "My account");
      $("#acct-purchases", body).addEventListener("click", function () { openPurchases(a.email); });
      $("#acct-logout", body).addEventListener("click", function () { setAccount(null); closeDialog(); });
      return;
    }
    var body2 = openDialog(
      '<h2>Log in or create a free account</h2>' +
      '<p>A free account saves your cart and your purchases. It does not unlock paid content by itself.</p>' +
      '<div id="acct-msg"></div>' +
      '<label for="acct-name">Name (only for a new account)</label>' +
      '<input id="acct-name" type="text" autocomplete="name" />' +
      '<label for="acct-email">Email address</label>' +
      '<input id="acct-email" type="email" autocomplete="email" />' +
      '<label for="acct-pass">Password</label>' +
      '<div class="pass-wrap"><input id="acct-pass" type="password" autocomplete="current-password" />' +
      '<button type="button" class="pass-toggle" id="acct-pass-toggle" aria-label="Show password" title="Show password">Show</button></div>' +
      '<div style="margin-top:14px">' +
      '<button type="button" class="btn-secondary" id="acct-login">Log in</button>' +
      '<button type="button" class="btn-secondary" id="acct-create">Create free account</button>' +
      '</div>' +
      '<div style="margin-top:10px">' +
      '<button type="button" class="forgot-link" id="acct-forgot">Forgot password?</button>' +
      '</div>',
      "Log in or create a free account");
    var passToggle = $("#acct-pass-toggle", body2);
    if (passToggle) passToggle.addEventListener("click", function () {
      var f = $("#acct-pass", body2);
      var show = f.type === "password";
      f.type = show ? "text" : "password";
      passToggle.textContent = show ? "Hide" : "Show";
      passToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
      passToggle.setAttribute("title", show ? "Hide password" : "Show password");
      f.focus();
    });
    function msg(t, isErr) { $("#acct-msg", body2).innerHTML = '<div class="' + (isErr ? "err-box" : "note-box") + '">' + esc(t) + '</div>'; }
    function finish(res) {
      if (res && res.ok && res.account) {
        setAccount(res.account);
        // Merge any guest cart into the account cart.
        var guest = getGuestCart();
        if (guest.length) {
          var chain = Promise.resolve();
          guest.forEach(function (gi) {
            chain = chain.then(function () { return postAction("addToCart", { accountId: res.account.id, packageKey: gi.packageKey, packageTitle: gi.packageTitle, priceLabel: gi.priceLabel }); });
          });
          chain.then(function () { setGuestCart([]); refreshCartBadge(); });
        }
        closeDialog();
        var pending = readPending();
        if (pending) { clearPending(); removeFloatContinue(); openCheckout(pending); }
      } else {
        msg((res && res.error) || "That didn't work — please try again.", true);
      }
    }
    $("#acct-login", body2).addEventListener("click", function () {
      var email = $("#acct-email", body2).value.trim(), pass = $("#acct-pass", body2).value;
      if (!EMAIL_RE.test(email) || !pass) { msg("Enter your email and password to log in.", true); return; }
      postAction("logIn", { email: email, password: pass }).then(finish);
    });
    $("#acct-create", body2).addEventListener("click", function () {
      var name = $("#acct-name", body2).value.trim(), email = $("#acct-email", body2).value.trim(), pass = $("#acct-pass", body2).value;
      if (!name) { msg("Add your name to create the free account.", true); return; }
      if (!EMAIL_RE.test(email)) { msg("Enter a valid email address.", true); return; }
      if (!pass || pass.length < 6) { msg("Choose a password of at least 6 characters.", true); return; }
      postAction("createAccount", { name: name, email: email, password: pass }).then(finish);
    });
    /* Forgot password (Dec 21, 2026): the website half of the same reset
       the Academy offers — one account, one password. Step 1 emails a
       one-time 6-digit code; step 2 takes the code + a new password,
       and the server syncs the new password to the Academy through the
       one-account bridge, so it signs in there too. */
    $("#acct-forgot", body2).addEventListener("click", function () {
      showForgot($("#acct-email", body2).value.trim());
    });
    function showForgot(email) {
      var b = openDialog(
        '<h2>Forgot your password?</h2>' +
        '<p>Enter your account email and we\'ll email you a one-time 6-digit reset code. The code lasts 10 minutes.</p>' +
        '<div id="fp-msg"></div>' +
        '<label for="fp-email">Email address</label>' +
        '<input id="fp-email" type="email" autocomplete="email" />' +
        '<div style="margin-top:14px">' +
        '<button type="button" class="btn-secondary" id="fp-send">Email me a reset code</button>' +
        '<button type="button" class="btn-secondary" id="fp-back">Back to log in</button>' +
        '</div>',
        "Forgot your password?");
      $("#fp-email", b).value = email || "";
      function fmsg(t, isErr) { $("#fp-msg", b).innerHTML = '<div class="' + (isErr ? "err-box" : "note-box") + '">' + esc(t) + '</div>'; }
      $("#fp-back", b).addEventListener("click", function () { openAccountDialog(); });
      $("#fp-send", b).addEventListener("click", function () {
        var em = $("#fp-email", b).value.trim();
        if (!EMAIL_RE.test(em)) { fmsg("Enter a valid email address.", true); return; }
        postAction("requestPasswordReset", { email: em }).then(function (res) {
          if (res && res.sent) showReset(em, res.message);
          else fmsg((res && res.message) || "That didn't work — please try again.", true);
        });
      });
    }
    function showReset(email, notice) {
      var b = openDialog(
        '<h2>Enter your reset code</h2>' +
        (notice ? '<div class="note-box">' + esc(notice) + '</div>' : '') +
        '<div id="rs-msg"></div>' +
        '<label for="rs-code">6-digit code from your email</label>' +
        '<input id="rs-code" type="text" inputmode="numeric" autocomplete="one-time-code" />' +
        '<label for="rs-pass">New password (at least 8 characters)</label>' +
        '<div class="pass-wrap"><input id="rs-pass" type="password" autocomplete="new-password" />' +
        '<button type="button" class="pass-toggle" id="rs-pass-toggle" aria-label="Show password" title="Show password">Show</button></div>' +
        '<div style="margin-top:14px">' +
        '<button type="button" class="btn-secondary" id="rs-set">Set password &amp; log in</button>' +
        '<button type="button" class="btn-secondary" id="rs-new">Send a new code</button>' +
        '<button type="button" class="btn-secondary" id="rs-back">Back to log in</button>' +
        '</div>',
        "Enter your reset code");
      var rsToggle = $("#rs-pass-toggle", b);
      if (rsToggle) rsToggle.addEventListener("click", function () {
        var f = $("#rs-pass", b);
        var show = f.type === "password";
        f.type = show ? "text" : "password";
        rsToggle.textContent = show ? "Hide" : "Show";
        rsToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
        rsToggle.setAttribute("title", show ? "Hide password" : "Show password");
        f.focus();
      });
      function rmsg(t, isErr) { $("#rs-msg", b).innerHTML = '<div class="' + (isErr ? "err-box" : "note-box") + '">' + esc(t) + '</div>'; }
      $("#rs-back", b).addEventListener("click", function () { openAccountDialog(); });
      $("#rs-new", b).addEventListener("click", function () {
        postAction("requestPasswordReset", { email: email }).then(function (res) {
          if (res && res.sent) rmsg(res.message, false);
          else rmsg((res && res.message) || "That didn't work — please try again.", true);
        });
      });
      $("#rs-set", b).addEventListener("click", function () {
        var code = $("#rs-code", b).value.trim(), pass = $("#rs-pass", b).value;
        if (!/^\d{6}$/.test(code)) { rmsg("Enter the 6-digit code from your email.", true); return; }
        if (!pass || pass.length < 8) { rmsg("Pick a new password of at least 8 characters.", true); return; }
        postAction("resetPassword", { email: email, code: code, newPassword: pass }).then(function (res) {
          if (res && res.ok && res.account) finish(res);
          else rmsg((res && res.error) || "That didn't work — please try again.", true);
        });
      });
    }
  }

  function openCartDialog() {
    var a = getAccount();
    function render(items) {
      var html = '<h2>Your cart</h2>';
      if (!items.length) {
        html += '<p>Your cart is empty.</p>';
        openDialog(html, "Your cart");
        return;
      }
      var total = 0;
      items.forEach(function (it) {
        total += it.priceCents || 0;
        html += '<div class="cart-item"><div><div class="ci-title">' + esc(it.packageTitle) + '</div><div class="ci-price">' + esc(it.priceLabel) + '</div></div>' +
          '<button type="button" class="btn-secondary" data-remove="' + esc(it.id !== undefined ? it.id : it.packageKey) + '">Remove</button></div>';
      });
      if (total > 0) html += '<p class="cart-total">Total: ' + fmtUSD(total) + '</p>';
      html += '<div style="margin-top:12px"><button type="button" class="btn-secondary" id="cart-checkout">Check out</button>';
      if (!a) html += '<button type="button" class="btn-secondary" id="cart-checkout-guest">Check out as guest</button>';
      html += '</div>';
      var body = openDialog(html, "Your cart");
      $$("[data-remove]", body).forEach(function (b) {
        b.addEventListener("click", function () {
          var key = b.getAttribute("data-remove");
          if (a) {
            postAction("removeFromCart", { accountId: a.id, itemId: parseInt(key, 10) }).then(function () { refreshCartBadge(); openCartDialog(); });
          } else {
            setGuestCart(getGuestCart().filter(function (i) { return i.packageKey !== key; }));
            openCartDialog();
          }
        });
      });
      function goCheckout() {
        var hasGuide = items.some(function (i) { return i.packageKey === "guide"; });
        closeDialog();
        if (hasGuide) openCheckout({ product: "guide", plan: null, upsell: null, email: a ? a.email : null });
      }
      var co = $("#cart-checkout", body); if (co) co.addEventListener("click", goCheckout);
      var cg = $("#cart-checkout-guest", body); if (cg) cg.addEventListener("click", goCheckout);
    }
    if (a) {
      postAction("getCart", { accountId: a.id }).then(function (res) {
        var items = (res && res.items ? res.items : []).map(function (it) {
          return { id: it.id, packageKey: it.packageKey, packageTitle: it.packageTitle, priceLabel: it.priceLabel, priceCents: it.packageKey === "guide" ? 3700 : 0 };
        });
        render(items);
      });
    } else {
      render(getGuestCart());
    }
  }

  /* ---------------- checkout (replicates overrides35) ---------------- */
  /* Dec 20, 2026 (owner ruling, live call ~11:08 AM): the free 3-day
     period is no longer offered anywhere on this website - it will be
     offered only by email, through a separate checkout built later.
     The former 3-day constant and every use of it were removed here;
     the original lines are preserved in git history and in the
     2026-12-20 pre-change snapshot. */
  var PLANS = {
    /* Labels carry the Dec 30, 2026 plan names (Kick Start / Momentum /
       Locked In / All In); the `every` fields still state the period, so
       checkout sentences read "SAT Math Academy — Kick Start · $49 every month". */
    monthly:    { key: "monthly",    label: "Kick Start",      amount: 4900,  every: "month",     per: "$49/month" },
    quarterly:  { key: "quarterly",  label: "Momentum",        amount: 11900, every: "3 months",  per: "$119 every 3 months" },
    semiannual: { key: "semiannual", label: "Locked In",       amount: 19900, every: "6 months",  per: "$199 every 6 months" },
    /* Annual plan: hidden Dec 20, 2026 (owner ruling); UNHIDDEN and repriced Dec 30, 2026 (owner ruling, ~4:58 AM) as "All In" — $299 every 12 months, selectable like the others. */
    annual:     { key: "annual",     label: "All In",          amount: 29900, every: "12 months", per: "$299 every 12 months" }
  };
  var UPSELL = {
    monthly:   { plan: "monthly",   extra: 1200, total: 4900, firstLabel: "first month $12" },
    quarterly: { plan: "quarterly", extra: 8200, total: 11900, firstLabel: "first 3 months $82" }
  };
  /* Desmos add-on (owner ruling, Dec 20, 2026, ~7:22 PM live call):
     same single add-on line as the Guide, monthly only - Desmos $19 +
     $30 = the $49 monthly plan today. The quarterly Guide entry above
     stays defined (never delete) but is no longer offered in the Guide
     window: the add-on there is monthly only now. */
  var DESMOS_UPSELL = {
    monthly: { plan: "monthly", extra: 3000, total: 4900, firstLabel: "first month $30" }
  };
  function upsellEntry(sel) {
    if (!sel.upsell) return null;
    var t = sel.product === "desmos" ? DESMOS_UPSELL : UPSELL;
    return t[sel.upsell] || null;
  }
  function baseLabel(sel) { return sel.product === "desmos" ? "Desmos Course $19" : "Guide $37"; }
  function keepLine(sel) { return sel.product === "desmos" ? "The Desmos Course is yours to keep." : "The Guide is yours to keep."; }
  var currentSel = null;
  function storePending(sel) { try { sessionStorage.setItem("os35-pending", JSON.stringify(sel)); } catch (e) {} }
  function readPending() { try { var v = sessionStorage.getItem("os35-pending"); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function clearPending() { try { sessionStorage.removeItem("os35-pending"); } catch (e) {} }
  function planSummary(sel) {
    if (sel.product === "academy") { var p = PLANS[sel.plan]; return "SAT Math Academy — " + esc(p.label) + " · " + fmtUSD(p.amount) + " every " + esc(p.every); }
    if ((sel.product === "guide" || sel.product === "desmos") && sel.upsell) { var u = upsellEntry(sel); return baseLabel(sel) + " + Academy " + esc(u.firstLabel) + " — " + fmtUSD(u.total) + " today"; }
    if (sel.product === "guide") { return "The Complete Math SAT PDF Guide — $37 one-time"; }
    if (sel.product === "desmos") { return "Desmos Course — $19 one-time"; }
    return "";
  }
  /* What's-included summary shown underneath the checkout when the
     buyer came from a homepage BONUS box (owner ruling, Dec 20, 2026):
     any "Get" button goes straight to checkout — no double pitch. The
     substance of the /guide and /desmos-course pages is cloned live
     from those views so it can never drift from them, and shown under
     the checkout as a reminder of what they're getting. */
  function summaryHTML(sel) {
    if (!sel.summary) return "";
    var src = null, title = "";
    if (sel.product === "guide") { src = $("#view-guide .inside-list"); title = "The Complete Math SAT PDF Guide \u2014 what you\u2019re getting"; }
    if (sel.product === "desmos") { src = $("#view-desmos .desmos-parts"); title = "Desmos Course \u2014 what you\u2019re getting"; }
    if (!src) return "";
    return '<div class="co-summary"><h3>' + title + '</h3>' + src.outerHTML + '</div>';
  }
  /* Short plain-text block that replaced the blue disclosure box near
     the pay button (owner rulings, Dec 20, 2026, ~11:22 AM live call,
     wording amended ~11:26 AM): no box, no border - the full disclosure
     text now travels with the post-payment receipt email as fine print
     (server-src/checkout-actions.ts, queueReceiptEmail). Her wording:
     "cancel future renewals anytime", never "cancel anytime", and this
     one block replaces BOTH the old blue box and the separate gray
     cancel line that used to sit under the pay button (no duplicate).
     For one-time products there is no subscription to cancel, so the
     line is the final-sale pointer instead. */
  function cancelNoteHTML(sel) {
    if (sel.product === "academy") {
      var p = PLANS[sel.plan];
      return "You pay " + fmtUSD(p.amount) + " today. It renews automatically every " + esc(p.every) + " at " + fmtUSD(p.amount) + " until you cancel. " +
        "Cancel future renewals anytime in your account &gt; Purchases &amp; subscription &gt; Cancel — no call or email needed. " +
        "Your access continues until the end of the period you have already paid for.";
    }
    if ((sel.product === "guide" || sel.product === "desmos") && sel.upsell) {
      var u = upsellEntry(sel); var up = PLANS[u.plan];
      return "You pay " + fmtUSD(u.total) + " today: the " + (sel.product === "desmos" ? "Desmos Course ($19)" : "Guide ($37)") + " plus the Academy " + esc(u.firstLabel) + ". After that first period, the Academy renews automatically at " + fmtUSD(up.amount) + " every " + esc(up.every) + " until you cancel. " +
        "Cancel future renewals anytime in your account &gt; Purchases &amp; subscription &gt; Cancel — no call or email needed. " +
        "Your Academy access continues until the end of the period you have already paid for. " + keepLine(sel);
    }
    return 'All sales are final — see the <a href="/refund-policy">Refund Policy</a> in the footer.';
  }
  /* Guide delivery line (owner rulings, Dec 20, 2026, ~11:31-11:35 AM
     live call): Guide-only is NOT delivered through the Academy - the
     complete Guide PDF is emailed to the buyer after checkout. With an
     Academy upsell the Guide PDF is still emailed directly; only the
     Academy part opens in the buyer's Academy account. */
  function guideDeliveryLine(sel) {
    if (sel.upsell) return "The complete Guide PDF is emailed to you after checkout — and the Academy opens in your Academy account (the receipt email walks you through creating it with this same email).";
    return "One-time payment. The complete Guide PDF is emailed to you after checkout.";
  }
  /* disclosureHTML: the full "Before you pay, please read this." box.
     No longer rendered anywhere on the site (owner ruling, Dec 20,
     2026, ~11:22 AM) - its text moved to the receipt email as fine
     print. Kept defined here so the exact wording stays in source next
     to the checkout code; the email copy lives in
     server-src/checkout-actions.ts. */
  function disclosureHTML(sel) {
    if (sel.product === "academy") {
      var p = PLANS[sel.plan];
      return "<strong>Before you pay, please read this.</strong><br>" +
        "You pay <strong>" + fmtUSD(p.amount) + "</strong> today for your " + esc(p.label) + " plan, through secure Stripe Checkout (cards, PayPal, Apple Pay, Google Pay and Link). " +
        "It <strong>renews automatically every " + esc(p.every) + "</strong> at " + fmtUSD(p.amount) + " until you cancel.<br>" +
        "To cancel, go to <strong>your account &gt; Purchases &amp; subscription &gt; Cancel</strong> — no call or email needed. " +
        "If you cancel, your access continues until the end of the period you have already paid for.";
    }
    if (sel.product === "guide" && sel.upsell) {
      var u = UPSELL[sel.upsell]; var up = PLANS[u.plan];
      return "<strong>Before you pay, please read this.</strong><br>" +
        "One-time payment of <strong>" + fmtUSD(u.total) + "</strong> today: the Guide ($37) plus the Academy " + esc(u.firstLabel) + ". " +
        "After that first period, the Academy <strong>renews automatically at " + fmtUSD(up.amount) + " every " + esc(up.every) + "</strong> until you cancel. " +
        "To cancel the Academy, go to <strong>your account &gt; Purchases &amp; subscription &gt; Cancel</strong> — no call or email needed. " +
        "If you cancel, your Academy access continues until the end of the period you have already paid for. The Guide is yours to keep.";
    }
    if (sel.product === "guide") {
      return "<strong>Before you pay, please read this.</strong><br>" +
        "One-time payment of <strong>$37</strong> for The Complete Math SAT PDF Guide. This is <strong>not a subscription</strong> and it does not renew. " +
        "The complete Guide PDF is emailed to you after checkout; it does not unlock the Academy. Payment is through secure Stripe Checkout (cards, PayPal, Apple Pay, Google Pay and Link).";
    }
    if (sel.product === "desmos") {
      return "<strong>Before you pay, please read this.</strong><br>" +
        "One-time payment of <strong>$19</strong> for the Desmos Course. This is <strong>not a subscription</strong> and it does not renew. " +
        "The course unlocks Desmos-only access in your Academy account; it does not unlock the full Academy. Payment is through secure Stripe Checkout (cards, PayPal, Apple Pay, Google Pay and Link).";
    }
    return "";
  }
  function payButtonLabel(sel) {
    if (sel.product === "academy") {
      var p = PLANS[sel.plan];
      return "Pay now"; /* Dec 20, 2026 (~11:12 AM, owner ruling): the Academy pay button reads plainly "Pay now" - no other label. The renewal disclosure lives in the receipt email as fine print (Dec 20, ~11:22 AM ruling); the short cancel note sits directly above the button. */
    }
    if ((sel.product === "guide" || sel.product === "desmos") && sel.upsell) {
      var u = upsellEntry(sel); var up = PLANS[u.plan];
      return "Pay " + fmtUSD(u.total) + " today — " + baseLabel(sel) + " + Academy " + esc(u.firstLabel) + "; then " + fmtUSD(up.amount) + " every " + esc(up.every) + " until I cancel in my account";
    }
    if (sel.product === "guide") { return "Pay $37 — one-time payment for the Guide"; }
    if (sel.product === "desmos") { return "Pay $19 — one-time payment for the Desmos Course"; }
    return "Continue";
  }
  /* Single-window checkout (owner ruling, Dec 20, 2026, ~11:30 AM live
     call): every checkout on this site is now ONE window with no steps -
     the Guide and Desmos checkouts work exactly like the Academy join.
     The old 3-step modal (plan step -> "Your account" step -> payment
     step) is gone; its lines are preserved in git history and in the
     2026-12-20 pre-single-window snapshot. Per the same ruling, nobody
     creates an account before paying: the "Create your free account"
     account step was removed from ALL checkout flows, and the
     post-payment receipt email tells the buyer to create their Academy
     account with the same email they paid with. The window collects
     name, email and mailing address on the page, then the payment
     information itself through Stripe's embedded checkout (same pattern
     as the /join form in build 6dcc71b): card data goes straight to
     Stripe and the buyer never leaves this window. Until the Stripe
     keys land, the payment section renders the honest placeholder and
     Pay keeps the "payments are being connected" note. */
  var coStripeCfg = null;
  var coEmbedded = null;
  function loadCoStripeJs() {
    return new Promise(function (resolve, reject) {
      if (window.Stripe) { resolve(); return; }
      var s = document.createElement("script");
      s.src = "https://js.stripe.com/v3";
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("stripe_js_failed")); };
      document.head.appendChild(s);
    });
  }
  /* Single add-on line (owner ruling, Dec 20, 2026, ~7:21-7:22 PM live
     call): the three stacked upsell buttons are gone from the Guide
     checkout, and the Desmos checkout gets the same treatment - one
     small checkbox line; the product stays the purchase, ticking the
     box adds the Academy monthly plan. Her wording (revised Dec 20,
     ~8:02 PM live call): "Check this box to add just $12 and get the
     full Academy today" (Guide) / "just $30" (Desmos), small print
     under it: "Then $49 a month. Cancel anytime." The full renewal
     disclosure still appears in the cancel note under the pay button
     when the box is ticked. */
  function addonBoxHTML(sel) {
    var extra = sel.product === "desmos" ? "$30" : "$12";
    return '<label class="addon-box"><input type="checkbox" id="co-addon"' + (sel.upsell ? " checked" : "") + ' />' +
      '<span class="addon-text"><strong>Check this box to add just ' + extra + ' and get the full Academy today</strong>' +
      '<span class="addon-sub">Then $49 a month. Cancel anytime.</span></span></label>';
  }
  function openCheckout(sel) {
    currentSel = sel;
    /* Academy opens carry a plan already (the /join picker chose it);
       the semiannual default only guards a plan-less resume. */
    if (sel.product === "academy" && !sel.plan) sel.plan = "semiannual";
    renderCheckout();
  }
  function renderCheckout() {
    var sel = currentSel;
    var a = getAccount();
    var html = "<h2>Checkout</h2>";
    if (sel.product === "guide") {
      html += '<p><strong id="co-summary">' + planSummary(sel) + "</strong></p>";
      html += '<p id="co-guide-line">' + guideDeliveryLine(sel) + "</p>";
      html += addonBoxHTML(sel);
    } else {
      html += '<p><strong id="co-summary">' + planSummary(sel) + "</strong></p>";
      if (sel.product === "desmos") html += addonBoxHTML(sel);
    }
    html += '<label for="co-name">Your name</label>' +
      '<input id="co-name" type="text" autocomplete="name" value="' + esc(sel.name || (a ? a.name : "")) + '" />' +
      '<label for="co-email">Email for this purchase</label>' +
      '<input id="co-email" type="email" autocomplete="email" placeholder="you@example.com" value="' + esc(sel.email || (a ? a.email : "")) + '" />' +
      '<label for="co-street">Mailing address</label>' +
      '<input id="co-street" type="text" autocomplete="street-address" placeholder="Street address" value="' + esc(sel.addressStreet || "") + '" />' +
      '<div class="jc-addr-row">' +
      '<span><label for="co-city">City</label><input id="co-city" type="text" autocomplete="address-level2" value="' + esc(sel.addressCity || "") + '" /></span>' +
      '<span><label for="co-state">State</label><input id="co-state" type="text" autocomplete="address-level1" value="' + esc(sel.addressState || "") + '" /></span>' +
      '<span><label for="co-zip">ZIP</label><input id="co-zip" type="text" autocomplete="postal-code" value="' + esc(sel.addressZip || "") + '" /></span>' +
      "</div>" +
      "<h3>Payment information</h3>" +
      '<div id="co-payment-box" class="jc-payment-box"><p class="jc-payment-placeholder">Secure payment entry by Stripe will appear here once payments are connected. No card can be charged yet.</p></div>' +
      '<p style="font-size:14px;color:#5a6478">Your payment is processed securely by Stripe.</p>' +
      '<p class="cancel-note" id="co-note">' + cancelNoteHTML(sel) + "</p>" +
      '<button type="button" class="pay-btn" id="co-pay">' + esc(payButtonLabel(sel)) + "</button>" +
      '<div id="co-pay-msg"></div>';
    html += summaryHTML(sel);
    var body = openDialog(html, "Checkout");
    function refreshDynamic() {
      var s = $("#co-summary", body); if (s) s.textContent = planSummary(currentSel);
      var g = $("#co-guide-line", body); if (g) g.textContent = guideDeliveryLine(currentSel);
      var n = $("#co-note", body); if (n) n.innerHTML = cancelNoteHTML(currentSel);
      var p = $("#co-pay", body); if (p) p.textContent = payButtonLabel(currentSel);
    }
    var addon = $("#co-addon", body);
    if (addon) addon.addEventListener("change", function () { currentSel.upsell = addon.checked ? "monthly" : null; refreshDynamic(); });
    $("#co-pay", body).addEventListener("click", function () { submitCoPay(body); });
    initCoPayment();
  }
  /* Same activation as the /join form: once getCheckoutConfig reports
     Stripe configured with a publishable key, the pay click creates the
     session with ui_mode "embedded" and Stripe's form mounts into
     #co-payment-box. Until then this only records the config. */
  function initCoPayment() {
    postAction("getCheckoutConfig", {}).then(function (cfg) {
      coStripeCfg = cfg;
      if (!cfg || !cfg.stripeConfigured || !cfg.publishableKey) return;
      var box = $("#co-payment-box");
      if (box) box.innerHTML = '<p class="jc-payment-placeholder">Secure payment entry by Stripe loads with the pay button below.</p>';
    }).catch(function () {});
  }
  function submitCoPay(body) {
    var sel = currentSel;
    var name = ($("#co-name", body).value || "").trim();
    var email = ($("#co-email", body).value || "").trim();
    var street = ($("#co-street", body).value || "").trim();
    var city = ($("#co-city", body).value || "").trim();
    var state = ($("#co-state", body).value || "").trim();
    var zip = ($("#co-zip", body).value || "").trim();
    var msg = $("#co-pay-msg", body);
    if (!EMAIL_RE.test(email)) { msg.innerHTML = '<div class="err-box">Enter the email for this purchase so we can link it to your account.</div>'; return; }
    if (!name || !street || !city || !state || !zip) { msg.innerHTML = '<div class="err-box">Enter your name and mailing address so we have them with your order.</div>'; return; }
    sel.name = name; sel.email = email; sel.addressStreet = street; sel.addressCity = city; sel.addressState = state; sel.addressZip = zip;
    var btn = $("#co-pay", body);
    btn.disabled = true;
    btn.textContent = "Opening secure checkout…";
    postAction("createCheckoutSession", {
      product: sel.product,
      plan: sel.plan || null,
      upsell: sel.upsell || null,
      email: email,
      name: name,
      address_street: street,
      address_city: city,
      address_state: state,
      address_zip: zip,
      ui_mode: "embedded",
      success_url: location.origin + "/?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: location.origin + "/?checkout=cancelled"
    }).then(function (res) {
      if (res && res.ok && res.client_secret && coStripeCfg && coStripeCfg.publishableKey) {
        loadCoStripeJs().then(function () {
          var box = $("#co-payment-box", body);
          box.innerHTML = "";
          coEmbedded = window.Stripe(coStripeCfg.publishableKey).initEmbeddedCheckout({ clientSecret: res.client_secret });
          coEmbedded.mount(box);
          btn.disabled = false;
          btn.textContent = payButtonLabel(sel);
          msg.innerHTML = '<div class="note-box">Enter your payment information in the secure Stripe form above to finish checking out.</div>';
        }).catch(function () {
          btn.disabled = false;
          btn.textContent = payButtonLabel(sel);
          msg.innerHTML = '<div class="err-box">The secure payment form could not load. Please try again.</div>';
        });
        return;
      }
      if (res && res.ok && res.url) { location.href = res.url; return; }
      btn.disabled = false;
      btn.textContent = payButtonLabel(sel);
      if (res && res.error === "stripe_not_configured") {
        msg.innerHTML = '<div class="note-box"><strong>Card payments are being connected.</strong><br>' +
          'Stripe is the payment processor, and the owner is setting up the Stripe account and test keys. ' +
          'No card was charged and no payment was taken. Your plan is saved here; ' +
          'secure Stripe checkout (cards, PayPal, Apple Pay, Google Pay and Link) opens as soon as the keys are in. ' +
          'If you already paid by another route, the owner can link your purchase from your email in the Academy Instructor view.</div>';
        return;
      }
      msg.innerHTML = '<div class="err-box">Checkout could not be opened. ' + esc((res && res.message) || (res && res.error) || "Please try again.") + '</div>';
    });
  }

  /* ---------------- purchases & receipt (replicates overrides35) ---------------- */
  function orderBoxHTML(o, email, withCancel) {
    var renewal = o.next_renewal ? fmtDate(new Date(o.next_renewal)) : "";
    var html = '<div class="order-box"><p><strong>' + esc(o.product_label || o.product) + '</strong> · ' + fmtUSD(o.amount_cents) + ' · ' + esc(o.status) + '</p>';
    if (renewal) html += '<p>Next renewal: <strong>' + esc(renewal) + ' — ' + fmtUSD(o.amount_cents) + '</strong></p>';
    html += '<p>To cancel: use the Cancel button below — no call or email needed. Access continues until the end of the paid period.</p>';
    if (withCancel && (o.status === "trialing" || o.status === "active")) {
      html += '<button type="button" class="btn-secondary" data-cancel="' + esc(o.id) + '" data-email="' + esc(email) + '">Cancel this subscription</button>';
    }
    html += '</div>';
    return html;
  }
  function wireCancelButtons(root, onDone) {
    $$("[data-cancel]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        if (!window.confirm("Cancel this subscription? Access continues until the end of the period you have already paid for.")) return;
        postAction("cancelSubscription", { order_id: b.getAttribute("data-cancel"), email: b.getAttribute("data-email") }).then(function (r) {
          onDone(r);
        });
      });
    });
  }
  function openPurchases(prefillEmail) {
    var html = '<h2>Purchases &amp; subscription</h2>' +
      '<p>Enter the email you bought with to see your purchases, your next renewal date, and to cancel from inside your account.</p>' +
      '<label for="p-email">Email</label>' +
      '<input id="p-email" type="email" autocomplete="email" placeholder="you@example.com" value="' + esc(prefillEmail || "") + '" />' +
      '<button type="button" class="btn-secondary" id="p-view">View my purchases</button>' +
      '<div id="p-list"></div>';
    var body = openDialog(html, "Purchases and subscription");
    $("#p-view", body).addEventListener("click", function () {
      var email = ($("#p-email", body).value || "").trim();
      var list = $("#p-list", body);
      if (!EMAIL_RE.test(email)) { list.innerHTML = '<div class="err-box">Enter a valid email.</div>'; return; }
      list.innerHTML = '<p>Loading…</p>';
      postAction("getMyOrders", { email: email }).then(function (res) {
        if (!res || !res.ok || !res.orders || res.orders.length === 0) {
          list.innerHTML = '<div class="note-box">No purchases found for that email yet. Purchases appear here once a payment completes.</div>';
          return;
        }
        list.innerHTML = res.orders.map(function (o) { return orderBoxHTML(o, email, true); }).join("");
        wireCancelButtons(list, function (r) {
          list.innerHTML = r && r.ok ? '<div class="note-box">Cancelled. ' + esc(r.message || "Your access continues until the end of the paid period.") + '</div>' : '<div class="err-box">Cancel did not go through: ' + esc((r && (r.message || r.error)) || "try again") + '</div>';
        });
      });
    });
  }
  function renderReceipt(sessionId) {
    var body = openDialog('<h2>Your receipt</h2><div id="receipt-box">Confirming your payment…</div><button type="button" class="btn-secondary" id="receipt-home">Back to the site</button>', "Receipt");
    $("#receipt-home", body).addEventListener("click", function () { location.href = "/"; });
    postAction("getOrderBySession", { session_id: sessionId }).then(function (res) {
      var box = $("#receipt-box", body);
      if (!box) return;
      if (!res || !res.ok || !res.order) {
        box.innerHTML = '<div class="note-box">We are still confirming your payment. If this message stays, your payment may still be processing — nothing is charged twice. Check your purchases from your account page, or contact the owner with your email.</div>';
        return;
      }
      var o = res.order;
      var amount = fmtUSD(o.amount_cents);
      var when = o.created_at ? fmtDate(new Date(o.created_at)) : "";
      var renewal = o.next_renewal ? fmtDate(new Date(o.next_renewal)) : "";
      /* Dec 20, 2026: the free-period end date is no longer shown on the
         receipt (owner ruling - that offer is not made on this website). */
      /* Post-payment confirmation (owner ruling, Dec 20, 2026,
         ~11:31 AM live call): a successful payment lands on "Order
         confirmed. Your order number is [number]. Check your email for
         next steps." The number is the order's own id from the orders
         table, returned by getOrderBySession for this Stripe session -
         the same record the receipt email is queued from. This dialog
         renders on the post-payment return (a real completed payment):
         both checkout flows return the buyer to /?session_id=... -
         the return target moved off /checkout/success in this build
         because index.html loads its assets with relative paths, which
         cannot resolve from a nested path, so the success page could
         never have run this code. While Stripe is unconfigured no
         payment can complete, so the pay click keeps the "being
         connected" note instead. */
      var html = '<div class="order-box"><p><strong>Order confirmed.</strong> Your order number is <strong>' + esc(o.id) + '</strong>. <strong>Check your email for next steps.</strong></p>' +
        '<p><strong>' + esc(o.product_label || o.product) + '</strong></p>' +
        '<p>Amount: <strong>' + amount + '</strong> · Purchased: ' + esc(when) + '</p>';
      if (renewal) html += '<p>Next renewal: <strong>' + esc(renewal) + ' — ' + amount + '</strong>. It renews automatically until you cancel.</p>';
      html += '<p>To cancel: go to <strong>your account &gt; Purchases &amp; subscription &gt; Cancel</strong>. No call or email needed. ' +
        'If you cancel, your access continues until the end of the period you have already paid for.</p>' +
        /* Guide-only is emailed the PDF directly (owner ruling, Dec 20,
           2026, ~11:31 AM) - the Instructor-view line only applies to
           purchases that unlock something inside the Academy. */
        (o.product === "guide" && o.scope !== "guide_plus_academy"
          ? '<p>Your complete Guide PDF is emailed to you at ' + esc(o.buyer_email) + ' — you do not need an Academy account for the Guide.</p>'
          : '<p>Academy access for this purchase is set by the owner in the Academy Instructor view, using your email (' + esc(o.buyer_email) + ') and the scope for this product (' + esc(o.scope) + ').</p>') +
        '<p><strong>Don\'t forget — if you haven\'t taken the free Math SAT Assessment yet, <a href="https://outscoremath.com/#assessment">take it here</a>.</strong> Make sure you use the same email you used to sign up — your assessment results attach to your Academy account by email, so the emails must match.</p></div>';
      if (o.status === "trialing" || o.status === "active") {
        html += '<button type="button" class="btn-secondary" data-cancel="' + esc(o.id) + '" data-email="' + esc(o.buyer_email) + '">Cancel this subscription</button><div id="receipt-cancel-msg"></div>';
      }
      box.innerHTML = html;
      wireCancelButtons(box, function (r) {
        var m = $("#receipt-cancel-msg", box);
        if (m) m.innerHTML = r && r.ok ? '<div class="note-box">Cancelled. ' + esc(r.message || "Your access continues until the end of the paid period.") + '</div>' : '<div class="err-box">Cancel did not go through: ' + esc((r && (r.message || r.error)) || "try again") + '</div>';
      });
    });
  }
  function showFloatContinue() {
    if ($(".float-continue")) return;
    if (!readPending()) return;
    var b = document.createElement("button");
    b.className = "float-continue";
    b.type = "button";
    b.textContent = "Continue to checkout";
    b.addEventListener("click", function () {
      var sel = readPending();
      clearPending();
      b.remove();
      if (sel) openCheckout(sel);
    });
    document.body.appendChild(b);
  }
  function removeFloatContinue() { var b = $(".float-continue"); if (b) b.remove(); }

  /* ---------------- return URLs + direct-open forms ---------------- */
  function handleReturnUrls() {
    var q = new URLSearchParams(location.search);
    var sid = q.get("session_id");
    if (sid) { renderReceipt(sid); return; }
    if (q.get("checkout") === "cancelled") {
      var bar = document.createElement("div");
      bar.className = "note-box";
      bar.textContent = "Checkout cancelled — nothing was charged.";
      bar.style.margin = "12px";
      document.body.prepend(bar);
    }
  }
  function handleDirectOpen() {
    var q = new URLSearchParams(location.search);
    var hash = location.hash;
    function focusForm(formId, firstInput) {
      var f = $(formId);
      if (!f) return;
      f.scrollIntoView();
      var input = $(firstInput);
      if (input) { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }
    }
    if (q.get("assess") === "1" || hash === "#assess") focusForm("#assess-form", "#a-name");
    if (q.get("claim") === "1" || hash === "#claim") focusForm("#claim-form", "#c-name");
    // Bottom-bar links on the homepage itself: scroll instead of reloading.
    $$(".bottom-bars a").forEach(function (aEl) {
      aEl.addEventListener("click", function (ev) {
        if (isGuide || isJoin || isDesmos) return; // let the link navigate home with the param
        ev.preventDefault();
        if (aEl.classList.contains("bb-assess")) focusForm("#assess-form", "#a-name");
        else focusForm("#claim-form", "#c-name");
      });
    });
  }

  /* ---------------- bridge video play overlay ---------------- */
  /* Dec 30, 2026 (~3:02 AM, owner ruling): the homepage story video gets
     the same centered play-button overlay as the Academy welcome video —
     gold circle, navy triangle — so a visitor sees at a glance it is a
     video and plays it right there instead of hunting the small native
     control. Overlay shows whenever the video is paused (poster, paused,
     ended) and hides while it plays; native controls stay available
     during playback. Markup: .bridge-play inside .bridge-video. */
  function wireBridgePlay() {
    var wrap = $(".bridge-video");
    if (!wrap) return;
    var video = $("video", wrap);
    var btn = $(".bridge-play", wrap);
    if (!video || !btn) return;
    function sync() { btn.hidden = !video.paused; }
    btn.addEventListener("click", function () {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    });
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    video.addEventListener("ended", sync);
    sync();
  }

  /* ---------------- init ---------------- */
  function init() {
    showView();
    wireBridgePlay();
    wireAccordions();
    wireClaim();
    wireAssessment();
    wireJoin();
    var acctBtn = $("#account-btn");
    if (acctBtn) acctBtn.addEventListener("click", openAccountDialog);
    var cartBtn = $("#cart-btn");
    if (cartBtn) cartBtn.addEventListener("click", openCartDialog);
    var guideBtn = $("#guide-buy-btn");
    if (guideBtn) guideBtn.addEventListener("click", function () {
      addGuideToCart(function () { openCartDialog(); });
    });
    var desmosBtn = $("#desmos-buy-btn");
    if (desmosBtn) desmosBtn.addEventListener("click", function () {
      openCheckout({ product: "desmos", plan: null, upsell: null });
    });
    /* BONUS boxes (owner ruling, Dec 20, 2026): the "Get" buttons skip
       the pitch pages and open checkout directly, with the
       what's-included summary underneath the checkout. The /guide and
       /desmos-course pages themselves are unchanged for direct arrivals. */
    var bonusGuideBtn = $("#bonus-guide-get");
    if (bonusGuideBtn) bonusGuideBtn.addEventListener("click", function () {
      openCheckout({ product: "guide", plan: null, upsell: null, summary: "guide" });
    });
    var bonusDesmosBtn = $("#bonus-desmos-get");
    if (bonusDesmosBtn) bonusDesmosBtn.addEventListener("click", function () {
      openCheckout({ product: "desmos", plan: null, upsell: null, summary: "desmos" });
    });
    refreshAccountUI();
    refreshCartBadge();
    handleReturnUrls();
    handleDirectOpen();
    if (readPending()) showFloatContinue();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
