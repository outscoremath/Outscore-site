/* OutScore Math - rendered-page overrides (owner rulings, Dec 14, 2026).
   The live site is served from a built bundle, so this layer applies the
   ruled copy, pricing and layout changes on the rendered page. It is
   idempotent and re-applies itself whenever the app re-renders. */
(function () {
  "use strict";

  /* ---------------- helpers ---------------- */
  function forEachTextNode(root, fn) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        var tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return NodeFilter.FILTER_REJECT;
        if (parent.closest && parent.closest("[data-os-guide]")) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) fn(nodes[i]);
  }

  /* Text replacements. Long, specific strings first; short generic ones last,
     so a short rule can never break a longer match. */
  var TEXT_RULES = [
    ["Practice questions written for the SAT, taken SAT-style — as if sitting the real test. Filter them by concept name or by difficulty — Easy, Medium, Difficult, or Very Difficult — and every answer gets instant right-or-wrong feedback the moment it's answered. The bank starts at 112 questions and grows every month.", "Practice questions written for the SAT, taken SAT-style — as if sitting the real test. Filter them by concept name or by difficulty — Easy, Medium, Difficult, or Very Difficult — and every answer gets instant right-or-wrong feedback the moment it's answered. The bank has 2,065 original SAT-style questions."],
    ["The bank starts at 112 questions and grows every month.", "The bank has 2,065 original SAT-style questions."],
    ["12 months of weekly workshops starting from when you join: every workshop running during your 12 months is included — even when two run on the same weekend. If the first score isn't the one, the next cycle is already included, with no second enrollment. 12 Weeks of Live Workshops covers one 12-week workshop, so it gets an X here.", "12 months of the rolling live workshops, starting from when you join: every Saturday session during your 12 months is included — join any Saturday, and every workshop recording is yours too. If the first score isn't the one, the next cycle is already included, with no second enrollment. 12 Weeks of Live Workshops covers one 12-week loop, so it gets an X here."],
    ["Weekly live workshops designed for anyone preparing for the SAT. You get 12 months of weekly workshops starting from when you join: we run a workshop for every SAT test, and you are entitled to join every single one — if there are 10 SAT tests in your 12 months, you may join all 10, including repeats, even when two run on the same weekend. SAT Math Academy and The Complete SAT Math PDF Guide come with it. If the first score isn't the one, the next cycle is already included. This is the option that works best for a student who is way behind and has time — highly recommended.", "One continuous 12-week rolling loop of instructor-led live workshops, running year-round — join any Saturday. Each session is 90 minutes, and the same concepts are taught each cycle, with different examples. Holiday weeks are skipped. You get a full year of the loop, full Academy access, every workshop recording, and four quarterly 30-minute check-ins with parent, student, and instructor — plus the stay-until-700 promise. This is the option that works best for a student who is way behind and has time — highly recommended."],
    ["One round that covers everything from A to Z, once: twelve weeks, one live session a week, 12 live hours — all 59 concepts taught live, in order.", "One 12-week rolling loop that covers everything from A to Z: twelve weeks, one 90-minute live session a week — 18 live hours — all 59 concepts taught live, in order. Join any Saturday; holiday weeks are skipped. Every workshop student gets every workshop recording, including recordings from before they joined."],
    ["Every workshop runs 12 weeks — one session a week — and covers all 59 concepts in 12 live hours.", "One continuous 12-week rolling loop of instructor-led live workshops. Join any Saturday — each session is 90 minutes, and the loop covers all 59 concepts in 18 live hours. Holiday weeks are skipped."],
    ["The first workshop runs to the May 1, 2027 SAT — 12 weeks, one weekend session a week, 12 live hours. Workshops then run all year for every SAT date (see the full workshop schedule on this page). No workshops on holiday weekends — if a holiday weekend falls during a workshop, that workshop starts earlier so students still get all 12 sessions. Enrollment isn't open yet — joining the waitlist is free, and the waitlist hears first when it opens.", "Workshops run year-round as one continuous 12-week rolling loop of instructor-led live workshops — join any Saturday. Each session is 90 minutes, and the same concepts are taught each cycle, with different examples. Holiday weeks are skipped. Enrollment isn't open yet — joining the waitlist is free, and the waitlist hears first when it opens."],
    ["We run a workshop for every SAT test. If there are 10 SAT tests in your 12 months, you may join all 10 — including repeats of a workshop you've already taken.", "Every Saturday session in your 12 months is included — including repeats, so a student can re-attend any part of the loop."],
    ["Workshops run at least 48 weeks of every year, so your 12 months are packed with live sessions — not long breaks between courses.", "Workshops run year-round — about 42–44 teaching weeks a year, skipping holiday weeks — so your 12 months are packed with live sessions, not long breaks between courses."],
    ["Workshop recordings are for workshop students only — they are not included with Academy-only plans.", "Every workshop student gets every workshop recording, including recordings from before they joined — watch anytime."],
    ["No workshops on holiday weekends — if a holiday weekend falls during a workshop, that workshop starts earlier so students still get all 12 sessions.", "Holiday weeks are skipped, so the loop keeps its 12-week shape all year."],
    ["SAT Math Academy — a $49/month subscription, or prepay one-time and skip the subscription. Pick the length that fits your teen's test date:", "SAT Math Academy — two subscriptions: $49/month, renewing monthly until cancelled, or $99 every 3 months (about $33/month), renewing quarterly until cancelled. Cancel anytime before the next cycle inside your own login, and access continues to the end of the paid cycle."],
    ["$49/mo subscription · or prepay one-time (no subscription): 3 mo $99 · 6 mo $199 · 1 yr $299", "$49/mo subscription · or $99 every 3 months (about $33/month) — both renew until cancelled."],
    ["112 practice questions across all 59 concepts — growing every month, members only", "2,065 practice questions across all 59 concepts — members only"],
    ["112 questions written for the SAT, filed by concept", "2,065 questions written for the SAT, filed by concept"],
    ["Practice questions, filed by concept with step-by-step solutions — growing every month", "Practice questions, filed by concept with step-by-step solutions"],
    ["One-time payment — no subscription. The Guide is included free.", "$99 every 3 months — a $99 quarterly subscription, renewing every 3 months until cancelled. The Guide is included free."],
    ["$49/month subscription — renews monthly until you cancel. The Guide is included free.", "$49/month subscription — renews monthly until cancelled. The Guide is included free."],
    ["Monthly subscription — renews monthly until you cancel", "Monthly subscription — renews monthly until cancelled. Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle."],
    ["$49/month subscription — renews monthly until you cancel", "$49/month subscription — renews monthly until cancelled. Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle."],
    ["One full prep season — one-time payment, no subscription", "$99 quarterly subscription — renews every 3 months until cancelled (about $33/month). Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle."],
    ["One round of live workshops, aimed at your teen's SAT date", "One 12-week rolling loop of instructor-led live workshops — join any Saturday"],
    ["Live Workshops — One Test Date", "Live Workshops — 12 Weeks"],
    ["Live Workshops — The Full Year", "Live Workshops — One Year Gold"],
    ["Every 2027 workshop — dates, sessions, live hours", "Live workshops — every Saturday, all year"],
    ["SAT Math Academy plans — pick by test date", "SAT Math Academy plans"],
    ["Pick the plan that fits your test date", "Pick the plan that fits"],
    ["Five powerful ways to boost your SAT math prep", "Four powerful ways to boost your SAT math prep"],
    ["just $20 more ($49 total)", "just $12 more ($49 total)"],
    ["just $70 more ($99 total)", "just $62 more ($99 total)"],
    ["pick any Academy length below and the guide comes with it, free", "pick either Academy plan below and the guide comes with it, free"],
    ["starting at 112 questions and growing every month", "with 2,065 questions"],
    ["a growing practice bank", "a practice bank of 2,065 questions"],
    ["$33/mo· one payment", "$33/mo — about $33/month"],
    ["$49/mo· one payment", "$49/mo · renews monthly"],
    ["2,500+ SAT Practice Questions", "2,065 SAT Practice Questions"],
    ["the workshop built for their test date", "the rolling live workshops"],
    ["the workshop built for your teen's test date", "the rolling live workshops"],
    ["last session the Saturday before the test", "the loop keeps running every Saturday"],
    ["Live workshops at least 48 weeks of the year", "Live workshops run year-round, skipping holiday weeks"],
    ["About $31 per live workshop", "About $46 per live workshop"],
    ["Not at 700 yet? You stay with us until you get there", "700 promise"],
    ["12 months of workshops", "A full year of the rolling live workshops"],
    ["Every session recorded — watch anytime", "Every workshop recording — including recordings from before you joined"],
    ["One round of live workshops", "One 12-week rolling loop of live workshops"],
    ["One Year of Live Workshops", "One Year Gold"],
    ["from previous SATs", "written in SAT style"],
    ["Workshop 1", "Live workshop"],
    ["Workshop 2", "Live workshop"],
    ["12 live hours", "18 live hours"],
    ["or as low as $250/mo for 6 months at 0% APR with Affirm", "or as low as $334/mo for 6 months at 0% APR with Affirm"],
    ["4 interest-free payments of $124.75 with Affirm", "4 interest-free payments of $162.25 with Affirm"],
    ["2,500+", "2,065"],
    ["2,500", "2,065"],
    [/\$1,499(?!\d)/g, "$1,999"],
    [/\$499(?!\d)/g, "$649"],
    [/\$29(?!\d)/g, "$37"]
  ];

  function applyTextRules(root) {
    forEachTextNode(root, function (node) {
      var out = node.nodeValue;
      for (var i = 0; i < TEXT_RULES.length; i++) {
        var old = TEXT_RULES[i][0];
        var nw = TEXT_RULES[i][1];
        if (old instanceof RegExp) { out = out.replace(old, nw); }
        else if (out.indexOf(old) !== -1) { out = out.split(old).join(nw); }
      }
      if (out !== node.nodeValue) node.nodeValue = out;
    });
  }

  /* Pattern rules for copy known only by how it starts. */
  function applyPatternRules(root) {
    forEachTextNode(root, function (node) {
      var v = node.nodeValue;
      var out = v;
      if (out.indexOf("Fall test dates are College Board") === 0) {
        out = "Workshops run year-round, skipping holiday weeks — join any Saturday.";
      } else if (out.indexOf("The workshop waitlist holds your place") === 0) {
        out = "The workshop waitlist holds your place in the rolling live workshops — join any Saturday. The SAT Math Academy waitlist is separate, below.";
      } else if (out.indexOf("Whether your teen needs a full year of live teaching") === 0) {
        out = "Whether your teen needs a full year of live teaching, one focused workshop, self-paced depth, or just the free starting point — pick the path that fits, or start free.";
      } else if (out.indexOf("Add your teen's test date") === 0) {
        out = "Join any Saturday — the rolling loop runs year-round, skipping holiday weeks. Only the waitlist hears when enrollment opens.";
      } else if (out.indexOf("per live workshop") !== -1 && out.indexOf("48") !== -1) {
        out = "One Year Gold is $1,999 — about $46 per live workshop across about 43 teaching weeks a year.";
      } else if (out.length > 80 && out.indexOf("Every workshop we run in your 12 months") === 0) {
        out = "Every Saturday session in your 12 months is included — including repeats, so a student can re-attend any part of the loop.";
      } else if (out.trim() === "112") {
        out = out.replace("112", "2,065");
      } else if (out.indexOf("112") !== -1 && (out.indexOf("question") !== -1 || out.indexOf("practice") !== -1 || out.indexOf("bank") !== -1)) {
        out = out.split("112").join("2,065");
        out = out.replace(" — growing every month", "").replace("growing every month, ", "").replace("growing every month", "");
      } else if (out.indexOf("growing every month") !== -1 && (out.indexOf("question") !== -1 || out.indexOf("practice") !== -1 || out.indexOf("bank") !== -1)) {
        out = out.replace(" — growing every month", "").replace("growing every month, ", "").replace("growing every month", "");
      }
      if (out !== v) node.nodeValue = out;
    });
  }

  function patchAria() {
    var els = document.querySelectorAll("[aria-label]");
    for (var i = 0; i < els.length; i++) {
      var v = els[i].getAttribute("aria-label") || "";
      var nv = v.split("One Year of Live Workshops").join("One Year Gold")
        .replace(/\$1,499(?!\d)/g, "$1,999").replace(/\$499(?!\d)/g, "$649").replace(/\$29(?!\d)/g, "$37");
      if (nv !== v) els[i].setAttribute("aria-label", nv);
    }
  }

  /* ---- Guide card out of the tier area (kept in the DOM, hidden, so its
     Add-to-cart button still works for the /guide purchase block) ---- */
  function hideGuide() {
    var articles = document.querySelectorAll("article");
    for (var i = 0; i < articles.length; i++) {
      var a = articles[i];
      var h = a.querySelector("h3, h2");
      if (!h || (h.textContent || "").trim() !== "The Complete SAT Math PDF Guide") continue;
      var btns = a.querySelectorAll("button");
      for (var b = 0; b < btns.length; b++) {
        if ((btns[b].getAttribute("aria-label") || "").indexOf("Add The Complete SAT Math PDF Guide") !== -1) {
          a.style.display = "none";
          a.setAttribute("aria-hidden", "true");
          break;
        }
      }
    }
    var heads = document.querySelectorAll("h3, h2");
    for (var j = 0; j < heads.length; j++) {
      var hd = heads[j];
      if ((hd.textContent || "").trim() !== "The Complete SAT Math PDF Guide") continue;
      if (hd.closest("article")) continue;
      var el = hd;
      var hidden = false;
      while (el && el !== document.body) {
        var txt = el.textContent || "";
        var hasAdd = false;
        var bs = el.querySelectorAll("button");
        for (var k = 0; k < bs.length; k++) {
          if ((bs[k].getAttribute("aria-label") || "").indexOf("Add The Complete SAT Math PDF Guide") !== -1) { hasAdd = true; }
        }
        if (hasAdd && txt.indexOf("Free Two-Page Concept Summary") === -1 && txt.indexOf("SAT Math Academy (self-paced)") === -1) {
          el.style.display = "none";
          el.setAttribute("aria-hidden", "true");
          hidden = true;
          break;
        }
        el = el.parentElement;
      }
      if (hidden) continue;
      hd.style.display = "none";
      var allB = document.querySelectorAll("button");
      for (var m = 0; m < allB.length; m++) {
        if ((allB[m].getAttribute("aria-label") || "").indexOf("Add The Complete SAT Math PDF Guide") !== -1 && !allB[m].closest("article")) {
          var par = allB[m].parentElement;
          if (par) {
            var as = par.querySelectorAll("a");
            for (var q = 0; q < as.length; q++) { if ((as[q].textContent || "").trim() === "Get notified") as[q].style.display = "none"; }
          }
          allB[m].style.display = "none";
        }
      }
      forEachTextNode(document.body, function (node) {
        var t = node.nodeValue;
        if (t.indexOf("The whole test in one PDF") === 0 || t.indexOf("A small academy in your hands") === 0) {
          var p = node.parentElement;
          if (p && (p.textContent || "").trim() === t.trim()) p.style.display = "none";
        }
      });
    }
  }

  /* ---- Academy card: renewal/cancel disclosures + Guide bonus line ---- */
  function patchAcademyCard() {
    var found = null;
    forEachTextNode(document.body, function (node) {
      if (node.nodeValue.indexOf("both renew until cancelled") !== -1) found = node;
    });
    if (!found) return;
    var el = found.parentElement;
    while (el && el.tagName !== "P" && el.tagName !== "DIV" && el !== document.body) el = el.parentElement;
    if (!el || el === document.body) return;
    if (el.nextElementSibling && el.nextElementSibling.classList && el.nextElementSibling.classList.contains("os-note")) return;
    el.insertAdjacentHTML("afterend",
      '<p class="os-note">Cancel anytime before the next cycle inside your own login — access continues to the end of the paid cycle.</p>' +
      '<p class="os-note">Bonus: the expanded $37 <a href="/guide">Guide</a> is included free with any Academy plan.</p>');
  }

  /* ---- One Year Gold: add the two missing checkmark rows ---- */
  var GOLD_ROWS =
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,0.08);">' +
    '<span style="flex:1 1 auto">Full Academy access</span>' +
    '<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.85em;opacity:0.92;white-space:nowrap"><span style="display:inline-flex;width:26px;height:26px;border-radius:50%;background:#22c55e;color:#fff;align-items:center;justify-content:center;font-size:15px;line-height:1">&#10003;</span>Included in One Year Gold</span></div>' +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,0.08);">' +
    '<span style="flex:1 1 auto">Four quarterly 30-minute check-ins with parent, student, and instructor</span>' +
    '<span style="display:inline-flex;align-items:center;gap:6px;font-size:0.85em;opacity:0.92;white-space:nowrap"><span style="display:inline-flex;width:26px;height:26px;border-radius:50%;background:#22c55e;color:#fff;align-items:center;justify-content:center;font-size:15px;line-height:1">&#10003;</span>Included in One Year Gold</span></div>';

  function patchGoldRows() {
    var articles = document.querySelectorAll("article");
    for (var i = 0; i < articles.length; i++) {
      var a = articles[i];
      var h = a.querySelector("h3, h2");
      if (!h || (h.textContent || "").trim() !== "One Year Gold") continue;
      if ((a.textContent || "").indexOf("Full Academy access") !== -1) continue;
      var btns = a.querySelectorAll("button");
      for (var j = 0; j < btns.length; j++) {
        if ((btns[j].textContent || "").indexOf("A full year of the rolling live workshops") === -1) continue;
        var anchor = btns[j].parentElement;
        if (anchor && anchor !== a && anchor.tagName !== "ARTICLE") { anchor.insertAdjacentHTML("afterend", GOLD_ROWS); }
        else { btns[j].insertAdjacentHTML("afterend", GOLD_ROWS); }
        break;
      }
    }
  }

  /* ---- 700 promise: show the four conditions under the row ---- */
  function patch700() {
    forEachTextNode(document.body, function (node) {
      if (node.nodeValue.indexOf("Unlimited workshop sessions and SAT Math Academy access until the student reaches 700") === -1) return;
      var parent = node.parentElement;
      if (!parent || parent.querySelector(".os-conds")) return;
      var html = '<p class="os-note" style="margin:0 0 4px">The 700 promise holds when the student:</p><ul class="os-conds"><li>Attend at least 90% of the workshops</li><li>Complete every assessment after each workshop</li><li>Do the assigned practice work in the Academy</li><li>Attend the quarterly check-ins</li></ul>';
      if (parent.childNodes.length === 1) {
        parent.innerHTML = html;
      } else {
        var wrap = document.createElement("div");
        wrap.innerHTML = html;
        parent.insertBefore(wrap, node.nextSibling);
        node.nodeValue = "";
      }
    });
  }

  /* ---- Workshop schedule: hide the per-test-date table, show the loop ---- */
  var LOOP_HTML =
    '<div class="os-loop"><h3>How the rolling loop works</h3><ul>' +
    '<li>One continuous 12-week rolling loop of instructor-led live workshops — join any Saturday.</li>' +
    '<li>Each session is 90 minutes, and the loop covers all 59 concepts in 18 live hours.</li>' +
    '<li>The same concepts are taught each cycle, with different examples.</li>' +
    '<li>Holiday weeks are skipped — about 42–44 teaching weeks a year.</li>' +
    '<li>Every workshop student gets every workshop recording, including recordings from before they joined.</li>' +
    '</ul></div>';

  function patchSchedule() {
    var tables = document.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      var txt = t.textContent || "";
      if (txt.indexOf("SAT test") === -1 || txt.indexOf("Live hours") === -1) continue;
      t.style.display = "none";
      if (!t.nextElementSibling || !t.nextElementSibling.classList || !t.nextElementSibling.classList.contains("os-loop")) {
        t.insertAdjacentHTML("afterend", LOOP_HTML);
      }
    }
  }

  /* ---- Waitlist: Academy plans become two subscriptions only ---- */
  function patchWaitlist() {
    var lists = document.querySelectorAll("ul, ol, [role='list']");
    for (var i = 0; i < lists.length; i++) {
      var list = lists[i];
      var label = list.getAttribute("aria-label") || "";
      var txt = list.textContent || "";
      var isPlans = label.indexOf("SAT Math Academy plans") !== -1 || (txt.indexOf("$199") !== -1 && txt.indexOf("$299") !== -1 && txt.indexOf("One-time payment") !== -1);
      if (!isPlans) continue;
      if (label.indexOf("pick by test date") !== -1) continue;
      var kids = list.children;
      for (var j = kids.length - 1; j >= 0; j--) {
        var ct = kids[j].textContent || "";
        if (ct.indexOf("$199") !== -1 || ct.indexOf("$299") !== -1) kids[j].remove();
      }
      forEachTextNode(list, function (node) {
        if (node.nodeValue.indexOf("One-time payment — no subscription") !== -1) {
          node.nodeValue = node.nodeValue.replace("One-time payment — no subscription", "$99 every 3 months — a $99 quarterly subscription, renewing every 3 months until cancelled (about $33/month). Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle.");
        }
      });
      if (!list.nextElementSibling || !list.nextElementSibling.classList || !list.nextElementSibling.classList.contains("os-note")) {
        list.insertAdjacentHTML("afterend", '<p class="os-note">Bonus: the expanded $37 <a href="/guide">Guide</a> is included free with any Academy plan.</p>');
      }
    }
  }

  /* ---- Academy Upgrade view: two subscription plans only ---- */
  function patchUpgrade() {
    var groups = document.querySelectorAll("[aria-label]");
    for (var i = 0; i < groups.length; i++) {
      var label = groups[i].getAttribute("aria-label") || "";
      if (label.indexOf("SAT Math Academy plans") !== 0) continue;
      var arts = groups[i].querySelectorAll("article");
      for (var j = 0; j < arts.length; j++) {
        var h = arts[j].querySelector("h3, h2");
        var ht = h ? (h.textContent || "").trim() : "";
        if (ht === "6 months" || ht === "1 year") arts[j].style.display = "none";
      }
      if (!groups[i].nextElementSibling || !groups[i].nextElementSibling.classList || !groups[i].nextElementSibling.classList.contains("os-note")) {
        groups[i].insertAdjacentHTML("afterend", '<p class="os-note">Bonus: the expanded $37 <a href="/guide">Guide</a> is included free with any Academy plan.</p>');
      }
    }
  }

  /* ---- Checkout bump: drop the old one-time upgrade steps ---- */
  function patchCartButtons() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var t = btns[i].textContent || "";
      if (t.indexOf("($199 total)") !== -1 || t.indexOf("($299 total)") !== -1) btns[i].remove();
    }
  }

  /* ---- Guide is not in the main menu ---- */
  function patchNav() {
    var header = document.querySelector("header");
    if (!header) return;
    var links = header.querySelectorAll("a, button");
    for (var i = 0; i < links.length; i++) {
      if ((links[i].textContent || "").trim() === "Guide") links[i].style.display = "none";
    }
  }

  /* ---- Sticky bottom bar: make it fit the viewport at phone width ---- */
  function patchStickyBar() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      if ((btns[i].textContent || "").trim() !== "Take the free SAT Math Assessment") continue;
      var el = btns[i];
      while (el && el !== document.body) {
        var cs = window.getComputedStyle ? getComputedStyle(el) : null;
        if (cs && (cs.position === "fixed" || cs.position === "sticky")) {
          if (el.getAttribute("data-os-bar")) return;
          el.setAttribute("data-os-bar", "1");
          el.style.left = "0";
          el.style.right = "0";
          el.style.width = "100%";
          el.style.display = "flex";
          el.style.gap = "8px";
          el.style.padding = "10px 12px";
          el.style.boxSizing = "border-box";
          el.style.flexWrap = "wrap";
          var kids = el.querySelectorAll("button, a");
          for (var k = 0; k < kids.length; k++) {
            kids[k].style.flex = "1 1 0";
            kids[k].style.minWidth = "0";
            kids[k].style.whiteSpace = "normal";
            kids[k].style.lineHeight = "1.3";
          }
          return;
        }
        el = el.parentElement;
      }
    }
  }

  /* ---------------- standalone Guide page (/guide) ---------------- */
  function isGuidePath() { return location.pathname.replace(/\/+$/, "") === "/guide"; }

  var GUIDE_HTML = `<header class="os-guide-head"><a class="os-logo" href="/">OutScore <span>Math</span></a><a class="os-back" href="/">Take the free assessment</a></header><main class="os-guide-main"><p class="os-guide-eyebrow">The Complete SAT Math PDF Guide</p><h1>The whole SAT, in one PDF.</h1><p class="os-guide-sub">Every concept, taught with the why — a small academy in your hands. Download it, keep it on your phone, and work through the test one concept at a time.</p><h2>What&rsquo;s inside</h2><ul class="os-guide-list"><li>59 concepts explained step by step</li><li>295 worked examples</li><li>295 practice questions with work space</li><li>Step-by-step solutions</li><li>Desmos Moves</li><li>Top Traps</li><li>&ldquo;Do I Know It?&rdquo; refresher</li></ul><h2>Take a look inside</h2><div class="os-previews"><div class="os-preview"><span class="os-tag">Sample page</span><h3>Linear equations — worked example</h3><p>Solve 2x + 5 = 17.</p><p>Step 1 — undo the +5: 2x = 12.<br>Step 2 — undo the ×2: x = 6.<br>Check: 2(6) + 5 = 17.</p><p>Why it works: an equation stays balanced when you do the same thing to both sides.</p></div><div class="os-preview os-preview-blur"><span class="os-tag">Preview — blurred</span><h3>Top Traps — sign errors</h3><div class="os-blur" aria-hidden="true"><p>The most common lost points in SAT math are sign slips...</p><p>Trap 1 — distributing a minus across a bracket...</p><p>Trap 2 — moving a term across the equals sign...</p></div></div><div class="os-preview os-preview-grey"><span class="os-tag">Preview — greyed</span><h3>&ldquo;Do I Know It?&rdquo; — Quadratics refresher</h3><div class="os-blur" aria-hidden="true"><p>Can you factor x&sup2; + 5x + 6 without looking?</p><p>Can you find the vertex of a parabola from its equation?</p><p>Flip back to the concept page if any answer is a no.</p></div></div></div><div class="os-buy"><p class="os-price">The Complete SAT Math PDF Guide — <span>$37</span></p><p>One-time · a PDF guide, emailed to you. Yours to keep.</p><button type="button" class="os-buy-btn" data-os-buy-guide>Get the Guide — $37</button><p class="os-trust">You&rsquo;re only charged for the option you pick — the total you see is the total you pay. Nothing beyond what&rsquo;s selected.</p><p class="os-trust">Checkout isn&rsquo;t open yet — enrollment hasn&rsquo;t opened, so there&rsquo;s nothing to pay today. Your cart is saved, so you can come back later.</p><p class="os-trust">Joining the Academy? The expanded $37 Guide is included free with any Academy plan. <a href="/">See SAT Math Academy</a>.</p></div></main>`;

  function renderGuidePage() {
    var root = document.querySelector("[data-generated-space-root]");
    if (!root) return;
    document.title = "The Complete SAT Math PDF Guide — OutScore Math";
    if (document.querySelector("[data-os-guide]")) { root.style.display = "none"; return; }
    root.style.display = "none";
    var page = document.createElement("div");
    page.setAttribute("data-os-guide", "1");
    page.className = "os-guidepage";
    page.innerHTML = GUIDE_HTML;
    document.body.appendChild(page);
    var btn = page.querySelector("[data-os-buy-guide]");
    if (btn) btn.addEventListener("click", function () {
      try { sessionStorage.setItem("os-add-guide", "1"); } catch (e) {}
      location.assign("/");
    });
  }

  function maybeAddGuideFromStorage() {
    var flag = null;
    try { flag = sessionStorage.getItem("os-add-guide"); } catch (e) {}
    if (!flag) return;
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var label = btns[i].getAttribute("aria-label") || btns[i].textContent || "";
      if (label.indexOf("Add The Complete SAT Math PDF Guide to your saved cart") !== -1) {
        try { sessionStorage.removeItem("os-add-guide"); } catch (e) {}
        btns[i].click();
        return;
      }
    }
  }

  /* Guide links always do a real navigation to /guide. */
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('a[href="/guide"]') : null;
    if (t) { ev.preventDefault(); location.assign("/guide"); }
  }, true);

  /* ---------------- main pass ---------------- */
  function pass() {
    try {
      if (isGuidePath()) { renderGuidePage(); return; }
      applyTextRules(document.body);
      applyPatternRules(document.body);
      patchAria();
      hideGuide();
      patchAcademyCard();
      patchGoldRows();
      patch700();
      patchSchedule();
      patchWaitlist();
      patchUpgrade();
      patchCartButtons();
      patchNav();
      patchStickyBar();
      maybeAddGuideFromStorage();
    } catch (e) { /* never break the page */ }
  }

  var scheduled = false;
  function schedulePass() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; pass(); }, 120);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", pass);
  } else {
    pass();
  }
  window.addEventListener("load", pass);
  if (window.MutationObserver) {
    var observer = new MutationObserver(function () { schedulePass(); });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
})();
