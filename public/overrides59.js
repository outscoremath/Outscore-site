// overrides59.js
// Dec 18, 2026 - owner order: expandable dropdowns on the MOBILE 15-row stack only.
// New layer only; no earlier layer is edited or deleted.
// (1) Targets only the overrides58 mobile stack: [data-os58-mobile-stack] / [data-os58-row].
//     Desktop ([data-ov24-stack]) is read-only here and is never changed.
// (2) Each mobile row header gets a chevron (down, flips to up when open) at its right end.
//     Tapping the header toggles a detail panel directly under that row; panels are
//     display:none until opened, so collapsed panels leave no empty gap. Rows toggle
//     independently - opening one never closes another.
// (3) Detail text is sourced at runtime from the matching DESKTOP stack row's dropdown
//     body, matched by label text, read with textContent - NOT innerText. The desktop
//     stack is display:none at phone widths, so innerText reads empty there; that exact
//     mistake caused a previous bug. If a label has no desktop body, a short plain
//     fallback (FALLBACK below, one or two sentences from the row's known meaning) is
//     used instead, and the panel is marked data-os59-source="fallback".
// (4) Styling matches the section: dark navy panel (#0A2138) inside the dark navy row
//     card (#0F2A4A), light slate text (#E2E8F0), 15px / 1.55 line height.
// (5) overrides58's self-check is not broken: the chevron is an <i> element, NOT a
//     <span>, so overrides58's spans[spans.length - 1] label lookup still finds the
//     label span, and the row headers stay <div>s with text, exactly as overrides58
//     built them (no <button> header is created here).
// (6) Persistence: overrides58 can rebuild its stack if the app re-renders, so this
//     layer re-applies with a MutationObserver plus a 500 ms interval, idempotently:
//     an existing chevron / panel is never duplicated, and a fallback panel is upgraded
//     to the desktop body as soon as the desktop stack is available.
// Revert: delete this file and its <script> tag in public/index.html, then redeploy.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os59) return;
  window.__os59 = true;

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function labelOfText(t) {
    return norm(t).replace(/\u2713/g, '').replace(/\u25BE/g, '').replace(/\u25B8/g, '').replace(/\u2304/g, '').replace(/\u25B4/g, '').trim();
  }

  // Fallbacks only: used ONLY when a label has no desktop dropdown body at runtime.
  // Every one of the 15 labels below has a desktop body in the live stack (9 in
  // overrides24.js, 6 more in overrides55.js), so these should not be the text shown.
  var FALLBACK = {
    'A complete Desmos course \u2014 built into the Academy': "The Desmos course is included in the Academy and teaches your teen to use the calculator built into the SAT, the same one they will use on test day.",
    'Start with a diagnosis': "The free assessment checks all 59 concepts and returns a score out of 800, plus the exact concepts costing your teen points, before a dollar is spent.",
    'A personal roadmap from your assessment': "The assessment results become a step-by-step study plan that starts with the concepts worth the most points.",
    'Put everything in order': "Lessons, practice, the Guide, and the Desmos course all follow the same 59-concept map, so your teen always works on the next right thing.",
    '11+ hours of video lessons': "Every concept has a short, focused video lesson that teaches it from the ground up, with no long lectures.",
    '2,065-question practice bank': "Every concept has 35 practice questions, with step-by-step solutions for every single one.",
    '24/7 AI instructor': "Your teen can ask questions any time, day or night, and get an instant step-by-step explanation.",
    'Explain every miss': "Every practice question carries a full step-by-step solution, and the 24/7 instructor answers questions the moment your teen is stuck.",
    'A new, timed SAT every week': "A brand-new, full-length, timed SAT every week keeps your teen sharp and shows exactly how their score is moving.",
    'Weekly parent report': "Every week, you get a clear report showing what your teen worked on, what they mastered, and what is still costing them points.",
    'The Desmos course': "The complete course that teaches your teen to solve SAT math in Desmos, built into the Academy at no extra cost.",
    'Word problems become pictures': "Type the problem in, watch it turn into a graph, and read the answer off the picture.",
    'The hardest questions, solved in Desmos': "The course ends where it matters most: the toughest questions on the test, worked through step by step in Desmos.",
    'Nothing extra to buy': "The course is inside every Academy plan, next to the lessons and the practice questions, with no add-on or upgrade.",
    '90 days to raise your score': "The Academy is built around a 90-day plan, enough time to close the gaps, build the habits, and walk into test day ready."
  };

  // Read the desktop stack's dropdown bodies, matched by label text.
  // textContent is used deliberately: the desktop stack is display:none at phone
  // widths, so innerText would read empty. Never use innerText here.
  function desktopBodies() {
    var map = {};
    var stack = document.querySelector('[data-ov24-stack]');
    if (!stack) return map;
    var btns = stack.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var label = labelOfText(btn.textContent);
      if (!label || map[label]) continue;
      var body = '';
      var row = btn.parentElement;
      if (row) {
        for (var j = 0; j < row.children.length; j++) {
          var child = row.children[j];
          if (child !== btn && child.tagName === 'DIV') { body = norm(child.textContent); break; }
        }
      }
      if (body) map[label] = body;
    }
    return map;
  }

  function mobileStack() { return document.querySelector('[data-os58-mobile-stack]'); }

  function transformRow(row, bodies, index) {
    var header = row.firstElementChild;
    if (!header || header.tagName !== 'DIV') return;
    var spans = header.querySelectorAll('span');
    var labelSpan = spans.length >= 2 ? spans[1] : (spans.length === 1 ? spans[0] : null);
    var label = labelSpan ? norm(labelSpan.textContent) : labelOfText(header.textContent);
    if (!label) return;
    var bodyText = bodies[label] || FALLBACK[label] || '';
    if (!bodyText) return;
    var source = bodies[label] ? 'desktop' : 'fallback';

    // Chevron: an <i>, NOT a <span> (see header note 5 above).
    var chev = header.querySelector('[data-os59-chevron]');
    if (!chev) {
      chev = document.createElement('i');
      chev.setAttribute('data-os59-chevron', '1');
      chev.setAttribute('aria-hidden', 'true');
      chev.textContent = '\u25BE';
      chev.style.fontStyle = 'normal';
      chev.style.color = '#F59E0B';
      chev.style.flexShrink = '0';
      chev.style.fontSize = '14px';
      chev.style.lineHeight = '1';
      chev.style.transition = 'transform 0.2s ease';
      header.appendChild(chev);
    }

    // Detail panel: a <div> directly under the row header, inside the row card.
    var panel = row.querySelector('[data-os59-panel]');
    var pEl = null;
    if (!panel) {
      panel = document.createElement('div');
      panel.setAttribute('data-os59-panel', '1');
      panel.id = 'os59-panel-' + index;
      panel.style.display = 'none';
      panel.style.background = '#0A2138';
      panel.style.borderRadius = '8px';
      panel.style.padding = '12px 14px';
      panel.style.margin = '10px 0 2px';
      panel.style.fontSize = '15px';
      panel.style.lineHeight = '1.55';
      panel.style.color = '#E2E8F0';
      panel.style.fontWeight = '400';
      pEl = document.createElement('p');
      pEl.style.margin = '0';
      panel.appendChild(pEl);
      row.appendChild(panel);
    } else {
      pEl = panel.querySelector('p');
    }
    // Upgrade a fallback panel to the desktop body once the desktop stack exists.
    if (pEl && (panel.getAttribute('data-os59-source') !== source || norm(pEl.textContent) !== bodyText)) {
      pEl.textContent = bodyText;
      panel.setAttribute('data-os59-source', source);
    }

    // Toggle, bound once per header. Rows toggle independently.
    if (!header.getAttribute('data-os59-bound')) {
      header.setAttribute('data-os59-bound', '1');
      header.style.cursor = 'pointer';
      header.setAttribute('role', 'button');
      header.setAttribute('tabindex', '0');
      header.setAttribute('aria-expanded', 'false');
      header.setAttribute('aria-controls', panel.id);
      var toggle = function () {
        var isOpen = panel.style.display !== 'none';
        panel.style.display = isOpen ? 'none' : 'block';
        chev.textContent = isOpen ? '\u25BE' : '\u25B4';
        header.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      };
      header.addEventListener('click', toggle);
      header.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); }
      });
    }
  }

  function apply() {
    try {
      var stack = mobileStack();
      if (!stack) return;
      var bodies = desktopBodies();
      var rows = stack.querySelectorAll('[data-os58-row]');
      for (var i = 0; i < rows.length; i++) transformRow(rows[i], bodies, i);
    } catch (e) { /* never break the page */ }
  }

  apply();
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n >= 240) clearInterval(iv); }, 500);
  if (window.MutationObserver) {
    var deb = null;
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; apply(); }, 300);
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
})();
