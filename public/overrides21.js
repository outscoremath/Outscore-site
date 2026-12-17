/* OutScore — overrides21.js
 *
 * Owner directive, Dec 16, 2026: HIDE (do not delete) the two workshop
 * tiers so the public site shows ONLY the SAT Math Academy membership:
 *   - "12 Weeks of Live Workshops" ($649)
 *   - "One Year Gold Mastery" ($1,999)
 * Fully reversible: delete this file and its <script> tag in index.html
 * and both tiers return exactly as before. Nothing in the built bundle
 * is edited, and no price or Academy content is changed.
 *
 * What this layer hides (display:none only):
 *   - the Gold and 12 Weeks package cards (phone stacked cards) and
 *     their "Reserve your spot" buttons and Affirm lines;
 *   - the Gold and 12 Weeks columns of the desktop comparison table;
 *   - the Gold and 12 Weeks subsections under "Each package, explained";
 *   - sales links to the Live Workshop Schedule ("See schedule" /
 *     "See the Schedule", href="#schedule") and every
 *     "Reserve your spot on the next SAT workshop" link (sticky bar,
 *     assessment section, footer);
 *   - the Live Workshop Schedule section and the workshop waitlist
 *     form (the Academy waitlist form is untouched);
 *   - and it rewords the one heading that frames the offers as three
 *     ways ("Three powerful ways...") to one-offer wording, plus the
 *     two sentences that still point at the hidden offers.
 *
 * Kept fully visible: SAT Math Academy ($49/month or $99 every
 * 3 months, Guide free with Academy), the free two-page concept
 * summary, the free assessment, the /guide page ($37), hero and
 * founder copy. Checkout stays closed.
 *
 * Settled-state / flicker guards (same pattern as overrides20.js):
 * nothing runs until the bundle is settled (h1 rendered plus footer
 * or "OutScore" present); changes are idempotent and re-applied by a
 * 250 ms interval (max ~60 s) and a MutationObserver so late-rendered
 * copy is caught. This layer NEVER moves the scroll position, NEVER
 * touches window.scrollTo / scrollTop, NEVER hides #mobile-cta or
 * delays any call-to-action button, and NEVER hides an element that
 * contains the Academy waitlist or the $49 Academy price. Hiding is
 * display:none only; nothing is removed from the DOM.
 */
(function () {
  'use strict';

  var GOLD = 'One Year Gold Mastery';
  var WORKSHOP = '12 Weeks of Live Workshops';
  var WORKSHOP_WAITLIST = 'Reserve your spot on the next SAT workshop';
  var ACADEMY_WAITLIST = 'Reserve your spot in SAT Math Academy';
  var ACADEMY_PRICE = '$49';

  function __ov21Text(el) { return el ? (el.textContent || '') : ''; }
  function __ov21IsTarget(text) { return text.indexOf(GOLD) !== -1 || text.indexOf(WORKSHOP) !== -1; }
  function __ov21IsProtected(text) { return text.indexOf(ACADEMY_WAITLIST) !== -1 || text.indexOf(ACADEMY_PRICE) !== -1; }
  function __ov21Hide(el) { if (el && el.style) el.style.setProperty('display', 'none', 'important'); }

  function __ov21Ready() {
    if (!document.body) return false;
    if (!document.body.querySelector('h1')) return false;
    if (!document.querySelector('footer') && __ov21Text(document.body).indexOf('OutScore') === -1) return false;
    return true;
  }

  function __ov21HasKeepHeading(el) {
    var heads = el.querySelectorAll('h2, h3, h4');
    for (var i = 0; i < heads.length; i++) {
      var t = __ov21Text(heads[i]);
      if (t.indexOf('SAT Math Academy') !== -1) return true;
      if (t.toLowerCase().indexOf('free two-page') !== -1) return true;
    }
    return false;
  }

  // Walk up from a heading to the smallest block that holds that heading
  // plus its purchase/waitlist controls, stopping before any ancestor
  // that also holds a package we must keep, the Academy waitlist, or
  // the Academy price.
  function __ov21Climb(heading, marker) {
    var node = heading;
    var best = null;
    while (node && node.parentNode) {
      var parent = node.parentNode;
      if (!parent || parent === document.body || parent === document.documentElement) break;
      var text = __ov21Text(parent);
      if (__ov21IsProtected(text)) break;
      if (__ov21HasKeepHeading(parent)) break;
      if (text.length > 5000) break;
      if (!marker || text.indexOf(marker) !== -1) best = parent;
      node = parent;
    }
    return best;
  }

  function __ov21HideArticles() {
    var articles = document.querySelectorAll('article');
    for (var i = 0; i < articles.length; i++) {
      var heads = articles[i].querySelectorAll('h2, h3, h4');
      for (var j = 0; j < heads.length; j++) {
        if (__ov21IsTarget(__ov21Text(heads[j]))) { __ov21Hide(articles[i]); break; }
      }
    }
  }

  function __ov21HideTableColumns() {
    var tables = document.querySelectorAll('table');
    for (var t = 0; t < tables.length; t++) {
      var table = tables[t];
      var bad = [];
      var headRows = table.querySelectorAll('thead tr');
      var rows = headRows.length ? headRows : table.querySelectorAll('tr');
      for (var r = 0; r < rows.length && !bad.length; r++) {
        var cells = rows[r].querySelectorAll('th, td');
        for (var c = 0; c < cells.length; c++) {
          if (__ov21IsTarget(__ov21Text(cells[c]))) {
            var idx = cells[c].cellIndex;
            if (bad.indexOf(idx) === -1) bad.push(idx);
          }
        }
      }
      if (!bad.length) continue;
      var allRows = table.querySelectorAll('tr');
      for (var r2 = 0; r2 < allRows.length; r2++) {
        var cs = allRows[r2].querySelectorAll('th, td');
        for (var b = 0; b < bad.length; b++) if (cs[bad[b]]) __ov21Hide(cs[bad[b]]);
      }
      var cols = table.querySelectorAll('col');
      for (var b2 = 0; b2 < bad.length; b2++) if (cols[bad[b2]]) __ov21Hide(cols[bad[b2]]);
    }
  }

  function __ov21HideExplained() {
    var heads = document.querySelectorAll('h2, h3, h4');
    for (var i = 0; i < heads.length; i++) {
      if (!__ov21IsTarget(__ov21Text(heads[i]))) continue;
      if (heads[i].closest && heads[i].closest('article')) continue;
      var block = __ov21Climb(heads[i], 'Reserve your spot');
      if (block) __ov21Hide(block);
    }
  }

  function __ov21HideWorkshopLinks() {
    var els = document.querySelectorAll('a, button');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var t = (__ov21Text(el) || '').trim();
      if (t === 'Reserve your spot') { __ov21Hide(el); continue; }
      if (t.indexOf(WORKSHOP_WAITLIST) !== -1) { __ov21Hide(el); continue; }
      var href = el.getAttribute ? el.getAttribute('href') : null;
      if (href === '#schedule') __ov21Hide(el);
    }
  }

  function __ov21HideSchedule() {
    var sched = document.getElementById('schedule');
    if (sched && !__ov21IsProtected(__ov21Text(sched)) && !__ov21HasKeepHeading(sched)) {
      __ov21Hide(sched);
      return;
    }
    var heads = document.querySelectorAll('h2, h3');
    for (var i = 0; i < heads.length; i++) {
      var txt = __ov21Text(heads[i]);
      if (txt.indexOf('Live workshops') !== -1) {
        var block = __ov21Climb(heads[i], 'See schedule');
        if (block) __ov21Hide(block);
      } else if (txt.indexOf('How the waitlists work') !== -1 || txt.indexOf('How the rolling loop works') !== -1) {
        var block2 = __ov21Climb(heads[i], 'workshop');
        if (block2) __ov21Hide(block2);
      }
    }
  }

  function __ov21HideWorkshopWaitlist() {
    var heads = document.querySelectorAll('h2, h3, h4');
    for (var i = 0; i < heads.length; i++) {
      if (__ov21Text(heads[i]).indexOf(WORKSHOP_WAITLIST) !== -1) {
        var block = __ov21Climb(heads[i], 'Put us on the workshop waitlist');
        if (block) __ov21Hide(block);
      }
    }
  }

  function __ov21ReplaceAcross(el, exact, replacement) {
    if (!el) return false;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) nodes.push(node);
    var full = '';
    for (var i = 0; i < nodes.length; i++) full += nodes[i].nodeValue;
    var idx = full.indexOf(exact);
    if (idx === -1) return false;
    var updated = full.slice(0, idx) + replacement + full.slice(idx + exact.length);
    if (nodes.length) {
      nodes[0].nodeValue = updated;
      for (var j = 1; j < nodes.length; j++) nodes[j].nodeValue = '';
    }
    return true;
  }

  function __ov21FixHeading() {
    var heads = document.querySelectorAll('h2, h3');
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i];
      if (__ov21Text(h).indexOf('Three powerful ways') === -1) continue;
      var walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = walker.nextNode())) {
        if (n.nodeValue.indexOf('Three') !== -1) n.nodeValue = n.nodeValue.replace('Three', 'One');
        if (n.nodeValue.indexOf('ways') !== -1) n.nodeValue = n.nodeValue.replace('ways', 'way');
      }
      var parent = h.parentNode;
      if (parent) {
        var ps = parent.querySelectorAll('p');
        for (var j = 0; j < ps.length; j++) {
          if (__ov21Text(ps[j]).indexOf('one focused workshop') === -1) continue;
          var ok = __ov21ReplaceAcross(ps[j], 'Whether your teen needs a full year of live teaching, one focused workshop, self-paced depth, or just a quick win', 'Whether your teen needs self-paced depth or just a quick win');
          if (!ok) {
            var w2 = document.createTreeWalker(ps[j], NodeFilter.SHOW_TEXT, null);
            var n2;
            while ((n2 = w2.nextNode())) {
              n2.nodeValue = n2.nodeValue.replace('a full year of live teaching, one focused workshop, ', '').replace('one of these fits', 'this fits');
            }
          } else {
            var w3 = document.createTreeWalker(ps[j], NodeFilter.SHOW_TEXT, null);
            var n3;
            while ((n3 = w3.nextNode())) {
              n3.nodeValue = n3.nodeValue.replace('one of these fits', 'this fits');
            }
          }
        }
      }
    }
    var ps2 = document.querySelectorAll('p');
    for (var k = 0; k < ps2.length; k++) {
      if (__ov21Text(ps2[k]).indexOf('Just here for the workshops or the membership?') !== -1) {
        __ov21ReplaceAcross(ps2[k], 'Just here for the workshops or the membership?', 'Just here for the membership?');
      }
    }
  }

  function __ov21Apply() {
    if (!__ov21Ready()) return false;
    try {
      __ov21HideArticles();
      __ov21HideTableColumns();
      __ov21HideExplained();
      __ov21HideWorkshopLinks();
      __ov21HideSchedule();
      __ov21HideWorkshopWaitlist();
      __ov21FixHeading();
    } catch (e) {}
    try { document.body.dataset.os21Applied = '1'; } catch (e2) {}
    try { window.sessionStorage.setItem('os21', '1'); } catch (e3) {}
    return true;
  }

  var __ov21Tries = 0;
  var __ov21Timer = null;
  var __ov21Scheduled = false;

  function __ov21Schedule() {
    if (__ov21Scheduled) return;
    __ov21Scheduled = true;
    setTimeout(function () { __ov21Scheduled = false; __ov21Apply(); }, 0);
  }

  function __ov21Run() {
    __ov21Apply();
    __ov21Tries++;
    if (__ov21Tries > 240 && __ov21Timer) { clearInterval(__ov21Timer); __ov21Timer = null; }
  }

  __ov21Timer = setInterval(__ov21Run, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', __ov21Schedule);
  window.addEventListener('load', __ov21Schedule);
  window.addEventListener('click', __ov21Schedule, true);
  if ('MutationObserver' in window) {
    var __ov21Observer = new MutationObserver(function () { __ov21Schedule(); });
    __ov21Observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  __ov21Schedule();
})();
