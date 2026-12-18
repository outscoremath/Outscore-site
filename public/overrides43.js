// overrides43.js
// Fixed bars (Dec 18 owner rulings). Reversible layer - touches nothing else.
// 1) Top fixed bar: the "Free SAT Math Assessment" link becomes "Join the Academy"
//    and now goes to the /join page (lead capture + what's-inside + plans).
//    The element's own click handler still goes to the assessment, so the
//    layer also intercepts plain clicks and navigates to /join.
// 2) Bottom fixed bar: its "Join the Academy" button becomes
//    "Claim your free two-page summary".
// 3) Claim opens the site's own free-sheet lead form (name, email, phone and
//    student's SAT test date - all four required) and, on submit, the site
//    saves the lead exactly as its own form does (kind "sheet", shown in the
//    owner dashboard) and emails the two-page summary PDF. The PDF is not
//    hosted as a public download on the site, so this layer deliberately
//    adds no download link and no mailto link.
// Defensive, idempotent: top-frame only, runs on load and re-checks briefly.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try {
    if (window.top !== window.self) return;
  } catch (e) {
    return;
  }
  if (window.__OS43) return;
  window.__OS43 = true;

  function textOf(el) {
    return ((el.textContent || '') + '').replace(/\s+/g, ' ').trim();
  }

  function isFixedAtBottom(el) {
    var node = el;
    var depth = 0;
    while (node && depth < 8) {
      var pos = '';
      try { pos = window.getComputedStyle(node).position; } catch (e) { pos = ''; }
      if (pos === 'fixed') {
        var r = node.getBoundingClientRect();
        if (r.bottom >= window.innerHeight - 160 && r.top > window.innerHeight / 2) return true;
        return false;
      }
      node = node.parentElement;
      depth++;
    }
    return false;
  }

  function goJoin(ev) {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    ev.stopPropagation();
    window.location.assign('/join');
  }

  function fixTopBar() {
    var links = document.querySelectorAll('a');
    var i, el, r;
    for (i = 0; i < links.length; i++) {
      el = links[i];
      if (textOf(el) !== 'Free SAT Math Assessment') continue;
      r = el.getBoundingClientRect();
      if (r.top > 200) continue;
      el.textContent = 'Join the Academy';
      el.setAttribute('href', '/join');
      if (!el.getAttribute('data-os43-top')) {
        el.setAttribute('data-os43-top', '1');
        el.addEventListener('click', goJoin, true);
      }
      return true;
    }
    return false;
  }

  function sheetButton() {
    var btns = document.querySelectorAll('button');
    var i;
    for (i = 0; i < btns.length; i++) {
      if (textOf(btns[i]) === 'Send me the free sheet') return btns[i];
    }
    return null;
  }

  function sheetCard(btn) {
    var node = btn;
    var depth = 0;
    while (node && depth < 8) {
      if (node.textContent && node.textContent.indexOf('The free two-page concept summary') !== -1) return node;
      node = node.parentElement;
      depth++;
    }
    return btn.parentElement || btn;
  }

  function sheetSelect(card) {
    return card ? card.querySelector('select') : null;
  }

  function showDateNote(card, sel) {
    if (!card || card.querySelector('[data-os43-note]')) return;
    var note = document.createElement('div');
    note.setAttribute('data-os43-note', '1');
    note.style.color = '#b91c1c';
    note.style.fontSize = '0.9em';
    note.style.marginTop = '0.35em';
    note.textContent = "Please pick the student's SAT test date - all four fields are required.";
    var parent = sel.parentElement || card;
    parent.appendChild(note);
  }

  function hideDateNote(card) {
    if (!card) return;
    var note = card.querySelector('[data-os43-note]');
    if (note && note.parentElement) note.parentElement.removeChild(note);
  }

  function makeDateRequired(card) {
    var sel = sheetSelect(card);
    if (!sel) return;
    try { sel.required = true; } catch (e) {}
    var opt = sel.options && sel.options[0];
    if (opt && opt.textContent.indexOf('(optional)') !== -1) {
      opt.textContent = 'Pick the test date';
    }
    if (!sel.getAttribute('data-os43-change')) {
      sel.setAttribute('data-os43-change', '1');
      sel.addEventListener('change', function () { hideDateNote(card); });
    }
  }

  function guardSheetSubmit(btn) {
    if (!btn || btn.getAttribute('data-os43-guard')) return;
    btn.setAttribute('data-os43-guard', '1');
    btn.addEventListener('click', function (ev) {
      var card = sheetCard(btn);
      var sel = sheetSelect(card);
      if (sel && !sel.value) {
        ev.preventDefault();
        ev.stopPropagation();
        makeDateRequired(card);
        showDateNote(card, sel);
        try { sel.focus(); } catch (e) {}
      }
    });
  }

  var highlightTimer = null;
  function openSheetForm(ev) {
    if (ev) {
      ev.preventDefault();
      ev.stopPropagation();
    }
    var btn = sheetButton();
    if (!btn) return;
    var card = sheetCard(btn);
    makeDateRequired(card);
    guardSheetSubmit(btn);
    try {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) {
      try { card.scrollIntoView(); } catch (e2) {}
    }
    try {
      card.style.outline = '3px solid #d97706';
      card.style.outlineOffset = '6px';
    } catch (e) {}
    if (highlightTimer) clearTimeout(highlightTimer);
    highlightTimer = setTimeout(function () {
      try { card.style.outline = ''; card.style.outlineOffset = ''; } catch (e) {}
    }, 4000);
    setTimeout(function () {
      var input = card.querySelector('input');
      if (input) { try { input.focus(); } catch (e) {} }
    }, 600);
  }

  function fixBottomBar() {
    var links = document.querySelectorAll('a');
    var i, el;
    for (i = 0; i < links.length; i++) {
      el = links[i];
      if (textOf(el) !== 'Join the Academy') continue;
      if (!isFixedAtBottom(el)) continue;
      if (el.getAttribute('data-os43-claim')) return true;
      el.textContent = 'Claim your free two-page summary';
      el.setAttribute('href', '#free-resources');
      el.setAttribute('data-os43-claim', '1');
      el.addEventListener('click', openSheetForm);
      var btn = sheetButton();
      if (btn) { makeDateRequired(sheetCard(btn)); guardSheetSubmit(btn); }
      return true;
    }
    return false;
  }

  function run() {
    try { fixTopBar(); } catch (e) {}
    try { fixBottomBar(); } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  }
  window.addEventListener('load', run);
  run();

  var count = 0;
  var timer = setInterval(function () {
    run();
    if (++count >= 10) clearInterval(timer);
  }, 500);

  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    var observer = new MutationObserver(function () { run(); });
    try {
      observer.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function () { try { observer.disconnect(); } catch (e) {} }, 30000);
    } catch (e) {}
  }
})();
