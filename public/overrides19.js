// overrides19.js — Dec 15, 2026: phone-card regrouping (site-owner ruling, Dec 15, 2026). Dec 15 batch: Academy intro moved to a standalone line under the workshops row (Gold only); workshop recordings folded into the workshops point; year-round line shortened with holiday note in its expanded area; teaching-weeks count removed site-wide, replaced by a #schedule link (removeWeeksCount, runs before the phone-width guard).
//
// PHONE CARDS ONLY (the <article> comparison cards). The desktop table is
// never touched: every one of these lines stays its own table row there.
//
// Owner ruling, in full:
//  * "Full Academy access" is a TOP-LEVEL expandable row on the One Year
//    Gold Mastery card AND on the 12 Weeks card (both include Academy
//    access): dropdown arrow on the left, label, green check circle on the
//    RIGHT, taking part in the alternating light/dark striping. It must not
//    appear as a left-check sub-item with an "Included in ..." line, and
//    must not sit inside the workshops row.
//  * The Academy-content rows are what Academy access consists of, so they
//    move into the "Full Academy access" row's expanded area, each keeping
//    its own line and its own green check on the RIGHT:
//      - Over 11 hours of long-form video lectures and lessons
//      - Practice bank — questions for all 59 concepts
//      - Every question with a full step-by-step solution
//      - Every question mapped to its concept
//      - Filter by concept and difficulty — drill exactly your gaps
//    (The Complete SAT Math PDF Guide stays a top-level row: it is a
//    separate $37 PDF product, not Academy content. "Unlimited email help"
//    also stays top-level: it is a support channel, not something inside
//    the Academy.)
//  * "Four quarterly 30-minute check-ins with parent, student, and
//    instructor" is a standalone TOP-LEVEL row on the Gold card (arrow
//    left, label, green check RIGHT, striping) — not nested under the
//    workshops row, no left-check "Included in ..." rendering. Its expanded
//    area holds its explanation paragraph.
//  * The workshops row ("A full year of the rolling live workshops")
//    expanded area holds ONLY its "12 months of the rolling live
//    workshops, starting from when you join ..." explanation paragraph.
//
// BEFORE (what the owner saw on her iPhone): both rows were overrides.js
// markup (patchGoldRows) — a plain <div> with the label on the left and a
// green check circle + "Included in One Year Gold" text on the right —
// sitting inside the workshops row's expanded area, where the "12 months ..."
// paragraph belongs. overrides17.js tried to move them out as plain <div>s,
// but that left them without a dropdown arrow, without a button, still
// carrying the "Included in ..." line, and outside the alternating
// striping. This file rebuilds both rows by CLONING a real bundle row
// (arrow left, label, green check right), so they are true standalone
// rows, and restripes the list to the new order.
//
// How it works: the bundle is React, so it can wipe or move these nodes on
// expand/collapse. This file therefore re-applies itself on a
// MutationObserver, on click and on resize, and remembers whether each
// rebuilt row was open so a rebuild does not close a row the visitor just
// opened. A cloned button is not a React node (cloneNode copies no React
// handlers), so this file toggles its own rows itself. Idempotent.
(function () {
  "use strict";
  if (window.__ov19Done) return;
  window.__ov19Done = true;

  var ACADEMY_LABEL = "Full Academy access";
  var CHECKINS_LABEL = "Four quarterly 30-minute check-ins with parent, student, and instructor";
  var WORKSHOPS_LABEL = "A full year of the rolling live workshops"; var RECORDINGS_LABEL = "Every workshop recording — including recordings from before you joined"; var YEARRND_LABEL = "Live workshops run year-round, skipping holiday weeks"; var YEARRND_SHORT = "Live workshops run year-round";
  var LIVE_LABEL = "Live workshops — all 59 concepts, taught live";

  var ACADEMY_ROWS = [
    "Over 11 hours of long-form video lectures and lessons",
    "Practice bank — questions for all 59 concepts",
    "Every question with a full step-by-step solution",
    "Every question mapped to its concept",
    "Filter by concept and difficulty — drill exactly your gaps"
  ];

  var FEATURE_LABELS = [
    LIVE_LABEL,
    WORKSHOPS_LABEL,
    ACADEMY_LABEL,
    CHECKINS_LABEL,
    "Over 11 hours of long-form video lectures and lessons",
    "Practice bank — questions for all 59 concepts",
    "Every question with a full step-by-step solution",
    "Every question mapped to its concept",
    "Filter by concept and difficulty — drill exactly your gaps",
    "The Complete SAT Math PDF Guide",
    "Unlimited email help",
    "Weekly assessment after each live session",
    "Free two-page concept summary",
    "700 promise",
    "Live workshops run year-round, skipping holiday weeks", "Live workshops run year-round",
    "Every workshop we run in your 12 months — repeats included",
    "Progress report when you retake the assessment",
    "Weekly progress report — practice done, questions right and wrong, and the concepts that still need work",
    "Every workshop recording — including recordings from before you joined",
    "Second sibling saves 50%",
    "Every student gets their own login",
    "One login for the whole family"
  ];

  var WORKSHOPS_PARA = "12 months of the rolling live workshops, starting from when you join: every Saturday session during your 12 months is included — join any Saturday, and every workshop recording is yours too. If the first score isn't the one, the next cycle is already included, with no second enrollment. 12 Weeks of Live Workshops covers one 12-week loop, so it gets an X here.";
  var ACADEMY_PARA = "Every lecture, every practice question, every step-by-step solution — the whole self-paced Academy, included with One Year Gold Mastery.";
  var CHECKINS_PARA = "Four 30-minute check-ins a year — parent, student, and instructor together — to review progress and set the next steps.";

  var state = window.__ov19State || (window.__ov19State = {});
  var scheduled = false;

  function norm(s) { return (s || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }

  function labelOfButton(btn) {
    var t = norm(btn.textContent);
    var best = null;
    for (var i = 0; i < FEATURE_LABELS.length; i++) {
      var l = FEATURE_LABELS[i];
      if (t.indexOf(l) === 0 && (!best || l.length > best.length)) best = l;
    }
    return best;
  }

  function isIncludedButton(btn) {
    var t = norm(btn.textContent);
    return t.indexOf("Not included") === -1 && t.indexOf("×") === -1 && t.indexOf("✕") === -1;
  }

  function containsFeatureButton(el) {
    var bs = el.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) { if (labelOfButton(bs[i])) return true; }
    return false;
  }

  function classify(article) {
    var h = article.querySelector("h2, h3");
    var t = h ? norm(h.textContent) : "";
    if (t.indexOf("One Year Gold") === 0) return "gold";
    if (t.indexOf("12 Weeks") === 0) return "twelve";
    var all = article.textContent || "";
    if (all.indexOf("$1,999") !== -1) return "gold";
    if (all.indexOf("$649") !== -1) return "twelve";
    return null;
  }

  function groupFor(btn, list) {
    var el = btn;
    while (el && el.parentElement !== list) el = el.parentElement;
    return el;
  }

  // One feature button per row group, or null when the element is a
  // container holding several rows (never move or clone a container).
  function singleRowGroup(btn, list, panel) {
    var g = null;
    if (panel && panel.contains(btn)) {
      var el = btn;
      while (el && el.parentElement !== panel) el = el.parentElement;
      g = el;
    } else {
      g = groupFor(btn, list);
    }
    if (!g) return null;
    var count = 0;
    var bs = g.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) { if (labelOfButton(bs[i])) count++; }
    return count === 1 ? g : null;
  }

  function rowsOf(article) {
    var btns = article.querySelectorAll("button");
    var feat = [];
    for (var i = 0; i < btns.length; i++) {
      var l = labelOfButton(btns[i]);
      if (l) feat.push({ btn: btns[i], label: l });
    }
    if (feat.length < 3) return null;
    var chain = [];
    var el = feat[0].btn;
    while (el) { chain.push(el); el = el.parentElement; }
    var list = null;
    for (var c = 0; c < chain.length; c++) {
      var cand = chain[c];
      var ok = true;
      for (var k = 1; k < feat.length; k++) { if (!cand.contains(feat[k].btn)) { ok = false; break; } }
      if (ok) { list = cand; break; }
    }
    if (!list || list.tagName === "BUTTON") return null;
    var tops = [], nested = [];
    for (var j = 0; j < feat.length; j++) {
      var f = feat[j];
      if (f.btn.closest && f.btn.closest("[data-os19-panel]")) { nested.push(f); continue; }
      var g = groupFor(f.btn, list);
      if (!g) continue;
      tops.push({ label: f.label, btn: f.btn, group: g });
    }
    return { list: list, tops: tops, nested: nested };
  }

  function topGroups(list) {
    var out = [];
    var kids = list.children;
    for (var i = 0; i < kids.length; i++) {
      if (containsFeatureButton(kids[i])) out.push(kids[i]);
    }
    return out;
  }

  function findTop(rows, label, mineOnly) {
    var found = null;
    for (var i = 0; i < rows.tops.length; i++) {
      var r = rows.tops[i];
      if (r.label !== label) continue;
      if (mineOnly && !r.group.hasAttribute("data-os19")) continue;
      if (!mineOnly && r.group.hasAttribute("data-os19")) continue;
      found = r;
      if (mineOnly) break;
      if (isIncludedButton(r.btn)) break;
    }
    return found;
  }

  function placeAfter(list, group, anchor) {
    if (!anchor || anchor === group) return;
    var next = anchor.nextSibling;
    if (group === next) return;
    if (next) list.insertBefore(group, next);
    else list.appendChild(group);
  }

  // Remove the old overrides.js / overrides17.js copies of the two rows,
  // wherever they sit in the card. Real bundle row buttons are protected.
  function cleanupStrays(article, rows) {
    var i, j, el;
    var o17 = article.querySelectorAll("[data-os17-row]");
    for (i = o17.length - 1; i >= 0; i--) { if (o17[i].parentNode) o17[i].parentNode.removeChild(o17[i]); }
    var targets = [ACADEMY_LABEL, CHECKINS_LABEL];
    for (var t = 0; t < targets.length; t++) {
      var els = article.querySelectorAll("div, li");
      for (j = els.length - 1; j >= 0; j--) {
        el = els[j];
        if (el.hasAttribute("data-os19") || (el.closest && el.closest("[data-os19]"))) continue;
        var txt = el.textContent || "";
        if (txt.indexOf(targets[t]) !== -1 && txt.indexOf("Included in One Year Gold") !== -1) {
          if (containsFeatureButton(el)) continue;
          if (el.parentNode) el.parentNode.removeChild(el);
        }
      }
    }
    for (var u = 0; u < 25; u++) {
      var found = null;
      var all = article.querySelectorAll("div, li, p, span");
      for (var w = 0; w < all.length; w++) {
        var cand = all[w];
        if (cand === article || cand === rows.list) continue;
        if (cand.hasAttribute("data-os19") || (cand.closest && cand.closest("[data-os19]"))) continue;
        if (cand.tagName === "BUTTON") continue;
        var ct = cand.textContent || "";
        var hit = false;
        for (var v = 0; v < targets.length; v++) { if (ct.indexOf(targets[v]) !== -1) { hit = true; break; } }
        if (!hit) continue;
        if (containsFeatureButton(cand)) continue;
        if (ct.indexOf("12 months of the rolling live workshops") !== -1) continue;
        found = cand;
        break;
      }
      if (!found) break;
      if (found.parentNode) found.parentNode.removeChild(found);
    }
  }

  // Gold workshops row: its expanded area holds ONLY the 12-months paragraph.
  function cleanWorkshopRows(article, rows, kind) { var rec = findTop(rows, RECORDINGS_LABEL, false); if (rec && rec.group && rec.group.parentNode) rec.group.parentNode.removeChild(rec.group); var yr = findTop(rows, YEARRND_LABEL, false) || findTop(rows, YEARRND_SHORT, false); if (yr && yr.btn) { var tw = document.createTreeWalker(yr.btn, NodeFilter.SHOW_TEXT, null); var tns = []; while (tw.nextNode()) tns.push(tw.currentNode); for (var i = 0; i < tns.length; i++) { if ((tns[i].nodeValue || "").indexOf(", skipping holiday weeks") !== -1) tns[i].nodeValue = (tns[i].nodeValue || "").split(", skipping holiday weeks").join(""); } var yps = yr.group.querySelectorAll("p"); for (var j = 0; j < yps.length; j++) { var yt = yps[j].textContent || ""; if (yt.indexOf("Workshops run year-round") !== -1 && yt.indexOf("Holiday weeks not included") === -1) { var tailIdx = yt.indexOf("so your"); var tail = tailIdx !== -1 ? yt.slice(tailIdx) : "your time is packed with live sessions, not long breaks between courses."; tail = tail.replace(/\s+/g, " ").trim(); if (tail.charAt(tail.length - 1) === ".") tail = tail.slice(0, -1); while (yps[j].firstChild) yps[j].removeChild(yps[j].firstChild); yps[j].appendChild(document.createTextNode("Workshops run year-round — " + tail + ". Holiday weeks not included. ")); var sa = document.createElement("a"); sa.href = "#schedule"; sa.textContent = "See schedule"; yps[j].appendChild(sa); yps[j].appendChild(document.createTextNode(".")); break; } } } if (kind === "twelve") { var lv = findTop(rows, LIVE_LABEL, false); if (lv) { var lps = lv.group.querySelectorAll("p"); for (var k = 0; k < lps.length; k++) { var lt = lps[k].textContent || ""; if (lt.indexOf("Every workshop teaches all 59 concepts live") !== -1 && lt.indexOf("before you joined") === -1) { lps[k].textContent = lt + " Every workshop recording is yours too, including recordings from before you joined."; break; } } } } } function cleanWorkshops(article, rows) {
    var w = findTop(rows, WORKSHOPS_LABEL, false);
    if (!w) return;
    var group = w.group;
    var explain = null;
    var ps = group.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].textContent || "").indexOf("12 months of the rolling live workshops") !== -1) { explain = ps[i]; break; }
    }
    if (explain) { if (explain.textContent.indexOf("before you joined") === -1) explain.textContent = explain.textContent.replace("every workshop recording is yours too", "every workshop recording is yours too, including recordings from before you joined");
      var panel = explain.parentElement;
      if (panel && panel !== group) {
        var kids = panel.children;
        for (var k = kids.length - 1; k >= 0; k--) { if (kids[k] !== explain) panel.removeChild(kids[k]); }
      } else {
        var kids2 = group.children;
        for (var m = kids2.length - 1; m >= 0; m--) {
          var ch = kids2[m];
          if (ch !== explain && !ch.contains(w.btn)) group.removeChild(ch);
        }
      }
    } else if (w.btn.getAttribute("aria-expanded") === "true") {
      var p = document.createElement("p");
      p.textContent = WORKSHOPS_PARA;
      var cls = paraClass(article);
      if (cls) p.className = cls;
      group.appendChild(p);
    }
  }

  function paraClass(article) {
    var ps = article.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].textContent || "").indexOf("12 months of the rolling live workshops") !== -1) return ps[i].className || "";
    }
    for (var j = 0; j < ps.length; j++) {
      if (ps[j].closest && ps[j].closest("article") === article && ps[j].textContent && ps[j].textContent.length > 40) return ps[j].className || "";
    }
    return "";
  }

  function makePara(article, text) {
    var p = document.createElement("p");
    p.textContent = text;
    var cls = paraClass(article);
    if (cls) p.className = cls;
    return p;
  }

  // Idempotent panel fills: add the paragraph only when it is missing.
  function ensureAcademyIntroLine(article, kind, workshopsGroup, list) { if (kind !== "gold" || !workshopsGroup || !list) return; var ps = article.querySelectorAll("[data-os19-panel] p"); for (var i = ps.length - 1; i >= 0; i--) { if ((ps[i].textContent || "").indexOf("Every lecture, every practice question") !== -1) ps[i].remove(); } var line = article.querySelector("[data-os19='academy-intro']"); if (!line) { line = makePara(article, ACADEMY_PARA); line.setAttribute("data-os19", "academy-intro"); } if (line.parentNode !== list || line.previousSibling !== workshopsGroup) list.insertBefore(line, workshopsGroup.nextSibling); } function fillAcademyPanel(panel, article, kind) {
    if (kind !== "gold") return;
    var ps = panel.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].textContent || "").indexOf("Every lecture, every practice question") !== -1) ps[i].remove();
    }
    /* Dec 15, 2026: intro moved out of the Academy panel - see ensureAcademyIntroLine. */
  }

  function fillCheckinsPanel(panel, article, kind) {
    var ps = panel.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].textContent || "").indexOf("Four 30-minute check-ins a year") !== -1) return;
    }
    panel.appendChild(makePara(article, CHECKINS_PARA));
  }

  function replaceLabelText(btn, oldLabel, newLabel) {
    var walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
    var node, done = false;
    while ((node = walker.nextNode())) {
      var v = node.nodeValue || "";
      if (v.indexOf(oldLabel) !== -1) { node.nodeValue = v.split(oldLabel).join(newLabel); done = true; }
    }
    if (done) return;
    var els = btn.querySelectorAll("*");
    for (var i = 0; i < els.length; i++) { if (norm(els[i].textContent) === oldLabel) { els[i].textContent = newLabel; return; } }
    var w2 = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
    var n2;
    while ((n2 = w2.nextNode())) { if (norm(n2.nodeValue)) { n2.nodeValue = newLabel; return; } }
  }

  // The bundle panel container of a row group, if it has one; otherwise null.
  // A donor explanation paragraph that sits directly in the group is dropped.
  function findPanel(group, btn) {
    var ps = group.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (btn.contains(p)) continue;
      var par = p.parentElement;
      if (par && par !== group) return par;
      if (p.parentNode) p.parentNode.removeChild(p);
      return null;
    }
    return null;
  }

  function attachToggle(btn, panel, key) {
    if (btn.hasAttribute("data-os19-toggle")) return;
    btn.setAttribute("data-os19-toggle", "1");
    btn.addEventListener("click", function () {
      var open = !state[key];
      state[key] = open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.style.display = open ? "" : "none";
      var arrow = btn.querySelector("svg");
      if (!arrow && btn.firstElementChild) arrow = btn.firstElementChild;
      if (arrow) arrow.style.transform = open ? "rotate(180deg)" : "";
      setTimeout(apply, 400);
    });
  }

  function setOpen(btn, panel, key) {
    var open = !!state[key];
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    panel.style.display = open ? "" : "none";
    var arrow = btn.querySelector("svg");
    if (!arrow && btn.firstElementChild) arrow = btn.firstElementChild;
    if (arrow) arrow.style.transform = open ? "rotate(180deg)" : "";
  }

  function buildPanel(group, btn, article, kind, key, fillFn, isClone) {
    var panel = group.querySelector("[data-os19-panel]");
    if (!panel) {
      panel = findPanel(group, btn);
      if (!panel) {
        panel = document.createElement("div");
        panel.setAttribute("data-os19-panel", "1");
        group.appendChild(panel);
      } else {
        panel.setAttribute("data-os19-panel", "1");
        while (panel.firstChild) panel.removeChild(panel.firstChild);
      }
      fillFn(panel, article, kind);
    } else {
      fillFn(panel, article, kind);
    }
    if (isClone) {
      attachToggle(btn, panel, kind + ":" + key);
      setOpen(btn, panel, kind + ":" + key);
    }
    return panel;
  }

  function ensureTopRow(article, kind, key, labelText, anchorGroup, fillFn) {
    var rows = rowsOf(article);
    if (!rows) return null;
    // A stale clone (React replaced its button, so the label is wrong) is rebuilt.
    var stale = article.querySelectorAll("[data-os19='" + key + "']");
    for (var s = 0; s < stale.length; s++) {
      var sb = stale[s].querySelector("button");
      if (!sb || labelOfButton(sb) !== labelText) {
        if (stale[s].parentNode) stale[s].parentNode.removeChild(stale[s]);
      }
    }
    rows = rowsOf(article);
    if (!rows) return null;
    var mine = findTop(rows, labelText, true);
    if (mine) {
      buildPanel(mine.group, mine.btn, article, kind, key, fillFn, true);
      placeAfter(rows.list, mine.group, anchorGroup);
      return mine.group;
    }
    var real = findTop(rows, labelText, false);
    if (real) {
      if (!isIncludedButton(real.btn)) {
        if (real.group.parentNode) real.group.parentNode.removeChild(real.group);
      } else {
        real.group.setAttribute("data-os19", key);
        buildPanel(real.group, real.btn, article, kind, key, fillFn, false);
        placeAfter(rows.list, real.group, anchorGroup);
        return real.group;
      }
      rows = rowsOf(article);
      if (!rows) return null;
    }
    var donor = null;
    for (var i = 0; i < rows.tops.length; i++) {
      var d = rows.tops[i];
      if (d.group.hasAttribute("data-os19")) continue;
      if (!isIncludedButton(d.btn)) continue;
      if (!singleRowGroup(d.btn, rows.list, null)) continue;
      donor = d;
      break;
    }
    if (!donor) return null;
    var clone = donor.group.cloneNode(true);
    clone.removeAttribute("id");
    var idEls = clone.querySelectorAll("[id]");
    for (var m = 0; m < idEls.length; m++) idEls[m].removeAttribute("id");
    clone.setAttribute("data-os19", key);
    var cbtn = null;
    var cbtns = clone.querySelectorAll("button");
    for (var n = 0; n < cbtns.length; n++) { if (labelOfButton(cbtns[n]) === donor.label) { cbtn = cbtns[n]; break; } }
    if (!cbtn && cbtns.length) cbtn = cbtns[0];
    if (!cbtn) return null;
    cbtn.setAttribute("data-os19-btn", "1");
    cbtn.removeAttribute("aria-controls");
    cbtn.removeAttribute("aria-labelledby");
    cbtn.removeAttribute("aria-describedby");
    replaceLabelText(cbtn, donor.label, labelText);
    buildPanel(clone, cbtn, article, kind, key, fillFn, true);
    placeAfter(rows.list, clone, anchorGroup);
    return clone;
  }

  function moveAcademyRows(article, kind, acadGroup) {
    if (!acadGroup) return;
    var panel = acadGroup.querySelector("[data-os19-panel]");
    if (!panel) return;
    var rows = rowsOf(article);
    if (!rows) return;
    var desired = [];
    for (var i = 0; i < ACADEMY_ROWS.length; i++) {
      var label = ACADEMY_ROWS[i];
      var btn = null;
      var btns = article.querySelectorAll("button");
      for (var j = 0; j < btns.length; j++) { if (labelOfButton(btns[j]) === label) { btn = btns[j]; break; } }
      if (!btn) continue;
      if (acadGroup.contains(btn)) {
        var g1 = singleRowGroup(btn, rows.list, panel);
        if (g1) desired.push(g1);
        continue;
      }
      var g2 = singleRowGroup(btn, rows.list, null);
      if (g2) desired.push(g2);
    }
    for (var k = 0; k < desired.length; k++) {
      var want = desired[k];
      var cur = panel.children[k];
      if (cur !== want) panel.insertBefore(want, cur || null);
    }
  }

  // Restripe the top-level rows so the alternating light/dark pattern
  // follows the new order. Only acts when two distinct row backgrounds are
  // actually in use; nth-child striping already follows the DOM order.
  function restripe(rows) {
    try {
      var groups = topGroups(rows.list);
      if (groups.length < 2) return;
      var cols = [];
      for (var i = 0; i < groups.length; i++) {
        var c = window.getComputedStyle(groups[i]).backgroundColor;
        if (!c || c === "rgba(0, 0, 0, 0)" || c === "transparent") {
          var b = groups[i].querySelector("button");
          if (b) c = window.getComputedStyle(b).backgroundColor;
        }
        cols.push(c);
      }
      var first = cols[0], second = null;
      for (var j = 1; j < cols.length; j++) { if (cols[j] && cols[j] !== first) { second = cols[j]; break; } }
      if (!first || !second) return;
      for (var k = 0; k < groups.length; k++) {
        var want = (k % 2 === 0) ? first : second;
        if (cols[k] !== want) {
          groups[k].style.backgroundColor = want;
          var bb = groups[k].querySelector("button");
          if (bb) {
            var bc = window.getComputedStyle(bb).backgroundColor;
            if (bc && bc !== "rgba(0, 0, 0, 0)" && bc !== "transparent" && bc !== want) bb.style.backgroundColor = want;
          }
        }
      }
    } catch (err) { /* striping must never break the page */ }
  }

  function processCard(article) {
    var kind = classify(article);
    if (!kind) return;
    var rows = rowsOf(article);
    if (!rows) return;
    cleanupStrays(article, rows);
    if (kind === "gold") cleanWorkshops(article, rows); cleanWorkshopRows(article, rows, kind);
    rows = rowsOf(article);
    if (!rows) return;
    var anchor = null;
    if (kind === "gold") {
      var w = findTop(rows, WORKSHOPS_LABEL, false);
      anchor = w ? w.group : (rows.tops[0] ? rows.tops[0].group : null);
    } else {
      var lv = findTop(rows, LIVE_LABEL, false);
      anchor = lv ? lv.group : (rows.tops[0] ? rows.tops[0].group : null);
    }
    var acadGroup = ensureTopRow(article, kind, "academy", ACADEMY_LABEL, anchor, fillAcademyPanel);
    if (acadGroup) moveAcademyRows(article, kind, acadGroup);
    if (kind === "gold" && acadGroup) { ensureAcademyIntroLine(article, kind, anchor, rows.list);
      ensureTopRow(article, kind, "checkins", CHECKINS_LABEL, acadGroup, fillCheckinsPanel);
    }
    var r2 = rowsOf(article);
    if (r2) restripe(r2);
  }

  function removeWeeksCount() { try { if (!document.body) return; var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null); var nodes = []; while (w.nextNode()) nodes.push(w.currentNode); for (var i = 0; i < nodes.length; i++) { var n = nodes[i]; if (!n.parentNode) continue; if (n.parentNode.closest && n.parentNode.closest("article")) continue; var pn = n.parentNode.nodeName || ""; if (pn === "SCRIPT" || pn === "STYLE" || pn === "A") continue; var t = n.nodeValue || ""; var m = t.match(/(?:about\s+)?42(?:[–\-]| to )44 teaching weeks a year/); if (!m) continue; var frag = document.createDocumentFragment(); frag.appendChild(document.createTextNode(t.slice(0, m.index))); var a = document.createElement("a"); a.href = "#schedule"; a.textContent = "See schedule"; frag.appendChild(a); frag.appendChild(document.createTextNode(t.slice(m.index + m[0].length))); n.parentNode.replaceChild(frag, n); } } catch (e) {} } function apply() {
    try {
      removeWeeksCount();if(window.__ov19IsSettled&&window.__ov19IsSettled())return;
      var articles = document.querySelectorAll("article");
      for (var i = 0; i < articles.length; i++) {
        try { processCard(articles[i]); } catch (e) { /* one card must not stop the others */ }
      }
    } catch (e) { /* never break the page */ }
  
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; apply(); }, 250);
  }

  function start() {
    apply();
    var tries = 0;
    var timer = setInterval(function () {
      apply();
      if (++tries >= 60) clearInterval(timer);
    }, 500);
    if (window.MutationObserver) {
      new MutationObserver(function () { schedule(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    }
    document.addEventListener("click", function () { setTimeout(apply, 400); }, true);
    window.addEventListener("resize", function () {if(innerWidth===window.__ov19W)return;window.__ov19W=innerWidth; setTimeout(apply, 400); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
window.__ov19IsSettled=function(a,i,k,p,t,u,j,m,rows,found){try{a=document.querySelectorAll("article");rows=["long-form","Practice","step-by-step","mapped","Filter"];found=0;for(i=0;i<a.length;i++){t=a[i].textContent;k=(t.indexOf("$1,999")>=0)?"gold":(t.indexOf("$649")>=0)?"12wk":null;if(!k)continue;found=1;if(t.indexOf("Every workshop recording — including recordings from before you joined")>=0)return!1;if(t.indexOf(", skipping holiday weeks")>=0)return!1;if(k==="gold"){var q=a[i].querySelector("[data-os19='academy-intro']");if(!q||(q.closest&&q.closest("[data-os19-panel]")))return!1;}var ps=a[i].querySelectorAll("p");for(var n=0;n<ps.length;n++){var pt=ps[n].textContent||"";if(pt.indexOf("12 months of the rolling live workshops")>=0&&pt.indexOf("before you joined")<0)return!1;if(pt.indexOf("Every workshop teaches all 59 concepts live")>=0&&pt.indexOf("before you joined")<0)return!1;if(pt.indexOf("Workshops run year-round")>=0&&pt.indexOf("Holiday weeks not included")<0)return!1;}if(!a[i].querySelector("[data-os19='academy']"))return!1;if(k==="gold"&&!a[i].querySelector("[data-os19='checkins']"))return!1;p=a[i].querySelectorAll("[data-os19-panel]");if(!p.length)return!1;u="";for(j=0;j<p.length;j++)u+=p[j].textContent;for(m=0;m<rows.length;m++)if(u.indexOf(rows[m])<0)return!1;}return!!found;}catch(e){return!1;}};
