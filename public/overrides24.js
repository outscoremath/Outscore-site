/* overrides24.js — 2026-12-16 — Owner-ordered copy fix (Manar, Dec 16, 2026).
 *
 * New dated override layer stacked on top of overrides17-23. Nothing was
 * deleted and no earlier layer was touched. Revert: delete this file and
 * its <script src="overrides24.js"> tag in public/index.html, then redeploy.
 *
 * What this layer does, display/text only, no scroll moves:
 *  1. Removes "packages" wording: the "Packages" heading becomes
 *     "What's included in the Academy", the nav link becomes
 *     "What's included", and the multi-tier sentence
 *     "Every package is built on the same 59 concepts..." is hidden.
 *     Table / section aria-labels that said "packages" are reworded.
 *  2. Removes "Top SAT scores start here" (and its side-by-side sentence).
 *  3. Restructures the Academy offer from a tier comparison into a
 *     single-offer "What's included" list: every row whose Academy mark
 *     is X / "Not included" is hidden (live workshops, the 700 promise,
 *     check-ins, recordings, sibling discount, and the rest), the Free
 *     Two-Page Concept Summary column is hidden, and every other
 *     comparison column cell is hidden, so no "Not included" label
 *     remains in the Academy list. Kept rows get a green check on the
 *     LEFT of the feature text.
 *  4. Hides the Free Two-Page Concept Summary as a standalone offer:
 *     its column in the comparison table, its card in the
 *     "explained" section, and its standalone block (heading, intro
 *     and "Send me the free sheet" form) in Free resources. The
 *     assessment itself, and wording inside the assessment flow /
 *     results saying the summary comes with the assessment results,
 *     are NOT touched.
 *  5. Beefs up the Academy included list, using only features true
 *     today: the 2,065-question practice bank with instant feedback,
 *     a personal roadmap from the free assessment (score /800 and the
 *     concepts to work on), works on any device with nothing to
 *     install, and cancel anytime before the next cycle. The AI tutor,
 *     the weekly Sunday test and the Desmos course are NOT added:
 *     they are not open to real students yet.
 *
 * Guards (same settled-state pattern as overrides20-23): wait for an
 * h1 plus a non-empty footer, then run on a 500 ms interval for 60 s
 * and on a debounced MutationObserver afterwards. Never hides Academy
 * content and never hides #mobile-cta.
 */
(function () {
  'use strict';

  var CHECK = '\u2713';
  var NEW_ITEMS = [
    '2,065 practice questions, organized by concept, with instant feedback and step-by-step solutions',
    'A personal roadmap from the free assessment - your score out of 800 and the concepts to work on',
    'Works on any device - phone, tablet, computer, nothing to install',
    'Cancel anytime before the next cycle'
  ];

  function norm(el) {
    return (el.textContent || '')
      .replace(/\u2019/g, "'")
      .replace(/[\u2014\u2013]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hide(el) {
    if (!el) return;
    if (el.id === 'mobile-cta' || el.closest('#mobile-cta')) return;
    el.style.display = 'none';
  }

  function replaceTextIn(el, from, to) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      if (n.nodeValue.indexOf(from) !== -1) n.nodeValue = n.nodeValue.split(from).join(to);
    });
  }

  // Hide the smallest card/block holding a Free-summary heading, without
  // climbing into a container that also holds the Academy card or the
  // Free-videos block.
  function hideCardForHeading(heading, stopPhrases) {
    var candidate = heading;
    var node = heading.parentElement;
    var guard = 0;
    while (node && guard < 5) {
      guard++;
      var t = norm(node);
      var stop = stopPhrases.some(function (p) { return t.indexOf(p) !== -1; });
      if (stop) break;
      if (t.indexOf('SAT Math Academy') !== -1) break;
      candidate = node;
      node = node.parentElement;
    }
    hide(candidate);
  }

  function apply() {
    var i, j, el, t;

    // ---- 1. "Packages" wording: reword the heading and nav, hide the sentence.
    document.querySelectorAll('h2').forEach(function (h) {
      if (norm(h) === 'Packages') h.textContent = "What's included in the Academy";
    });
    document.querySelectorAll('a').forEach(function (a) {
      if (norm(a) === 'Packages') a.textContent = "What's included";
    });
    document.querySelectorAll('p, div').forEach(function (p) {
      t = norm(p);
      if (t.length < 500 && t.indexOf('Every package is built on the same 59 concepts') === 0) hide(p);
      if (t.length < 500 && t.indexOf('Whether your teen needs self-paced depth') === 0) hide(p);
      if (t.length < 500 && t.indexOf('Everything free here is actually free') === 0) hide(p);
      if (t === 'Free - Start Here') hide(p);
    });

    // ---- 2. "Top SAT scores start here" and its side-by-side sentence.
    document.querySelectorAll('th, p, strong, span, h3').forEach(function (x) {
      t = norm(x);
      if (t.indexOf('Top SAT scores start here') === 0) hide(x);
      if (t.indexOf('Get the SAT math prep you need to boost') === 0) hide(x);
    });

    // ---- Aria-labels that still speak of packages.
    document.querySelectorAll('[aria-label]').forEach(function (x) {
      var label = x.getAttribute('aria-label') || '';
      if (label.indexOf('Packages compared') !== -1) {
        x.setAttribute('aria-label', "What's included in the Academy");
      } else if (label.indexOf('Each package, explained') !== -1) {
        x.setAttribute('aria-label', "What's included in the Academy, explained");
      } else if (label.indexOf('package in your cart') !== -1) {
        x.setAttribute('aria-label', label.replace(/package/i, 'item'));
      } else if (/package/i.test(label)) {
        x.setAttribute('aria-label', label.replace(/packages/gi, 'membership').replace(/package/gi, 'membership'));
      }
    });

    // ---- 3. Comparison table -> single-offer Academy list.
    var tables = document.querySelectorAll('table');
    var table = null;
    for (i = 0; i < tables.length; i++) {
      if (norm(tables[i]).indexOf('SAT Math Academy (self-paced)') !== -1) { table = tables[i]; break; }
    }
    if (table) {
      table.setAttribute('aria-label', "What's included in the Academy");
      table.querySelectorAll('thead th, thead td').forEach(function (th) {
        t = norm(th);
        if (t.indexOf('Top SAT scores start here') === 0) hide(th);
        if (t.indexOf('Free Two-Page Concept Summary') !== -1) hide(th);
      });
      var rows = table.querySelectorAll('tbody tr');
      rows.forEach(function (tr) {
        var header = tr.querySelector('th');
        if (!header) return;
        var cells = tr.querySelectorAll('td');
        var academyCell = null;
        cells.forEach(function (c) {
          if (norm(c).indexOf('SAT Math Academy') !== -1) academyCell = c;
        });
        // Any row that is not included in the Academy goes away:
        // live workshops, the 700 promise, check-ins, recordings,
        // sibling discount, and every other X / "Not included" row.
        if (!academyCell || norm(academyCell).indexOf('Included in SAT Math Academy') !== 0) {
          hide(tr);
          return;
        }
        // Kept row: drop every comparison cell (Gold / Workshops /
        // Free), so no "Not included" label can remain in the list.
        cells.forEach(function (c) { hide(c); });
        header.setAttribute('colspan', '2');
        // Honest rewording of two kept rows, so the list states the
        // beefed-up facts instead of duplicating them as new rows.
        if (norm(header).indexOf('Over 11 hours of long-form video lectures and lessons') !== -1) {
          replaceTextIn(header, 'Over 11 hours of long-form video lectures and lessons', 'All 59 SAT math concepts in long-form video lessons - over 11 hours');
        }
        if (norm(header).indexOf('The Complete SAT Math PDF Guide') !== -1) {
          replaceTextIn(header, 'The Complete SAT Math PDF Guide', 'The Complete SAT Math PDF Guide - downloadable and included free');
        }
        // Checkmark on the LEFT of the included item.
        if (!header.querySelector('[data-ov24-check]')) {
          var mark = document.createElement('span');
          mark.setAttribute('data-ov24-check', '1');
          mark.textContent = CHECK + ' ';
          mark.style.color = '#15803d';
          mark.style.fontWeight = '700';
          mark.style.marginRight = '6px';
          header.insertBefore(mark, header.firstChild);
        }
      });
      // Beefed-up included items, true today only. No AI tutor,
      // no weekly Sunday test, no Desmos course (not open yet).
      var tbody = table.querySelector('tbody');
      if (tbody && !tbody.querySelector('[data-ov24-added]')) {
        NEW_ITEMS.forEach(function (text) {
          var tr = document.createElement('tr');
          tr.setAttribute('data-ov24-added', '1');
          var th = document.createElement('th');
          th.setAttribute('scope', 'row');
          th.setAttribute('colspan', '2');
          var m = document.createElement('span');
          m.setAttribute('data-ov24-check', '1');
          m.textContent = CHECK + ' ';
          m.style.color = '#15803d';
          m.style.fontWeight = '700';
          m.style.marginRight = '6px';
          th.appendChild(m);
          th.appendChild(document.createTextNode(text));
          tr.appendChild(th);
          tbody.appendChild(tr);
        });
      }
    }

    // ---- 4. Free Two-Page Concept Summary as a standalone offer: gone.
    // (The assessment, and wording inside its flow/results saying the
    // summary comes with the assessment results, are left alone.)
    document.querySelectorAll('h3').forEach(function (h) {
      t = norm(h);
      if (t === 'Free Two-Page Concept Summary' && !h.closest('table')) {
        hideCardForHeading(h, ['One powerful way', 'Free videos, every day']);
      }
      if (t.toLowerCase() === 'the free two-page concept summary') {
        hideCardForHeading(h, ['Free videos, every day', 'Free resources']);
      }
    });
    document.querySelectorAll('a').forEach(function (a) {
      if (norm(a) === 'Get it free') hide(a);
    });
    document.querySelectorAll('button').forEach(function (b) {
      if (norm(b) === 'Send me the free sheet') {
        var form = b.closest('form');
        if (form) hide(form); else hide(b);
      }
    });
  }

  // ---- Settled-state guard, same pattern as overrides20-23.
  var runOnce = false;
  var stableTimer = null;
  var lastRun = 0;
  var applyTimer = null;
  var interval = null;

  function applySafe() { try { apply(); } catch (e) { /* keep page running */ } }

  function scheduleApply() {
    if (applyTimer) clearTimeout(applyTimer);
    applyTimer = setTimeout(applySafe, 300);
  }

  function tryRun() {
    if (runOnce) return;
    if (!document.querySelector('h1')) return;
    var footer = document.querySelector('footer');
    if (!footer || !footer.textContent.trim()) return;
    runOnce = true;
    applySafe();
    interval = setInterval(applySafe, 500);
    setTimeout(function () { clearInterval(interval); }, 60000);
  }

  function scheduleTry() {
    var now = Date.now();
    if (now - lastRun < 250) return;
    lastRun = now;
    if (stableTimer) clearTimeout(stableTimer);
    stableTimer = setTimeout(tryRun, 900);
  }

  var mo = new MutationObserver(function () {
    if (runOnce) scheduleApply(); else scheduleTry();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
  tryRun();
})();
