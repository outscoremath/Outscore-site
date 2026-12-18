// overrides42.js
// Spacing only: add a small bottom margin (~0.9em) to the founder paragraph
// ("Founded by an automotive mechanical engineer...") so there is a little
// breathing room before the next paragraph ("Start with the free assessment...").
// Defensive, idempotent, and touches nothing else.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try {
    if (window.top !== window.self) return;
  } catch (e) {
    return;
  }
  if (window.__OS42) return;
  window.__OS42 = true;

  function fix() {
    var paras = document.querySelectorAll('p');
    var i, p;
    for (i = 0; i < paras.length; i++) {
      p = paras[i];
      if (p.textContent && p.textContent.indexOf('Founded by an automotive mechanical engineer') !== -1) {
        p.style.marginBottom = '0.9em';
        return true;
      }
    }
    return false;
  }

  function run() {
    try { fix(); } catch (e) {}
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
})();
