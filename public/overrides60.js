// overrides60.js
// Dec 18, 2026 - FIX for overrides59 (owner iPhone screenshot 7:44 PM EST showed the
// overrides58 mobile stack with all rows and green checks, but NO chevrons: os59's
// dropdown transformation never applied on the real phone render).
//
// CONFIRMED ROOT CAUSE, read from the committed live code (overrides58.js vs overrides59.js):
// (1) STACK SELECTOR MISMATCH. os58's buildStack() marks its stack
//     stack.setAttribute("data-os58-stack", "1") - there is NO data-os58-mobile-stack
//     attribute anywhere in os58. os59 looked for document.querySelector('[data-os58-mobile-stack]'),
//     which always returned null, so os59's apply() returned immediately on every run.
//     This alone is sufficient: zero chevrons, ever.
// (2) ROW STRUCTURE MISMATCH. os58's rows are flat flex DIVs: row = document.createElement("div");
//     row.setAttribute("data-os58-row", String(i + 1)); whose only children are a green check SPAN
//     and a label SPAN. The row itself IS the header; there is no header DIV inside it.
//     os59's transformRow required row.firstElementChild to be a DIV header, but the first child
//     is the check SPAN, so even with a matching stack selector it would have returned early.
// (3) LABEL / BODY-SOURCE MISMATCH. os58's 15 ROWS are the Academy TABLE's labels
//     ("The full Guide, included", "The Desmos course \u2014 included",
//     "24/7 AI instructor - instant answers, unlimited questions",
//     "A brand-new timed SAT-style test every Sunday", "A weekly progress report, written for parents",
//     "Works on any device \u2014 phone, tablet, or computer", etc.), NOT the [data-ov24-stack] labels
//     os59 used, and [data-ov24-stack] does not exist in the live DOM. os59's desktop-body map was
//     therefore empty and its FALLBACK map matched only 9 of the 15 real labels; for the other 6
//     its bodyText was '' and it returned before creating a chevron.
//     This was NOT a timing race: os59's interval (240 x 500 ms) and MutationObserver were fine,
//     and no runtime error killed it (its apply() is try/catch wrapped) - the selector never matched.
//
// FIX (this layer): find the mobile rows by their CONTENT inside the lg:hidden mobile wrapper
// (the 15 known labels below), not by os58's data attributes alone; source each row's detail
// text at runtime from the matching DESKTOP table row (textContent - the desktop table is
// display:none at phone widths, so innerText would read empty), with a short plain fallback
// per label if a desktop body is missing. The detail panel is inserted as a SIBLING directly
// after its row inside the stack: os58's row is a flex container, so a panel inside the row
// would lay out sideways next to the check/label instead of under the row.
// os58's self-check is not broken: the chevron is an <i> element, NOT a <span>, so os58's
// spans[spans.length - 1] label lookup still finds the label span, and the row headers stay
// <div>s with their label spans intact (no <button> header is created here).
// New layer only; no earlier layer is edited or deleted.
// Revert: delete this file and its <script> tag in public/index.html, then redeploy.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os60) return;
  window.__os60 = true;
  window.__os60ChevronCount = 0;
  window.__os60RowCount = 0;
  window.__os60AppliedAt = 0;

  // The 15 labels os58 actually builds, in os58's ROWS order (Academy table labels).
  var LABELS = [
    '11+ hours of video lessons',
    '2,065-question practice bank',
    'The full Guide, included',
    'The Desmos course \u2014 included',
    'Word problems become pictures',
    'The hardest questions, solved in Desmos',
    'Nothing extra to buy',
    '24/7 AI instructor - instant answers, unlimited questions',
    'Explain every miss',
    'A brand-new timed SAT-style test every Sunday',
    'Start with a diagnosis',
    'A personal roadmap from your assessment',
    'Put everything in order',
    'A weekly progress report, written for parents',
    'Works on any device \u2014 phone, tablet, or computer'
  ];

  // Fallbacks only: used ONLY when a label has no desktop body at runtime.
  var FALLBACK = {
    '11+ hours of video lessons': "Every SAT math concept is taught one concept at a time in long-form video, 11+ hours in total, explained step by step.",
    '2,065-question practice bank': "35 questions for every one of the 59 concepts, each with instant feedback and a full step-by-step solution.",
    'The full Guide, included': "A 140-page downloadable guide is included free with the Academy, explaining every concept plainly with worked examples and practice problems.",
    'The Desmos course \u2014 included': "The complete course on the calculator built into the test, from absolute zero through the hardest questions solved in Desmos.",
    'Word problems become pictures': "Type the problem in, watch it turn into a graph, and read the answer off the picture.",
    'The hardest questions, solved in Desmos': "The course ends with the toughest questions on the test, worked through step by step in Desmos.",
    'Nothing extra to buy': "The course is inside every Academy plan, next to the lessons and the practice questions, with no add-on or upgrade.",
    '24/7 AI instructor - instant answers, unlimited questions': "Your teen can ask any question any time and get an instant answer, with unlimited questions, 24/7.",
    'Explain every miss': "Every practice question carries a full step-by-step solution, and the 24/7 instructor answers questions the moment your teen is stuck.",
    'A brand-new timed SAT-style test every Sunday': "A full math test under real timing every Sunday, with an immediate score out of 800 and the concepts to work on.",
    'Start with a diagnosis': "The free assessment reads all 59 concepts and returns a score out of 800, plus the exact concepts costing your teen points.",
    'A personal roadmap from your assessment': "The assessment results become a step-by-step study plan that starts with the concepts worth the most points.",
    'Put everything in order': "Lessons, practice, the Guide, and the Desmos course all follow the same 59-concept map, so your teen always works on the next right thing.",
    'A weekly progress report, written for parents': "Every week, you get a clear report showing what your teen practiced, what they got right, and where they are stuck.",
    'Works on any device \u2014 phone, tablet, or computer': "Nothing to install; the same login works on any device, so practice fits the minutes your teen actually has."
  };

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function stripMarks(t) { return norm(t).replace(/[\u2713\u25BE\u25B4\u25B8\u2304]/g, '').trim(); }
  function labelIndex(label) { for (var i = 0; i < LABELS.length; i++) if (LABELS[i] === label) return i; return -1; }

  function isInMobileWrapper(el) {
    var a = el;
    while (a) { var c = a.className; if (c && typeof c === 'string' && c.indexOf('lg:hidden') !== -1) return true; a = a.parentElement; }
    return false;
  }

  // Read a desktop button's detail body with textContent (NOT innerText: the desktop
  // table is display:none at phone widths, so innerText would read empty).
  function bodyFromButton(btn, label) {
    var anc = btn.parentElement;
    for (var level = 0; level < 2 && anc; level++) {
      var nodes = anc.querySelectorAll('div, p');
      for (var i = 0; i < nodes.length; i++) {
        var nd = nodes[i];
        if (nd.contains(btn)) continue;
        var t = norm(nd.textContent);
        if (t.length > 20) return t;
      }
      anc = anc.parentElement;
    }
    var stripped = stripMarks(btn.textContent);
    var idx = stripped.indexOf(label);
    if (idx !== -1) { var after = stripped.slice(idx + label.length).trim(); if (after.length > 20) return after; }
    return '';
  }

  // Desktop bodies, matched by label text, from the DESKTOP Academy table accordion
  // (the desktop render of the same 15 items). Secondary source: the ov24 explained
  // stack, if it exists, for any label the table did not supply.
  function desktopBodies() {
    var map = {};
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      if (isInMobileWrapper(btn)) continue;
      var stripped = stripMarks(btn.textContent);
      for (var j = 0; j < LABELS.length; j++) {
        var label = LABELS[j];
        if (map[label]) continue;
        if (stripped !== label && stripped.indexOf(label) !== 0) continue;
        var body = '';
        try { body = bodyFromButton(btn, label); } catch (e) { body = ''; }
        if (body) map[label] = body;
      }
    }
    var ov = document.querySelector('[data-ov24-stack]');
    if (ov) {
      var b2 = ov.querySelectorAll('button');
      for (var k = 0; k < b2.length; k++) {
        var b = b2[k];
        var s2 = stripMarks(b.textContent);
        for (var m = 0; m < LABELS.length; m++) {
          var lab = LABELS[m];
          if (map[lab]) continue;
          if (s2 !== lab && s2.indexOf(lab) !== 0) continue;
          var body2 = '';
          try { body2 = bodyFromButton(b, lab); } catch (e) { body2 = ''; }
          if (body2) map[lab] = body2;
        }
      }
    }
    return map;
  }

  // Find the mobile rows by CONTENT: a row is a DIV inside the lg:hidden mobile wrapper
  // whose direct SPAN children include one of the 15 known labels. os58's own
  // [data-os58-row] marker is used as a second locator, never as the only one.
  // Desktop table rows are BUTTONs (excluded: not divs, and not inside the mobile wrapper).
  function findMobileRows() {
    var found = [];
    function addRow(row, label) {
      if (!row || labelIndex(label) === -1) return;
      for (var i = 0; i < found.length; i++) if (found[i].row === row) return;
      found.push({ row: row, label: label });
    }
    function labelOfRow(row) {
      var spans = row.querySelectorAll('span');
      for (var i = 0; i < spans.length; i++) { var t = norm(spans[i].textContent); if (labelIndex(t) !== -1) return t; }
      return '';
    }
    var marked = document.querySelectorAll('[data-os58-row]');
    for (var a = 0; a < marked.length; a++) { var mr = marked[a]; if (isInMobileWrapper(mr)) addRow(mr, labelOfRow(mr)); }
    var divs = document.querySelectorAll('div');
    for (var d = 0; d < divs.length; d++) {
      var dv = divs[d];
      if (!isInMobileWrapper(dv)) continue;
      var kids = dv.children;
      for (var c = 0; c < kids.length; c++) {
        if (kids[c].tagName !== 'SPAN') continue;
        var t = norm(kids[c].textContent);
        if (labelIndex(t) !== -1) { addRow(dv, t); break; }
      }
    }
    return found;
  }

  function transformRow(entry, bodies, index) {
    var row = entry.row;
    var label = entry.label;
    // Chevron: an <i>, NOT a <span> (os58's self-check uses spans[last] for the label).
    var chev = null;
    var kids = row.children;
    for (var i = 0; i < kids.length; i++) { if (kids[i].getAttribute && kids[i].getAttribute('data-os60-chevron') === '1') { chev = kids[i]; break; } }
    if (!chev) {
      chev = document.createElement('i');
      chev.setAttribute('data-os60-chevron', '1');
      chev.setAttribute('aria-hidden', 'true');
      chev.textContent = '\u25BE';
      chev.style.fontStyle = 'normal';
      chev.style.color = '#F59E0B';
      chev.style.flexShrink = '0';
      chev.style.fontSize = '14px';
      chev.style.lineHeight = '1';
      chev.style.transition = 'transform 0.2s ease';
      row.appendChild(chev);
    }
    var bodyText = bodies[label] || FALLBACK[label] || '';
    var source = bodies[label] ? 'desktop' : 'fallback';
    // Detail panel: a SIBLING directly after the row, inside the stack. The row is a
    // flex container, so a panel inside it would lay out sideways, not under the row.
    var panel = row.nextElementSibling;
    if (!(panel && panel.getAttribute && panel.getAttribute('data-os60-panel') === '1' && panel.getAttribute('data-os60-for') === label)) {
      panel = document.createElement('div');
      panel.setAttribute('data-os60-panel', '1');
      panel.setAttribute('data-os60-for', label);
      panel.id = 'os60-panel-' + index;
      panel.style.display = 'none';
      panel.style.background = '#0A2138';
      panel.style.borderRadius = '8px';
      panel.style.padding = '12px 14px';
      panel.style.margin = '8px 0 2px';
      panel.style.fontSize = '15px';
      panel.style.lineHeight = '1.55';
      panel.style.color = '#E2E8F0';
      panel.style.fontWeight = '400';
      var pEl = document.createElement('p');
      pEl.style.margin = '0';
      panel.appendChild(pEl);
      row.parentNode.insertBefore(panel, row.nextSibling);
    }
    var p = panel.querySelector('p');
    if (p && (panel.getAttribute('data-os60-source') !== source || norm(p.textContent) !== bodyText)) { p.textContent = bodyText; panel.setAttribute('data-os60-source', source); }
    if (!row.getAttribute('data-os60-bound')) {
      row.setAttribute('data-os60-bound', '1');
      row.style.cursor = 'pointer';
      row.setAttribute('tabindex', '0');
      row.setAttribute('aria-expanded', 'false');
      row.setAttribute('aria-controls', panel.id);
      var toggle = function () {
        var isOpen = panel.style.display !== 'none';
        panel.style.display = isOpen ? 'none' : 'block';
        chev.textContent = isOpen ? '\u25BE' : '\u25B4';
        row.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); } });
    }
    return !!chev;
  }

  function apply() {
    var rows = [];
    try { rows = findMobileRows(); } catch (e) { rows = []; }
    var bodies = {};
    try { bodies = desktopBodies(); } catch (e) { bodies = {}; }
    var count = 0;
    for (var i = 0; i < rows.length; i++) {
      try { if (transformRow(rows[i], bodies, i)) count++; } catch (e) { /* one row's failure must not stop the others */ }
    }
    // Remove orphan panels (their row was rebuilt away) - only when rows were found,
    // so a transient empty scan can never wipe live panels.
    if (rows.length > 0) {
      try {
        var panels = document.querySelectorAll('[data-os60-panel]');
        for (var j = 0; j < panels.length; j++) {
          var pn = panels[j];
          var prev = pn.previousElementSibling;
          var ok = false;
          if (prev) { for (var k = 0; k < rows.length; k++) { if (rows[k].row === prev && rows[k].label === pn.getAttribute('data-os60-for')) { ok = true; break; } } }
          if (!ok && pn.parentNode) pn.parentNode.removeChild(pn);
        }
      } catch (e) {}
    }
    // Self-verify: how many rows actually have a chevron child in the live DOM.
    window.__os60ChevronCount = count;
    window.__os60RowCount = rows.length;
    window.__os60AppliedAt = Date.now();
  }

  apply();
  setInterval(apply, 1000); // never expires: re-apply for the whole page lifetime
  if (window.MutationObserver) {
    var deb = null;
    var mo = new MutationObserver(function () { if (deb) return; deb = setTimeout(function () { deb = null; apply(); }, 250); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
})();
