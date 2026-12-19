// overrides66.js — Dec 18, 2026, FULL REPLACEMENT of the bridge section
// (owner-dictated). New layer only; no earlier layer is edited or deleted.
//
// NOTE ON NUMBERING: the owner asked for this as "overrides64", but
// overrides64 already exists — it is the price-card repair layer (committed
// Dec 18, 9:09 PM EST, deployed and live). Renaming or reusing it would break
// that layer and the discipline, so this bridge layer takes the next free
// number, overrides66.
//
// The bridge is the block under "Every concept found and fixed," before
// "What's included in the Academy": the <section id="os55-summary"> that
// overrides55 inserted and overrides57 restyled. This layer replaces its
// ENTIRE content with the exact text below — nothing added, nothing dropped,
// no wording changes. The section element itself is not touched, so its
// current dark-panel styling with light, readable text (the overrides57
// treatment: dark navy gradient, #E6ECF8 text, white bold lead-ins) stays
// exactly as it is. The heading is the first line. The three closing bullets
// keep their bold lead-ins; the four middle bullets have no lead-ins.
//
// Survival: overrides55's buildSummary() returns early when #os55-summary
// already exists, so it never restores the old content; overrides57 only
// styles the section and never rewrites its text. This layer still re-checks
// on a 1-second interval (never expires) and a MutationObserver, and only
// rebuilds when the section does not already start with the new heading, so
// in steady state it makes no changes at all.
// Revert: delete this file and remove its <script> tag from public/index.html
// (the section keeps the new content until overrides55 is also removed; the
// old bridge text lives in overrides55.js).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os66) return;
  window.__os66 = true;
  window.__os66Found = false;
  window.__os66Builds = 0;
  var HEADING = 'We Built the Academy Backwards From the Score Your Teen Needs.';
  var P1 = 'Most test prep throws random practice questions at your teen and hopes their score goes up. We take an engineering approach: find the exact failure points, fix them in order, and verify the results.';
  var P2 = 'If you’re like most parents, you’re stuck in a tough spot:';
  var PAINS = [
    'You don’t have hours every night to sit at the kitchen table teaching high school math.',
    'The SAT has changed—and standard school classes don't teach test-day speed and shortcuts.',
    'Private tutors charge $200–$500/hour—with no guarantee your teen actually retains the material.',
    'Left alone, your teen spins their wheels—practicing what they already know while missing the same tricky concepts.'
  ];
  var P3 = 'That’s why we created OutScore Math Academy.';
  var P4 = 'Inside the Academy, your teen’s diagnostic automatically builds their Top Priorities Roadmap—showing them exactly what to study first, step-by-step video breakdowns for every missed concept, and targeted drills until it clicks.';
  var CLOSING = [
    ['Weekly Timed SATs:', ' Every week, your teen takes a fresh, full-length timed SAT Math section under real test conditions.'],
    ['Visible Proof of Progress:', ' You watch their concept grid turn from gray to gold week after week—so you never have to wonder if it’s working.'],
    ['Built to Replace Expensive Tutors:', ' Everything your teen needs to master SAT Math is in one structured system, without paying thousands in hourly tutoring fees.']
  ];

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function mkP(text, fontSize, fontWeight) {
    var p = document.createElement('p');
    p.style.fontSize = fontSize;
    p.style.fontWeight = fontWeight;
    p.style.lineHeight = '1.6';
    p.style.margin = '12px 0';
    p.textContent = text;
    return p;
  }

  function mkLi(text, lead) {
    var li = document.createElement('li');
    var dot = document.createElement('span');
    dot.textContent = '•';
    dot.style.color = '#D97706';
    dot.style.fontWeight = '700';
    dot.style.marginRight = '10px';
    li.appendChild(dot);
    if (lead) {
      var strong = document.createElement('strong');
      strong.textContent = lead;
      li.appendChild(strong);
    }
    li.appendChild(document.createTextNode(text));
    return li;
  }

  function mkUl(items, withLead) {
    var ul = document.createElement('ul');
    for (var i = 0; i < items.length; i++) {
      if (withLead) ul.appendChild(mkLi(items[i][1], items[i][0]));
      else ul.appendChild(mkLi(items[i], null));
    }
    return ul;
  }

  function buildContent(sec) {
    while (sec.firstChild) sec.removeChild(sec.firstChild);
    sec.appendChild(mkP(HEADING, '22px', '800'));
    sec.appendChild(mkP(P1, '16px', '400'));
    sec.appendChild(mkP(P2, '16px', '400'));
    sec.appendChild(mkUl(PAINS, false));
    sec.appendChild(mkP(P3, '16px', '400'));
    sec.appendChild(mkP(P4, '16px', '400'));
    sec.appendChild(mkUl(CLOSING, true));
    try { sec.setAttribute('data-os66', '1'); } catch (e) {}
    window.__os66Builds++;
  }

  function academyH2() {
    var hs = document.querySelectorAll('h1,h2,h3');
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent).indexOf("What's included in the Academy") !== -1) return hs[i];
    }
    return null;
  }

  function findOrCreateSummary() {
    var sec = document.getElementById('os55-summary');
    if (sec) return sec;
    try {
      var h2 = academyH2();
      if (!h2) return null;
      var wrap = document.createElement('section');
      wrap.id = 'os55-summary';
      wrap.setAttribute('data-os55', 'summary');
      wrap.setAttribute('aria-label', 'Why we built the Academy');
      wrap.style.margin = '36px auto';
      wrap.style.maxWidth = '880px';
      wrap.style.padding = '0 20px';
      wrap.style.color = '#1B2A4A';
      wrap.style.textAlign = 'left';
      if (h2.parentNode) h2.parentNode.insertBefore(wrap, h2);
      else return null;
      return wrap;
    } catch (e) { return null; }
  }

  function isNewContent(sec) {
    try {
      if (sec.getAttribute('data-os66') === '1' && norm(sec.textContent).indexOf(HEADING) === 0) return true;
    } catch (e) {}
    return norm(sec.textContent).indexOf(HEADING) === 0;
  }

  function apply() {
    var sec = null;
    try { sec = findOrCreateSummary(); } catch (e) { sec = null; }
    window.__os66Found = !!sec;
    if (!sec) return;
    if (isNewContent(sec)) return;
    try { buildContent(sec); } catch (e) {}
  }

  apply();
  setInterval(apply, 1000); // never expires: re-apply for the whole page lifetime
  if (window.MutationObserver) {
    var deb = null;
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; apply(); }, 250);
    });
    try { mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
})();
