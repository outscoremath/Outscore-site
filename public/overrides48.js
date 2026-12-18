// overrides48.js
// Pre-paint guard (owner ruling Dec 18): no removed element may appear at any
// point during load, not even for one frame. The base app renders first and
// the defer layers only hide or replace content after first paint, so on a
// slow load the removed lines flash briefly, then disappear:
//   - hero third line "Your highest SAT math score. That's the goal."
//     (overrides12 replaces it with the combined headline; overrides44 hides it)
//   - the old combined headline "Precision SAT Math Prep. Engineered for
//     Top-Percentile Scores." (overrides44 hides it)
//   - the "SAT Math Prep" eyebrow (overrides41 / overrides44 hide it)
//   - the stats line "59 concepts. 2,065 practice questions. ..." (overrides41)
//   - the stray top copy of the bottom CTA line (overrides26 creates it,
//     overrides45 hides or moves it)
//   - the "No price yet" note on /join (overrides37 creates it, overrides47
//     removes it)
//   - "one payment" under One Year Gold Mastery $1,999 (overrides12)
//   - workshop / $700 / sibling-discount leaf copy (overrides35)
//   - "Get notified" links (overrides.js); OUTSCORE10 top banner (overrides4)
// This layer is loaded SYNCHRONOUSLY (no defer) BEFORE the app's module
// script in index.html, so it runs while the page is still parsing, before
// the app renders anything. It installs a MutationObserver that hides each
// removed element the moment it is inserted. Observer callbacks are
// microtasks, which always run before the next paint, so a hidden element
// is never painted. The later defer layers still do their own replacements
// and hides on the (already hidden) elements, so the settled page is
// unchanged. Nodes are hidden, never removed, so the later layers can still
// find their text.
// The approved hero is untouched: the H1 "SAT Math Prep" (rebuilt by
// overrides44 to "Precision SAT Math Prep") is never hidden - the eyebrow
// rule excludes headings and anything containing a heading - and the
// inserted sub-line "Engineered for Top-Percentile Scores" matches no rule.
// The bottom CTA copy is hidden at insertion like the others, then revealed
// by the settle pass below (homepage: deepest copy only; other routes:
// none), mirroring overrides45; overrides45 keeps enforcing it afterwards.
// Defensive, idempotent: top-frame only; persistent observer; cheap marker
// pre-check so the walk only runs where a removed string is present.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try {
    if (window.top !== window.self) return;
  } catch (e) {
    return;
  }
  if (window.__OS48) return;
  window.__OS48 = true;

  var STATS_LINE = '59 concepts. 2,065 practice questions. A full Desmos course, a 24/7 instructor, and a brand-new timed test every week \u2014 all inside one Academy.';
  var COMBINED = 'Precision SAT Math Prep. Engineered for Top-Percentile Scores.';
  var COMBINED_NO_PERIOD = 'Precision SAT Math Prep. Engineered for Top-Percentile Scores';

  function norm(s) {
    return ((s || '') + '').replace(/\s+/g, ' ').trim();
  }

  function hide(el) {
    try {
      if (el && el.style && el.style.display !== 'none') {
        el.style.display = 'none';
        el.setAttribute('data-os48-hidden', '1');
      }
    } catch (e) {}
  }

  function show(el) {
    try {
      if (el && el.style) {
        el.style.display = '';
        el.removeAttribute('data-os48-hidden');
      }
    } catch (e) {}
  }

  function hideLeafMost(matches) {
    var i, j, m, other, leaf;
    for (i = 0; i < matches.length; i++) {
      m = matches[i];
      leaf = true;
      for (j = 0; j < matches.length; j++) {
        other = matches[j];
        if (other !== m && m.contains(other)) { leaf = false; break; }
      }
      if (leaf) hide(m);
    }
  }

  function isHeading(el) {
    var t = el.tagName || '';
    return t === 'H1' || t === 'H2';
  }

  function containsHeading(el) {
    try { return !!el.querySelector('h1,h2'); } catch (e) { return false; }
  }

  function isHomePage() {
    var p = '';
    try { p = window.location.pathname || ''; } catch (e) {}
    return p === '/' || p === '' || p === '/index.html';
  }

  function sweep(root) {
    if (!root || root.nodeType !== 1) return;
    var text = '';
    try { text = root.textContent || ''; } catch (e) { return; }
    var hasCta = false;
    try { hasCta = !!root.querySelector('[data-os26-bottom-cta]'); } catch (e) {}
    if (text.indexOf('Your highest SAT math score.') === -1 &&
        text.indexOf('That\u2019s the goal.') === -1 &&
        text.indexOf("That's the goal.") === -1 &&
        text.indexOf('Precision SAT Math Prep.') === -1 &&
        text.indexOf('SAT Math Prep') === -1 &&
        text.indexOf('59 concepts. 2,065') === -1 &&
        text.indexOf('No price yet') === -1 &&
        text.indexOf('one payment') === -1 &&
        text.indexOf('One Year Gold Mastery') === -1 &&
        text.indexOf('$700') === -1 &&
        text.indexOf('sibling discount') === -1 &&
        text.indexOf('workshop') === -1 &&
        text.indexOf('Get notified') === -1 && text.indexOf('OUTSCORE10') === -1 &&
        !hasCta) {
      return;
    }
    var all = [root];
    try {
      var list = root.querySelectorAll('*');
      var k;
      for (k = 0; k < list.length; k++) all.push(list[k]);
    } catch (e) {}
    var goal = [], combined = [], eyebrow = [], stats = [], note = [];
    var onePay = [], shop = [], notified = [], ctas = [];
    var i, el, t;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      t = norm(el.textContent);
      if (!t) continue;
      try {
        if (el.hasAttribute && el.hasAttribute('data-os26-bottom-cta')) ctas.push(el);
      } catch (e) {}
      if (t.indexOf('Your highest SAT math score.') !== -1 || t.indexOf('OUTSCORE10') !== -1 ||
          t === 'That\u2019s the goal.' || t === "That's the goal.") {
        goal.push(el);
      }
      if (t === COMBINED || t === COMBINED_NO_PERIOD ||
          (t.length < 160 && t.indexOf('Precision SAT Math Prep.') === 0 &&
           t.indexOf('Engineered for Top-Percentile Scores') !== -1)) {
        combined.push(el);
      }
      if (t === 'SAT Math Prep' && !isHeading(el) && !containsHeading(el)) {
        eyebrow.push(el);
      }
      if (t === STATS_LINE) {
        stats.push(el);
      }
      try {
        if (el.tagName === 'P' && (el.className || '').indexOf('os-note') !== -1 &&
            t.indexOf('No price yet') === 0 && el.closest('#os-join-form')) {
          note.push(el);
        }
      } catch (e) {}
      if (t.toLowerCase() === 'one payment') {
        try {
          var art = el.closest('article');
          var scope = art ? (art.textContent || '') : '';
          if (scope.indexOf('One Year Gold Mastery') !== -1 && scope.indexOf('$1,999') !== -1) {
            onePay.push(el);
          }
        } catch (e) {}
      }
      if (!el.children || el.children.length === 0) {
        if (/\$700|sibling discount/i.test(t) ||
            (/workshop/i.test(t) && /promise|included|free|bonus/i.test(t))) {
          shop.push(el);
        }
      }
      if (el.tagName === 'A' && t === 'Get notified') {
        notified.push(el);
      }
    }
    hideLeafMost(goal);
    hideLeafMost(combined);
    hideLeafMost(eyebrow);
    hideLeafMost(stats);
    hideLeafMost(note);
    hideLeafMost(onePay);
    hideLeafMost(shop);
    hideLeafMost(notified);
    for (i = 0; i < ctas.length; i++) hide(ctas[i]);
    if (ctas.length) scheduleSettle();
  }

  var settleTimer = null;
  function scheduleSettle() {
    if (settleTimer) return;
    settleTimer = setTimeout(function () {
      settleTimer = null;
      settleCta();
    }, 300);
  }

  function settleCta() {
    var body = null;
    try { body = document.body; } catch (e) {}
    if (!body) return;
    var wraps = [];
    try { wraps = body.querySelectorAll('[data-os26-bottom-cta]'); } catch (e) { return; }
    if (!wraps.length) return;
    if (!isHomePage()) {
      var i;
      for (i = 0; i < wraps.length; i++) hide(wraps[i]);
      return;
    }
    var last = wraps[wraps.length - 1];
    var j;
    for (j = 0; j < wraps.length; j++) {
      if (wraps[j] !== last) hide(wraps[j]);
    }
    if (wraps.length === 1) {
      var top = -1, height = 0;
      try {
        var r = last.getBoundingClientRect();
        top = r.top;
        height = Math.max(document.documentElement.scrollHeight || 0, body.scrollHeight || 0);
      } catch (e) {}
      if (top !== -1 && top < 300 && height > 2000) {
        try {
          var footers = body.querySelectorAll('footer');
          var f = footers.length ? footers[footers.length - 1] : null;
          if (f && f.parentNode) f.parentNode.insertBefore(last, f);
        } catch (e) {}
      }
    }
    show(last);
  }

  function run() {
    var body = null;
    try { body = document.body; } catch (e) {}
    if (!body) return;
    try { sweep(body); } catch (e) {}
  }

  if (typeof MutationObserver !== 'undefined') {
    try {
      var observer = new MutationObserver(function (records) {
        var i, j, rec, node;
        for (i = 0; i < records.length; i++) {
          rec = records[i];
          for (j = 0; j < rec.addedNodes.length; j++) {
            node = rec.addedNodes[j];
            try {
              if (node.nodeType === 1) sweep(node);
              else if (node.nodeType === 3 && node.parentElement) sweep(node.parentElement);
            } catch (e) {}
          }
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  }
  window.addEventListener('load', function () {
    run();
    settleCta();
    setTimeout(function () { run(); settleCta(); }, 1200);
  });
  window.addEventListener('popstate', function () {
    setTimeout(function () { run(); settleCta(); }, 300);
  });
  run();
  var count = 0;
  var timer = setInterval(function () {
    run();
    if (++count >= 60) clearInterval(timer);
  }, 1000);
})();
