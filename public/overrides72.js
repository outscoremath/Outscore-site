// overrides72.js — Dec 18, 2026, 10:57 PM EST.
// Restore the mobile detail panels for the three relabelled stack rows.
// (Owner iPhone defect report, Dec 18, 10:44 PM EST.)
// New layer only; no earlier layer is edited or deleted. It repairs the
// interaction between overrides60 and overrides68; it supersedes neither
// (both stay wired and keep doing their jobs).
//
// Root cause: overrides68 relabelled the practice-bank, Guide and Desmos
// rows (bank to "2,000+ question practice bank", Guide and Desmos to
// "BONUS: ..."), but overrides60 matches mobile rows by its 15 hardcoded
// OLD labels, so it can no longer find those three rows. Its 1-second
// orphan-panel cleanup then DELETES those three rows' mobile panels
// ([data-os60-panel]) from the DOM, because their rows are not in its
// found list. The chevron (added on an earlier pass, before the relabel)
// and its toggle survive, so tapping the row flips the chevron up but
// shows no panel — exactly what the owner saw. Rows whose labels never
// changed (e.g. "11+ hours of video lessons", "Word problems become
// pictures") still show their bodies, because overrides60 still finds them.
// This layer owns those three rows' mobile panels:
//   - It finds each mobile row by its NEW label.
//   - It builds a panel [data-os72-panel] as a sibling directly after the
//     row (a different marker from [data-os60-panel], so overrides60's
//     orphan cleanup, which only queries [data-os60-panel], never touches
//     it), styled exactly like overrides60's panels (dark #0A2138, 8px
//     radius, 12px 14px padding, 15px/1.55, #E2E8F0), containing a <p>
//     with the row's body text.
//   - The body text is sourced at runtime from the matching DESKTOP
//     dropdown (the same ancestor-walk overrides60 uses, but matched by
//     the NEW label), with the verified text as fallback.
//   - It keeps the panel's visibility in sync with the row's chevron
//     (chevron up = open, down = closed) on a 1-second interval, and binds
//     a click sync on the row so the panel opens immediately on tap.
//   - The other 12 rows are left to overrides60, which still finds and
//     maintains them; this layer never creates a second panel next to a
//     working overrides60 panel.
// Re-apply on a 1-second interval (never expires) + MutationObserver.
// Revert: delete this file and remove its <script> tag (the three panels go empty again).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os72) return;
  window.__os72 = true;
  window.__os72Fixed = 0;
  var UP = '\u25B4';
  var ROWS = [
    { label: '2,000+ question practice bank', fallback: '35 questions for every one of the 59 concepts we teach — each with instant feedback and a full step-by-step solution. Questions can be filtered by concept and by level of difficulty.' },
    { label: 'BONUS: The full Guide, included', fallback: 'A 140-page downloadable guide, included free with the Academy. Every concept is explained plainly in a few lines, with 235 worked examples at rising difficulty levels and 295 practice problems, each with workspace under it and a full step-by-step answer key. Download it to a phone for on-the-go study, or print it - it is the whole course in your student’s pocket.' },
    { label: 'BONUS: The Desmos course — included', fallback: 'The complete course on the calculator built into the test: every button from absolute zero, word problems turned into graphs, and the hardest questions solved in Desmos, step by step.' }
  ];
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function stripMarks(s) { return norm(s).replace(/[\u2713\u25BE\u25B4\u25B8\u25BA]/g, '').trim(); }
  function isInMobileWrapper(el) {
    var n = el;
    while (n && n !== document.body) {
      if (n.tagName === 'ARTICLE' && (n.getAttribute('aria-label') || '').indexOf('SAT Math Academy') !== -1) return true;
      if (n.classList && n.classList.contains('lg:hidden')) return true;
      n = n.parentElement;
    }
    return false;
  }
  function findMobileRow(label) {
    var wanted = stripMarks(label);
    var marked = document.querySelectorAll('[data-os58-row]');
    for (var a = 0; a < marked.length; a++) {
      if (!isInMobileWrapper(marked[a])) continue;
      var spans = marked[a].querySelectorAll('span');
      for (var s = 0; s < spans.length; s++) {
        if (stripMarks(spans[s].textContent) === wanted) return marked[a];
      }
    }
    var divs = document.querySelectorAll('div');
    for (var d = 0; d < divs.length; d++) {
      if (!isInMobileWrapper(divs[d])) continue;
      var kids = divs[d].children;
      for (var c = 0; c < kids.length; c++) {
        if (kids[c].tagName !== 'SPAN') continue;
        if (stripMarks(kids[c].textContent) === wanted) return divs[d];
      }
    }
    return null;
  }
  function bodyFromButton(btn, label) {
    var node = btn;
    for (var level = 0; level < 2; level++) {
      node = node.parentElement;
      if (!node) break;
      var els = node.querySelectorAll('div, p');
      for (var i = 0; i < els.length; i++) {
        if (els[i].contains(btn)) continue;
        var t = norm(els[i].textContent);
        if (t.length > 20 && t.indexOf(label) !== 0) return t;
      }
    }
    var stripped = stripMarks(btn.textContent);
    var at = stripped.indexOf(label);
    if (at !== -1) {
      var after = stripped.slice(at + label.length).trim();
      if (after.length > 20) return after;
    }
    return '';
  }
  function desktopBody(label) {
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if (isInMobileWrapper(btns[i])) continue;
      var t = stripMarks(btns[i].textContent);
      if (t === label || t.indexOf(label) === 0) {
        var b = bodyFromButton(btns[i], label);
        if (b) return b;
      }
    }
    var stack = document.querySelectorAll('[data-ov24-stack] button');
    for (var j = 0; j < stack.length; j++) {
      var t2 = stripMarks(stack[j].textContent);
      if (t2 === label || t2.indexOf(label) === 0) {
        var b2 = bodyFromButton(stack[j], label);
        if (b2) return b2;
      }
    }
    return '';
  }
  function chevronOf(row) {
    var kids = row.children;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].getAttribute && kids[i].getAttribute('data-os60-chevron') === '1') return kids[i];
    }
    return null;
  }
  function syncPanel(row, panel) {
    var chev = chevronOf(row);
    var open = chev && chev.textContent === UP;
    panel.style.display = open ? 'block' : 'none';
    row.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function fixRow(spec, index) {
    var row = findMobileRow(spec.label);
    if (!row) return false;
    var bodyText = desktopBody(spec.label) || spec.fallback;
    var next = row.nextElementSibling;
    var panel = null;
    if (next && next.getAttribute && next.getAttribute('data-os72-panel') === '1' && next.getAttribute('data-os72-for') === spec.label) {
      panel = next;
    } else {
      if (next && next.getAttribute && next.getAttribute('data-os60-panel') === '1') {
        row.parentNode.removeChild(next);
      }
      panel = document.createElement('div');
      panel.setAttribute('data-os72-panel', '1');
      panel.setAttribute('data-os72-for', spec.label);
      panel.id = 'os72-panel-' + index;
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
      pEl.textContent = bodyText;
      panel.appendChild(pEl);
      row.parentNode.insertBefore(panel, row.nextSibling);
    }
    var p = panel.querySelector('p');
    if (p && p.textContent !== bodyText) p.textContent = bodyText;
    if (!p && bodyText) {
      var np = document.createElement('p');
      np.style.margin = '0';
      np.textContent = bodyText;
      panel.appendChild(np);
    }
    if (!row.getAttribute('data-os72-bound')) {
      row.setAttribute('data-os72-bound', '1');
      row.addEventListener('click', function () { syncPanel(row, panel); });
    }
    syncPanel(row, panel);
    return true;
  }
  function apply() {
    var n = 0;
    for (var i = 0; i < ROWS.length; i++) { if (fixRow(ROWS[i], i)) n++; }
    window.__os72Fixed = n;
  }
  apply();
  setInterval(apply, 1000);
  var deb = null;
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; apply(); }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
})();
