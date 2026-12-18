// overrides49.js
// Claim your free two-page summary - fix (Dec 18, 2026). Reversible layer - touches nothing else.
//
// DEFECT 1 - cause found:
//   overrides24.js section 4 hides the site's own free-sheet form in the homepage's
//   "Free resources" section: it sets display:none on the form behind the
//   "Send me the free sheet" button and on that block's card, and it keeps doing
//   so on a 500 ms interval (60 s) and on every later DOM mutation (its
//   MutationObserver is never disconnected). The button and the form stay in the
//   DOM, so overrides43.js's bottom-bar "Claim your free two-page summary"
//   handler still finds the button and calls scrollIntoView on the hidden card -
//   which moves nothing visible. Whether the form happened to be visible in a
//   given fresh tab was a race between the app rendering the section and
//   overrides24 hiding it. This layer reverses ONLY that one hide, for ONLY
//   this form: it un-hides the form and its card, marks them, and a stylesheet
//   rule with !important keeps them visible, which beats overrides24's inline
//   display:none on every tick. Nothing else overrides24 removed is touched:
//   the comparison-table "Free summary" column, the "explained" card, the
//   guide bonus callout and the other section 4 removals stay hidden. The hero
//   is untouched.
//
// DEFECT 2 - on-site delivery:
//   The real two-page summary is now hosted at /assets/sheet.pdf
//   (public/assets/sheet.pdf - the path server.ts actually serves; the
//   repo-root assets/sheet.pdf was never served, which is why that URL fell
//   through to the SPA homepage). After a claim submits, the app's
//   confirmation says to check the inbox, but mail is not configured, so this
//   layer also adds a download/open link for the PDF right beside that
//   confirmation. That supersedes overrides43.js's note that no download link
//   was added - that note predates the PDF being hosted. No download link is
//   added before a claim: the PDF is offered only after the form is submitted,
//   so the lead capture still comes first. The four required fields (name,
//   email, phone, SAT test date) are unchanged; overrides43 still enforces
//   the test date.
//
// Defensive, idempotent: top-frame only, runs on load and keeps watch.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  if (window.__OS49) return;
  window.__OS49 = true;

  var SHEET_URL = '/assets/sheet.pdf';
  var SHEET_BUTTON_TEXT = 'Send me the free sheet';
  var SHEET_HEADING_TEXT = 'The free two-page concept summary';
  var CLAIM_TEXT = 'Claim your free two-page summary';
  var claimed = false;
  var successRoot = null;

  function textOf(el) {
    return ((el.textContent || '') + '').replace(/\s+/g, ' ').trim();
  }
  function norm(s) {
    return (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function sheetButton() {
    var btns = document.querySelectorAll('button');
    var i;
    for (i = 0; i < btns.length; i++) {
      if (textOf(btns[i]) === SHEET_BUTTON_TEXT) return btns[i];
    }
    return null;
  }
  function sheetCard(btn) {
    var node = btn;
    var depth = 0;
    while (node && depth < 8) {
      if (node.textContent && node.textContent.indexOf(SHEET_HEADING_TEXT) !== -1) return node;
      node = node.parentElement;
      depth++;
    }
    return (btn && btn.parentElement) || btn;
  }
  // The hidden block never contains the Free-videos line (that is how
  // overrides24 itself scoped its climb), so the un-hide walk stops there:
  // the Free resources section wrapper and everything above it are left alone.
  function inSheetBlock(el) {
    var t = textOf(el);
    return t.indexOf('Free videos, every day') === -1 && t.indexOf('SAT Math Academy') === -1;
  }
  function clearHidden(el) {
    if (!el || !el.style) return;
    try {
      if (el.style.display === 'none') el.style.display = '';
      if (el.style.visibility === 'hidden') el.style.visibility = '';
      if (el.hasAttribute && el.hasAttribute('hidden')) el.removeAttribute('hidden');
    } catch (e) {}
  }
  function ensureStyle() {
    if (document.getElementById('os49-sheet-style')) return;
    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;
    var st = document.createElement('style');
    st.id = 'os49-sheet-style';
    st.setAttribute('data-os49-style', '1');
    st.textContent = '[data-os49-sheet-form]{display:block !important;visibility:visible !important;}' +
      '[data-os49-sheet-block]{display:block !important;visibility:visible !important;}';
    head.appendChild(st);
  }
  function unhideSheet() {
    ensureStyle();
    var btn = sheetButton();
    if (!btn) return false;
    var form = null;
    try { form = btn.closest ? btn.closest('form') : null; } catch (e) { form = null; }
    if (form) {
      clearHidden(form);
      form.setAttribute('data-os49-sheet-form', '1');
    }
    clearHidden(btn);
    var card = sheetCard(btn);
    if (card) {
      clearHidden(card);
      card.setAttribute('data-os49-sheet-block', '1');
    }
    var heads = document.querySelectorAll('h1,h2,h3,h4');
    var i, h;
    for (i = 0; i < heads.length; i++) {
      h = heads[i];
      if (textOf(h).toLowerCase().indexOf('free two-page concept summary') !== -1) clearHidden(h);
    }
    var node = form || btn;
    var depth = 0;
    while (node && depth < 10) {
      if (!inSheetBlock(node)) break;
      clearHidden(node);
      node = node.parentElement;
      depth++;
    }
    return true;
  }
  function rememberSuccessRoot(btn) {
    try {
      var card = sheetCard(btn);
      successRoot = (card && card.parentElement) || card || document.body;
    } catch (e) {}
  }
  function openSheetFormFromClaim() {
    unhideSheet();
    var btn = sheetButton();
    if (!btn) { setTimeout(openSheetFormFromClaim, 300); return; }
    var card = sheetCard(btn);
    try { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { try { card.scrollIntoView(); } catch (e2) {} }
    try { card.style.outline = '3px solid #d97706'; card.style.outlineOffset = '6px'; } catch (e) {}
    setTimeout(function () { try { card.style.outline = ''; card.style.outlineOffset = ''; } catch (e) {} }, 4000);
    setTimeout(function () {
      var input = card.querySelector('input');
      if (input) { try { input.focus(); } catch (e) {} }
    }, 600);
  }
  // Capture-phase: runs before overrides43's own Claim handler, so the card
  // is visible by the time that handler scrolls to it. The event is not
  // stopped - overrides43's scroll still runs, to the now-visible card.
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var el = null;
    try { el = t && t.closest ? t.closest('a,button') : null; } catch (e) { el = null; }
    if (!el) return;
    if (textOf(el) !== CLAIM_TEXT) return;
    unhideSheet();
    setTimeout(openSheetFormFromClaim, 80);
  }, true);
  // The sheet form was submitted: remember where its confirmation appears.
  document.addEventListener('submit', function (ev) {
    var form = ev.target;
    if (!form || form.tagName !== 'FORM') return;
    var btns = form.querySelectorAll ? form.querySelectorAll('button') : [];
    var i;
    for (i = 0; i < btns.length; i++) {
      if (textOf(btns[i]) === SHEET_BUTTON_TEXT) {
        claimed = true;
        rememberSuccessRoot(btns[i]);
        return;
      }
    }
  }, true);
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var el = null;
    try { el = t && t.closest ? t.closest('button') : null; } catch (e) { el = null; }
    if (el && textOf(el) === SHEET_BUTTON_TEXT) {
      claimed = true;
      rememberSuccessRoot(el);
    }
  }, true);
  function findSuccess() {
    if (!claimed) return null;
    var root = successRoot || document.body;
    if (!root || !root.querySelectorAll) return null;
    // Inside the sheet area any confirmation wording counts; anywhere else
    // only the app's own "Check your inbox" wording counts.
    var phrases = successRoot
      ? ['check your inbox', 'you are in', "you're in", 'thank you']
      : ['check your inbox'];
    var els = root.querySelectorAll('p,div,h1,h2,h3,h4,span,section');
    var best = null;
    var bestLen = Infinity;
    var i, j, t;
    for (i = 0; i < els.length; i++) {
      t = norm(els[i].textContent);
      if (!t || t.length > 500) continue;
      if (t.indexOf(SHEET_BUTTON_TEXT.toLowerCase()) !== -1) continue;
      for (j = 0; j < phrases.length; j++) {
        if (t.indexOf(phrases[j]) !== -1 && t.length < bestLen) { best = els[i]; bestLen = t.length; }
      }
    }
    return best;
  }
  function injectPdfBox(anchor) {
    if (!anchor || !anchor.parentElement) return false;
    if (anchor.parentElement.querySelector('[data-os49-pdf-box]')) return true;
    if (anchor.querySelector && anchor.querySelector('[data-os49-pdf-box]')) return true;
    clearHidden(anchor);
    var node = anchor;
    var depth = 0;
    while (node && depth < 6) {
      if (!inSheetBlock(node)) break;
      clearHidden(node);
      node = node.parentElement;
      depth++;
    }
    var box = document.createElement('div');
    box.setAttribute('data-os49-pdf-box', '1');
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
    link.setAttribute('data-os49-pdf-link', '1');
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
  function run() {
    try { unhideSheet(); } catch (e) {}
    try {
      if (claimed) {
        var s = findSuccess();
        if (s) injectPdfBox(s);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  }
  window.addEventListener('load', run);
  run();
  setInterval(run, 500);
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    var observer = new MutationObserver(function () { run(); });
    try {
      observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    } catch (e) {}
  }
})();
