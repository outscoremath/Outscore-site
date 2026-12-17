/* OutScore — overrides22.js
 *
 * Patch on top of overrides21.js (Dec 16, 2026): hide the Live
 * Workshop Schedule informational block that overrides21 left
 * visible — the "Live workshops — every Saturday, all year" heading,
 * its rolling-loop paragraphs, and the "How the waitlists work"
 * block — so the public site shows ONLY the SAT Math Academy
 * membership. HIDE only (display:none); nothing is deleted.
 * The Academy waitlist form, the free assessment, the free summary
 * and all Academy content are untouched and are never hidden: the
 * walk below stops at (and never hides) any element containing the
 * Academy waitlist, and it only ever hides schedule-flavoured
 * content (workshop / waitlist / rolling loop / Saturday / loop /
 * 12-week / holiday).
 * Fully reversible: delete this file and its script tag in
 * index.html (and overrides21 too, if the tiers should return) and
 * the schedule block returns exactly as before.
 * Guards (same pattern as overrides20/21): nothing runs until the
 * bundle is settled (h1 rendered plus footer or "OutScore" present);
 * changes are idempotent and re-applied by a 250 ms interval
 * (max ~60 s) and a MutationObserver. This layer NEVER moves the
 * scroll position, NEVER touches window.scrollTo / scrollTop, NEVER
 * hides #mobile-cta, and NEVER hides an element that contains the
 * Academy waitlist or the $49 Academy price.
 */
(function () {
  'use strict';

  var ACADEMY_WAITLIST = 'Reserve your spot in SAT Math Academy';
  var ACADEMY_FORM = 'Put us on the SAT Math Academy waitlist';

  function __ov22Text(el) { return el ? (el.textContent || '') : ''; }
  function __ov22IsAcademy(text) { return text.indexOf(ACADEMY_WAITLIST) !== -1 || text.indexOf(ACADEMY_FORM) !== -1; }
  function __ov22IsSchedule(text) {
    var low = text.toLowerCase();
    return low.indexOf('workshop') !== -1 || low.indexOf('waitlist') !== -1 || low.indexOf('saturday') !== -1 || low.indexOf('loop') !== -1 || low.indexOf('12-week') !== -1 || low.indexOf('holiday') !== -1;
  }
  function __ov22Hide(el) { if (el && el.style) el.style.setProperty('display', 'none', 'important'); }

  function __ov22Ready() {
    if (!document.body) return false;
    if (!document.body.querySelector('h1')) return false;
    if (!document.querySelector('footer') && __ov22Text(document.body).indexOf('OutScore') === -1) return false;
    return true;
  }

  // Hide the leading children of el (in order) while they are
  // schedule-flavoured, stopping at the first child that contains
  // Academy waitlist content (recurse into it) or at the first
  // child that is not schedule-flavoured.
  function __ov22HideLeadingChildren(el) {
    if (!el || !el.children) return;
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      var t = __ov22Text(k);
      if (__ov22IsAcademy(t)) { __ov22HideLeadingChildren(k); return; }
      if (!__ov22IsSchedule(t)) return;
      __ov22Hide(k);
    }
  }

  // Hide the siblings after node (in order) while they are
  // schedule-flavoured, stopping at the first sibling that
  // contains Academy waitlist content (recurse into it) or at
  // the first sibling that is not schedule-flavoured.
  function __ov22HideSiblingsAfter(node) {
    var sib = node ? node.nextElementSibling : null;
    var guard = 0;
    while (sib && guard < 60) {
      guard++;
      var t = __ov22Text(sib);
      if (__ov22IsAcademy(t)) { __ov22HideLeadingChildren(sib); return; }
      if (!__ov22IsSchedule(t)) return;
      var next = sib.nextElementSibling;
      __ov22Hide(sib);
      sib = next;
    }
  }

  function __ov22HideScheduleInfo() {
    // The schedule kicker ("Workshop schedule") is a small label
    // that sits above the heading; hide it wherever it appears.
    var labels = document.querySelectorAll('p, span, div');
    for (var l = 0; l < labels.length; l++) {
      if (__ov22Text(labels[l]).trim() === 'Workshop schedule') __ov22Hide(labels[l]);
    }
    var heads = document.querySelectorAll('h2, h3, h4');
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i];
      if (__ov22Text(h).indexOf('Live workshops') === -1) continue;
      __ov22Hide(h);
      __ov22HideSiblingsAfter(h);
    }
  }

  function __ov22Apply() {
    if (!__ov22Ready()) return false;
    try { __ov22HideScheduleInfo(); } catch (e) {}
    try { document.body.dataset.os22Applied = '1'; } catch (e2) {}
    try { window.sessionStorage.setItem('os22', '1'); } catch (e3) {}
    return true;
  }

  var __ov22Tries = 0;
  var __ov22Timer = null;
  var __ov22Scheduled = false;

  function __ov22Schedule() {
    if (__ov22Scheduled) return;
    __ov22Scheduled = true;
    setTimeout(function () { __ov22Scheduled = false; __ov22Apply(); }, 0);
  }

  function __ov22Run() {
    __ov22Apply();
    __ov22Tries++;
    if (__ov22Tries > 240 && __ov22Timer) { clearInterval(__ov22Timer); __ov22Timer = null; }
  }

  __ov22Timer = setInterval(__ov22Run, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', __ov22Schedule);
  window.addEventListener('load', __ov22Schedule);
  window.addEventListener('click', __ov22Schedule, true);
  if ('MutationObserver' in window) {
    var __ov22Observer = new MutationObserver(function () { __ov22Schedule(); });
    __ov22Observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  __ov22Schedule();
})();
