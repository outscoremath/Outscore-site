// overrides69.js — Dec 18, 2026, FULL REPLACEMENT of the bridge section
// (owner-dictated). Corrected copy of overrides66 — overrides66 never ran:
// it used single-quoted strings, and one dictated line contains a STRAIGHT
// apostrophe ("...classes don't teach..."), which terminated its string early
// and made the whole file a syntax error, so the bridge was never replaced
// (confirmed live Dec 18, 2026, 9:55 PM EST: the old bridge text was still
// showing after overrides66 deployed). This layer uses double-quoted strings
// for every dictated line, so the straight apostrophe is safe and the rendered
// text reads exactly as dictated. overrides66.js is left untouched in the repo
// and is no longer loaded. The bridge section keeps the overrides57 dark-panel
// styling with light, readable text; the section element itself is untouched.
// Revert: delete this file and remove its <script> tag from public/index.html.
// (Numbering: the owner asked for the bridge as "overrides64", but overrides64
// already existed as the price-card repair layer, so the bridge layer was
// overrides66; this corrected copy is overrides69.)
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os69) return;
  window.__os69 = true;
  window.__os69Found = false;
  window.__os69Builds = 0;
  // The heading is the first line.
  var HEADING = "We Built the Academy Backwards From the Score Your Teen Needs.";
  var P1 = "Most test prep throws random practice questions at your teen and hopes their score goes up. We take an engineering approach: find the exact failure points, fix them in order, and verify the results.";
  var P2 = "If you’re like most parents, you’re stuck in a tough spot:";
  var PAINS = [
    "You don’t have hours every night to sit at the kitchen table teaching high school math.",
    "The SAT has changed—and standard school classes don't teach test-day speed and shortcuts.",
    "Private tutors charge $200–$500/hour—with no guarantee your teen actually retains the material.",
    "Left alone, your teen spins their wheels—practicing what they already know while missing the same tricky concepts."
  ];
  var P3 = "That’s why we created OutScore Math Academy.";
  var P4 = "Inside the Academy, your teen’s diagnostic automatically builds their Top Priorities Roadmap—showing them exactly what to study first, step-by-step video breakdowns for every missed concept, and targeted drills until it clicks.";
  // The three closing bullets keep their bold lead-ins.
  var CLOSING = [
    ["Weekly Timed SATs:", " Every week, your teen takes a fresh, full-length timed SAT Math section under real test conditions."],
    ["Visible Proof of Progress:", " You watch their concept grid turn from gray to gold week after week—so you never have to wonder if it’s working."],
    ["Built to Replace Expensive Tutors:", " Everything your teen needs to master SAT Math is in one structured system, without paying thousands in hourly tutoring fees."]
  ];
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function mkP(text, fontSize, fontWeight) {
    var p = document.createElement('p');
    p.textContent = text;
    p.style.fontSize = fontSize;
    p.style.fontWeight = fontWeight;
    p.style.lineHeight = '1.6';
    p.style.margin = '12px 0';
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
      var b = document.createElement('strong');
      b.textContent = lead;
      li.appendChild(b);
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
    try { sec.setAttribute('data-os69', '1'); } catch (e) {}
    window.__os69Builds++;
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
      if (sec.getAttribute('data-os69') === '1' && norm(sec.textContent).indexOf(HEADING) === 0) return true;
    } catch (e) {}
    return norm(sec.textContent).indexOf(HEADING) === 0;
  }
  function apply() {
    var sec = null;
    try { sec = findOrCreateSummary(); } catch (e) { sec = null; }
    window.__os69Found = !!sec;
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
