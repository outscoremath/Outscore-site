// overrides44.js
// Headline fix (Dec 18 owner ruling). Reversible layer - touches nothing else.
// Diagnosis: overrides41's fixHero only rebuilds a heading whose text already
// contains BOTH "Precision SAT Math Prep" and "Engineered for Top-Percentile
// Scores", and returns before changing anything when no heading matches.
// On the live DOM the H1 is just "SAT Math Prep" and the Precision sentence
// is a separate element below it, so no heading ever matched and the hero
// stayed in its old form.
// This layer rebuilds the H1 itself:
//   big line:    "Precision SAT Math Prep" (no period)
//   smaller line underneath: "Engineered for Top-Percentile Scores" (no period)
// and hides the old combined sentence and any other exact "SAT Math Prep"
// eyebrow. The smaller line is a sibling element after the H1 (not inside
// it), so overrides41's matcher - which needs both phrases inside one
// heading - cannot later rebuild it back with periods.
// Update: the hide step runs on EVERY pass, not only before the H1 is
// rebuilt - the old sentence can render after the H1, and an early
// "already fixed" return used to leave it visible.
// Defensive, idempotent: top-frame only, runs on load and re-checks briefly.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try {
    if (window.top !== window.self) return;
  } catch (e) {
    return;
  }
  if (window.__OS44) return;
  window.__OS44 = true;

  function textOf(el) {
    return ((el.textContent || '') + '').replace(/\s+/g, ' ').trim();
  }

  function hideLeafMost(matches) {
    var j, m, k, other, leaf;
    for (j = 0; j < matches.length; j++) {
      m = matches[j];
      leaf = true;
      for (k = 0; k < matches.length; k++) {
        other = matches[k];
        if (other !== m && m.contains(other)) { leaf = false; break; }
      }
      if (leaf) {
        try { m.style.display = 'none'; } catch (e) {}
      }
    }
  }

  function hideExact(text) {
    var all = document.querySelectorAll('body *');
    var matches = [];
    var i, el;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (textOf(el) === text) matches.push(el);
    }
    hideLeafMost(matches);
    return matches.length > 0;
  }

  function hideCombined() {
    var all = document.querySelectorAll('body *');
    var matches = [];
    var i, el, t;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      t = textOf(el);
      if (t.length < 160 && t.indexOf('Precision SAT Math Prep.') === 0 && t.indexOf('Engineered for Top-Percentile Scores') !== -1) matches.push(el);
    }
    hideLeafMost(matches);
    return matches.length > 0;
  }

  function fixHero() {
    var h1s = document.querySelectorAll('h1');
    var i, h1 = null, t, done = false;
    for (i = 0; i < h1s.length; i++) {
      t = textOf(h1s[i]);
      if (t === 'Precision SAT Math Prep') { done = true; break; }
      if (t === 'SAT Math Prep') { h1 = h1s[i]; break; }
    }

    // Hide the old combined one-sentence headline on EVERY pass, so it
    // cannot appear twice - even if it renders after the H1 was rebuilt.
    hideExact('Precision SAT Math Prep. Engineered for Top-Percentile Scores.');
    hideExact('Precision SAT Math Prep. Engineered for Top-Percentile Scores');
    hideCombined();

    if (h1 && !h1.getAttribute('data-os44-main')) {
      // Big line: the H1 itself becomes "Precision SAT Math Prep", no period.
      h1.textContent = 'Precision SAT Math Prep';
      h1.setAttribute('data-os44-main', '1');
      done = true;

      // Smaller line directly underneath, as a sibling (not inside the H1),
      // so overrides41 cannot match both phrases in one heading.
      var next = h1.nextElementSibling;
      if (!next || !next.hasAttribute('data-os44-sub')) {
        var sub = document.createElement('div');
        sub.setAttribute('data-os44-sub', '1');
        var size = 0;
        try { size = parseFloat(window.getComputedStyle(h1).fontSize) || 0; } catch (e) {}
        sub.style.fontSize = size ? Math.round(size * 0.45) + 'px' : '18px';
        sub.style.lineHeight = '1.25';
        sub.style.marginTop = '0.35em';
        sub.style.fontWeight = '600';
        sub.textContent = 'Engineered for Top-Percentile Scores';
        if (h1.parentNode) h1.parentNode.insertBefore(sub, h1.nextSibling);
      }
    }

    // Any other exact "SAT Math Prep" line is an eyebrow: hide it.
    // (Runs after the rebuild above, so our own H1 no longer matches.)
    hideExact('SAT Math Prep');
    return done;
  }

  function run() {
    try { fixHero(); } catch (e) {}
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
