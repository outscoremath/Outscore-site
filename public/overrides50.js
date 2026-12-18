// overrides50.js
// Hero assessment paragraph - force-show (Dec 18, 2026). Reversible layer - touches nothing else.
//
// What was seen on the live rendered homepage (Dec 18, 12:52 PM EST on the
// owner's phone, and again on desktop at 12:57 PM): the founder line is
// visible, then the page goes straight to the "Every concept found and
// fixed" card. The assessment paragraph ("Start with the free assessment.
// We engineered 22 questions ...") is in the site's code - the app bundle
// still renders the original paragraph ("The free SAT assessment is your
// teen's starting point ...") and overrides6.js replaces it with the owner
// text - but it is not in the rendered page. The sibling founder paragraph
// is produced by the very same overrides6 replacement pass and renders
// fine, so overrides6 runs; the assessment paragraph is lost downstream
// of it. The change that coincides with it disappearing is the latest
// commit (Dec 18, 12:37 PM) moving overrides48.js to load before the app
// script, so its pre-paint guard now sweeps the hero as it is first
// rendered, ahead of the hero text surgery in overrides12/44 and the
// paragraph replacement in overrides6. No earlier layer is edited here,
// per the layer discipline; this layer simply guarantees the paragraph
// itself, whichever way it is lost:
//   - if the paragraph element exists (either wording), it is un-hidden,
//     its text is set to the exact owner wording, and it is marked so a
//     stylesheet rule keeps it visible;
//   - if the element is gone, it is re-created as its own <p> directly
//     after the founder paragraph, copying the founder paragraph's classes,
//     so it is a separate paragraph, not text jammed into the founder line.
// The gap between the two paragraphs is exactly the 0.9em the owner set:
// this layer puts margin-bottom 0.9em on the founder paragraph (the same
// value overrides42 sets) and no extra top margin on the assessment
// paragraph, so the two are never jammed together and never double-spaced.
// The hero is otherwise untouched: the H1, the "Engineered for
// Top-Percentile Scores" line, the founder paragraph's text, and the hidden
// third line ("Your highest SAT math score. That's the goal.") are all left
// exactly as they are - this layer never un-hides an element containing
// that third line.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  if (window.__OS50) return;
  window.__OS50 = true;

  var ASSESS_TEXT = 'Start with the free assessment. We engineered 22 questions to test your teen\u2019s SAT math knowledge across every concept \u2014 that\u2019s their starting point. Once they take it, we study their results and send a free analysis: what they\u2019ve mastered, where the gaps are, and our recommended next steps to reach their target SAT math score.';
  var FOUNDER_START = 'Founded by an automotive mechanical engineer';
  var ASSESS_START = 'Start with the free assessment';
  var ASSESS_ORIGINAL = 'The free SAT assessment is your teen\u2019s starting point';

  function textOf(el) {
    return ((el.textContent || '') + '').replace(/\s+/g, ' ').trim();
  }
  function founderPara() {
    var ps = document.querySelectorAll('p');
    for (var i = 0; i < ps.length; i++) {
      if (textOf(ps[i]).indexOf(FOUNDER_START) === 0) return ps[i];
    }
    return null;
  }
  // The genuine hero assessment <p>: a <p> with either wording, sitting in
  // the same parent as the founder <p> (the hero copy block), or - if some
  // layer moved it - anywhere else in the document. Created copies made by
  // this layer (data-os50-created) do not count as genuine.
  function genuinePara(founder) {
    var ps = document.querySelectorAll('p');
    var i, t, fallback = null;
    for (i = 0; i < ps.length; i++) {
      if (ps[i].hasAttribute && ps[i].hasAttribute('data-os50-created')) continue;
      t = textOf(ps[i]);
      if (t.indexOf(ASSESS_START) === 0 || t.indexOf(ASSESS_ORIGINAL) === 0) {
        if (founder && ps[i].parentElement === founder.parentElement) return ps[i];
        if (!fallback) fallback = ps[i];
      }
    }
    return fallback;
  }
  function createdPara() {
    var els = document.querySelectorAll('[data-os50-created]');
    return els.length ? els[0] : null;
  }
  function ensureStyle() {
    if (document.getElementById('os50-assess-style')) return;
    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;
    var st = document.createElement('style');
    st.id = 'os50-assess-style';
    st.setAttribute('data-os50-style', '1');
    st.textContent = '[data-os50-assessment]{display:block !important;visibility:visible !important;opacity:1 !important;}';
    head.appendChild(st);
  }
  function clearHidden(el) {
    if (!el || !el.style) return;
    try {
      // removeProperty beats both plain and !important inline display:none.
      if (el.style.removeProperty) {
        el.style.removeProperty('display');
        el.style.removeProperty('visibility');
        el.style.removeProperty('opacity');
      }
      if (el.style.display === 'none') el.style.display = '';
      if (el.style.visibility === 'hidden') el.style.visibility = '';
      if (el.hasAttribute && el.hasAttribute('hidden')) el.removeAttribute('hidden');
    } catch (e) {}
  }
  function showPara(p, founder) {
    clearHidden(p);
    p.setAttribute('data-os50-assessment', '1');
    if (textOf(p) !== ASSESS_TEXT) {
      try { p.textContent = ASSESS_TEXT; } catch (e) {}
    }
    try { p.style.marginTop = ''; } catch (e) {}
    // If some layer moved it out of the hero copy block, move it back to
    // directly after the founder paragraph. The founder paragraph itself
    // and the hidden third hero line are never moved or un-hidden.
    try {
      if (founder && founder.parentElement && p.parentElement !== founder.parentElement) {
        founder.parentElement.insertBefore(p, founder.nextSibling);
      }
    } catch (e) {}
  }
  function createPara(founder) {
    var p = document.createElement('p');
    try { p.className = founder.className || ''; } catch (e) {}
    p.setAttribute('data-os50-assessment', '1');
    p.setAttribute('data-os50-created', '1');
    p.textContent = ASSESS_TEXT;
    try { p.style.marginTop = ''; } catch (e) {}
    try {
      if (founder.parentElement) founder.parentElement.insertBefore(p, founder.nextSibling);
    } catch (e) {
      try { founder.parentElement.appendChild(p); } catch (e2) {}
    }
    return p;
  }
  function run() {
    try { ensureStyle(); } catch (e) {}
    var founder = null;
    try { founder = founderPara(); } catch (e) {}
    if (!founder) return;
    // Exactly the 0.9em gap the owner set (same value overrides42 sets).
    try { founder.style.marginBottom = '0.9em'; } catch (e) {}
    var genuine = null;
    try { genuine = genuinePara(founder); } catch (e) {}
    if (genuine) {
      // The real paragraph is back: drop any copy this layer created so
      // the paragraph never appears twice.
      try {
        var mine = createdPara();
        if (mine && mine !== genuine && mine.parentElement) mine.parentElement.removeChild(mine);
      } catch (e) {}
      try { showPara(genuine, founder); } catch (e) {}
      return;
    }
    try {
      var mine2 = createdPara();
      if (mine2) { clearHidden(mine2); return; }
    } catch (e) {}
    try { createPara(founder); } catch (e) {}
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
