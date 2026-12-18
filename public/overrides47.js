// overrides47.js
// Remove the "No price yet" note line from the /join capture form (owner ruling Dec 18).
// The line is injected by overrides37 into #os-join-form as
// <p class="os-note">No price yet — you'll see the plans after this step.
// If you stop here, your details are already saved.</p>
// This layer removes that one paragraph only. The form fields and the
// Continue button are untouched, and the plan cards' own os-note details
// (inside #os-j-plans, not the form) are left alone.
// Defensive, idempotent: top-frame only; re-checks briefly and on route changes.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try {
    if (window.top !== window.self) return;
  } catch (e) {
    return;
  }
  if (window.__OS47) return;
  window.__OS47 = true;

  function textOf(el) {
    return ((el.textContent || '') + '').replace(/\s+/g, ' ').trim();
  }

  function removeNote() {
    var form = document.getElementById('os-join-form');
    if (!form) return false;
    var notes = form.querySelectorAll('p.os-note');
    var removed = false;
    var i, el;
    for (i = 0; i < notes.length; i++) {
      el = notes[i];
      if (textOf(el).indexOf('No price yet') === 0) {
        if (el.parentNode) el.parentNode.removeChild(el);
        removed = true;
      }
    }
    return removed;
  }

  function run() {
    try { removeNote(); } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  }
  window.addEventListener('load', run);
  run();
  var count = 0;
  var timer = setInterval(function () {
    run();
    if (++count >= 60) clearInterval(timer);
  }, 1000);
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    var observer = new MutationObserver(function () { run(); });
    try {
      observer.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  window.addEventListener('popstate', function () { setTimeout(run, 300); });
})();
