// overrides56 — Fix summary placement + collapse doubled stack suffixes (Dec 18, 2026).
// - Move the overrides55 summary section to directly before the
//   "What's included in the Academy" heading. overrides55 anchored it to the
//   first ancestor that contains a table, which turns out to be the page root,
//   so it landed at the very top of the page, above the hero. This layer moves
//   the same node (it does not recreate it) to immediately before the heading.
// - Collapse doubled suffixes that overrides27's headline rewrites append to
//   rows whose label already ends that way:
//   "The Desmos course — included — included" -> "The Desmos course — included"
//   "Works on any device — phone, tablet, or computer — phone, tablet, or computer"
//   -> "Works on any device — phone, tablet, or computer"
// Runs on an interval + MutationObserver so it wins over re-renders and over
// overrides27's 120 s interval; this layer runs for 180 s.
(function () {
  var EM = '\u2014';

  function norm(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function academyH2() {
    var hs = document.querySelectorAll('h2');
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent) === "What's included in the Academy") return hs[i];
    }
    return null;
  }

  // Place the summary immediately before the Academy heading.
  function placeSummary() {
    var sec = document.getElementById('os55-summary');
    var h2 = academyH2();
    if (!sec || !h2 || !h2.parentNode) return;
    if (sec.nextSibling !== h2) h2.parentNode.insertBefore(sec, h2);
  }

  // "A — B — B" -> "A — B": drop a trailing segment that repeats the one before it.
  function dedupeSuffix(t) {
    var parts = t.split(' ' + EM + ' ');
    if (parts.length >= 3 && parts[parts.length - 1] === parts[parts.length - 2]) {
      parts.pop();
      return parts.join(' ' + EM + ' ');
    }
    return t;
  }

  function fixLabels() {
    var btns = document.querySelectorAll('[data-ov24-stack] button');
    for (var i = 0; i < btns.length; i++) {
      var spans = btns[i].querySelectorAll('span');
      if (spans.length < 2) continue;
      var head = spans[1];
      var cur = norm(head.textContent);
      var fixed = dedupeSuffix(cur);
      if (fixed !== cur) head.textContent = fixed;
    }
    var rhs = document.querySelectorAll('[role="rowheader"]');
    for (var j = 0; j < rhs.length; j++) {
      if (rhs[j].children.length > 0) continue; // keep nested markup intact
      var curRh = norm(rhs[j].textContent);
      var fixedRh = dedupeSuffix(curRh);
      if (fixedRh !== curRh) rhs[j].textContent = fixedRh;
    }
  }

  function apply() {
    placeSummary();
    fixLabels();
  }

  apply();
  var n = 0;
  var iv = setInterval(function () {
    apply();
    if (++n > 360) clearInterval(iv); // 180 s
  }, 500);
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { apply(); });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
})();
