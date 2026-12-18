// overrides52.js
// Claim PDF download box - wording fix (Dec 18, 2026). Reversible layer - touch
// only this file to undo it.
// overrides49 injects a "Your free two-page summary is ready" download box after
// a successful sheet claim, but its success-wording list ("check your inbox",
// "you are in", "thank you") does not include the app's actual confirmation
// text ("Done - your free two-page concept summary is on its way to your
// inbox. Print it and practice beside it."), so the box never appeared for a
// real claim (verified live Dec 18, 2026). This layer watches for that wording
// inside the free-sheet card itself and injects the same box. It does not
// edit overrides49 and does not touch any other form: the box is only added
// next to the sheet card's own success message, never before a claim.
(function () {
  'use strict';
  var SHEET_URL = '/assets/sheet.pdf';
  var BOX_ATTR = 'data-os52-pdf-box';
  var CARD_HEADING = 'the free two-page concept summary';
  var BUTTON_TEXT = 'send me the free sheet';
  var PHRASES = [
    'on its way to your inbox',
    'on the way to your inbox',
    'is on its way',
    'check your inbox',
    'you are in',
    "you're in",
    'thank you'
  ];
  var done = false;

  function norm(t) {
    return (t || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function textOf(el) {
    return norm(el && el.textContent);
  }

  // True when node is the sheet card or inside it: an ancestor carries the
  // card heading or the sheet button text.
  function isSheetCard(node) {
    var n = node, depth = 0;
    while (n && depth < 10) {
      var t = textOf(n);
      if (t.indexOf(CARD_HEADING) !== -1) return true;
      if (t.indexOf(BUTTON_TEXT) !== -1) return true;
      n = n.parentElement;
      depth++;
    }
    return false;
  }

  function findSuccess() {
    var els = document.querySelectorAll('p,div,span,section');
    var best = null, bestLen = Infinity, i, j, t;
    for (i = 0; i < els.length; i++) {
      t = textOf(els[i]);
      if (!t || t.length > 500) continue;
      if (t.indexOf(BUTTON_TEXT) !== -1) continue;
      if (els[i].querySelector && els[i].querySelector('[data-os49-pdf-box],[' + BOX_ATTR + ']')) continue;
      for (j = 0; j < PHRASES.length; j++) {
        if (t.indexOf(PHRASES[j]) !== -1 && t.length < bestLen && isSheetCard(els[i])) {
          best = els[i]; bestLen = t.length;
        }
      }
    }
    return best;
  }

  function injectPdfBox(anchor) {
    if (!anchor || !anchor.parentElement) return false;
    if (document.querySelector('[data-os49-pdf-box]')) return true;
    if (document.querySelector('[' + BOX_ATTR + ']')) return true;
    if (anchor.parentElement.querySelector('[' + BOX_ATTR + ']')) return true;
    var box = document.createElement('div');
    box.setAttribute(BOX_ATTR, '1');
    box.style.marginTop = '16px';
    box.style.padding = '16px';
    box.style.border = '2px solid #d97706';
    box.style.borderRadius = '12px';
    box.style.background = '#fffbeb';
    var title = document.createElement('p');
    title.style.margin = '0 0 6px 0';
    title.style.fontWeight = '700';
    title.textContent = 'Your free two-page summary is ready.';
    var body = document.createElement('p');
    body.style.margin = '0 0 10px 0';
    body.textContent = 'Your claim was received. The summary is also emailed to you, but you do not have to wait for the email - open it right here:';
    var link = document.createElement('a');
    link.href = SHEET_URL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('data-os52-pdf-link', '1');
    link.style.fontWeight = '700';
    link.style.textDecoration = 'underline';
    link.textContent = 'Download your free two-page summary (PDF)';
    var note = document.createElement('p');
    note.style.margin = '10px 0 0 0';
    note.style.fontSize = '0.85em';
    note.textContent = 'Opens the two-page PDF in a new tab.';
    box.appendChild(title);
    box.appendChild(body);
    box.appendChild(link);
    box.appendChild(note);
    try { anchor.parentElement.insertBefore(box, anchor.nextSibling); } catch (e) { anchor.parentElement.appendChild(box); }
    return true;
  }

  function tick() {
    if (done) return;
    var anchor = findSuccess();
    if (anchor && injectPdfBox(anchor)) done = true;
  }

  function start() {
    tick();
    setInterval(tick, 500);
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () { tick(); });
      mo.observe(document.documentElement || document.body, { childList: true, subtree: true, characterData: true });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
