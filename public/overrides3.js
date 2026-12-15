/* OutScore Math — override layer, part 3 (Dec 14, 2026).
 *
 * One fix: part 2's hideUpgradePlans never hid the 6-month / 1-year
 * Academy plans. Its gate looked for the string "Upgrade now — …" in the
 * cards' textContent, but that string only exists as the buttons'
 * aria-label — the visible button text is just "Upgrade now". So the gate
 * never matched and the cards stayed visible. This layer hides them by
 * their plan text ($199 / $299, "6 months" / "1 year", case-insensitive
 * because the labels render uppercased via CSS) instead, and only for
 * cards that carry an Upgrade button. Idempotent; re-applies itself
 * whenever the app re-renders (e.g. when the Upgrade tab opens).
 */
(function () {
  'use strict';

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function hideUpgradePlans() {
    var arts = document.querySelectorAll('article');
    arts.forEach(function (art) {
      if (art.style.display === 'none') return;
      var hasUpgrade = false;
      art.querySelectorAll('button').forEach(function (b) {
        var lab = (b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '');
        if (lab.indexOf('Upgrade now') !== -1) hasUpgrade = true;
      });
      if (!hasUpgrade) return;
      var t = norm(art.textContent);
      if (/6 months|1 year/i.test(t) || /\$199|\$299/.test(t)) {
        art.style.display = 'none';
        art.setAttribute('aria-hidden', 'true');
      }
    });
  }

  function patch() {
    try { hideUpgradePlans(); } catch (err) { /* never break the page */ }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; patch(); }, 50);
  }

  patch();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', patch);
  }
  var obs = new MutationObserver(schedule);
  obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
