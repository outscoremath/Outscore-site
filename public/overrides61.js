// overrides61.js — Dec 18, 2026, two small mobile polish fixes (owner iPhone
// screenshots 8:40 PM EST). New layer only; no earlier layer is edited or deleted.
//
// (1) MOBILE CLOSER UNREADABLE. overrides58 buildCloser() sets each closer <p>
// to color #1B2A4A (dark navy) with inline !important. That is readable on the
// desktop white card, but the mobile closer lives in the dark mobile wrapper
// (rows #1B2A4A, panels #0A2138), so dark navy on dark navy is barely readable.
// A stylesheet !important rule alone would NOT beat overrides58's inline
// !important color, so this layer re-sets the color INLINE with !important on
// the mobile closer container and on each of its <p> lines, to #F8FAFC — the
// light off-white the section's other text uses — and keeps font-weight 700.
// It re-applies on an interval and a MutationObserver, so a rebuild by
// overrides58/overrides60 is re-fixed within about a second.
// DESKTOP IS LEFT ALONE: #os55-closer was checked on the desktop render and is
// dark navy on a white card — already readable. This layer never touches
// #os55-closer, the price card, the footnote, the 15 rows, their order, their
// detail panels or their toggle behaviour.
//
// (2) CHEVRON NOT AT THE ROW'S RIGHT END. overrides60 appends a gold <i>
// chevron ([data-os60-chevron]) to each mobile flex row but gives it no
// margin, so on short labels ("Explain every miss", "Nothing extra to buy",
// "Put everything in order") it sits immediately after the label text; long
// labels fill the row, so theirs already look right. This layer pins every
// mobile chevron to the far right with margin-left:auto !important (inline,
// re-applied on the same interval/observer pattern), and keeps flex-shrink:0
// so it is never squeezed. It does not touch desktop chevrons.
//
// Revert: delete this file and remove its <script> tag from public/index.html.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os61) return;
  window.__os61 = true;
  window.__os61ChevronCount = 0;
  window.__os61CloserCount = 0;
  var LIGHT = '#F8FAFC';

  function injectStyle() {
    if (document.getElementById('os61-style')) return;
    var st = document.createElement('style');
    st.id = 'os61-style';
    st.textContent =
      '[data-os58-closer]{color:' + LIGHT + ' !important;}' +
      '[data-os58-closer] p{color:' + LIGHT + ' !important;font-weight:700 !important;}' +
      '[data-os60-chevron]{margin-left:auto !important;flex-shrink:0 !important;}' +
      '[data-os58-row] [data-os60-chevron]{margin-left:auto !important;flex-shrink:0 !important;}';
    (document.head || document.documentElement).appendChild(st);
  }

  function fixCloser() {
    var closers = document.querySelectorAll('[data-os58-closer]');
    var n = 0;
    for (var i = 0; i < closers.length; i++) {
      var c = closers[i];
      c.style.setProperty('color', LIGHT, 'important');
      var ps = c.querySelectorAll('p');
      for (var j = 0; j < ps.length; j++) {
        ps[j].style.setProperty('color', LIGHT, 'important');
        ps[j].style.setProperty('font-weight', '700', 'important');
        n++;
      }
    }
    window.__os61CloserCount = n;
  }

  function fixChevrons() {
    var chevs = document.querySelectorAll('[data-os60-chevron]');
    for (var i = 0; i < chevs.length; i++) {
      var ch = chevs[i];
      ch.style.setProperty('margin-left', 'auto', 'important');
      ch.style.setProperty('flex-shrink', '0', 'important');
    }
    window.__os61ChevronCount = chevs.length;
  }

  function apply() {
    try { injectStyle(); } catch (e) {}
    try { fixCloser(); } catch (e) {}
    try { fixChevrons(); } catch (e) {}
  }

  apply();
  setInterval(apply, 1000); // never expires: re-apply for the whole page lifetime
  if (window.MutationObserver) {
    var deb = null;
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; apply(); }, 250);
    });
    try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
})();
