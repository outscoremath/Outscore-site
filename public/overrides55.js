// overrides55.js
// Dec 18, 2026 - owner direct orders, same homepage pass as overrides54. One new layer; no earlier layer is edited or deleted.
// (1) New punchy summary section between the hero ("Every concept found and fixed" card) and the "What's included in the Academy" heading. No "What's in the Academy exactly?" heading anywhere.
// (2) Stack labels tightened: video line -> "11+ hours of video lessons"; practice line -> "2,065-question practice bank". The AI tutor line is left exactly as settled, and nothing here says "hundreds per concept" (the settled claim is 35 practice questions per concept, in the bank row's dropdown). No score guarantees or outcome promises anywhere in this layer.
// (3) No empty rows: a runtime audit removes any stack / comparison-table row whose visible text is empty (a chevron with nothing beside it), and stack label text is forced visible on phone widths.
// (4) Stack complete: the Desmos and "why us vs free" checkmark points are folded up into the stack as short rows, with their detail in each row's dropdown. Two of them were already rows - the Desmos course row and the weekly parent-report row - so they are not duplicated.
// (5) Kill the essay: the Desmos prose block (#os27-desmos) and the "Free tools" prose block (#os27-why-free) are hidden. Kept: the renewal/cancel footnote, and the two-line closer as a standalone line under the stack.
// Revert: delete this file and its <script> tag in public/index.html, then redeploy.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os55) return;
  window.__os55 = true;
  var EM = '\u2014';
  var EN = '\u2013';
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function visibleText(el) {
    try { var t = el.innerText; if (t != null) return norm(t); } catch (e) {}
    return norm(el.textContent);
  }
  function labelOf(btn) {
    var t = visibleText(btn);
    t = t.replace(/\u2713/g, '').replace(/\u25BE/g, '').replace(/\u25B8/g, '').replace(/\u2304/g, '').trim();
    return t;
  }
  function hideEl(el) {
    if (!el || el.getAttribute('data-os55-hidden')) return;
    el.setAttribute('data-os55-hidden', '1');
    el.style.setProperty('display', 'none', 'important');
  }
  function academyH2() {
    var hs = document.querySelectorAll('h2');
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent) === "What's included in the Academy") return hs[i];
    }
    return null;
  }
  function academySection(h2) {
    var n = h2;
    while (n) {
      if (n.querySelector && n.querySelector('table')) return n;
      n = n.parentElement;
    }
    return h2.parentElement;
  }
  function injectStyle() {
    if (document.getElementById('os55-style')) return;
    var st = document.createElement('style');
    st.id = 'os55-style';
    st.textContent = '[data-ov24-stack] button span:nth-child(2){visibility:visible!important;opacity:1!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;}' +
      '[data-os55-row] button span:nth-child(2){visibility:visible!important;opacity:1!important;white-space:normal!important;}' +
      '@media (max-width:700px){[data-ov24-stack] button{padding:14px 12px!important;}[data-ov24-stack] button span:nth-child(2){min-width:0!important;flex:1 1 auto!important;}}' +
      '#os55-summary p{margin:12px 0;} #os55-summary ul{list-style:none;padding:0;margin:16px 0;} #os55-summary li{margin:10px 0;line-height:1.55;font-size:16px;}';
    document.head.appendChild(st);
  }
  function mkP(text, fontSize, fontWeight) {
    var p = document.createElement('p');
    p.style.fontSize = fontSize;
    p.style.fontWeight = fontWeight;
    p.style.lineHeight = fontWeight === '800' ? '1.3' : '1.6';
    p.style.margin = fontWeight === '800' ? '0 0 14px' : '12px 0';
    p.textContent = text;
    return p;
  }
  function buildSummary() {
    if (document.getElementById('os55-summary')) return;
    var h2 = academyH2();
    if (!h2) return;
    var sec = academySection(h2);
    var wrap = document.createElement('section');
    wrap.id = 'os55-summary';
    wrap.setAttribute('data-os55', 'summary');
    wrap.setAttribute('aria-label', 'Why we built the Academy');
    wrap.style.margin = '36px auto';
    wrap.style.maxWidth = '880px';
    wrap.style.padding = '0 20px';
    wrap.style.color = '#1B2A4A';
    wrap.style.textAlign = 'left';
    wrap.appendChild(mkP('We built the Academy backwards from the score your teen needs.', '22px', '800'));
    wrap.appendChild(mkP('It starts with the assessment. It finds the gaps ' + EM + ' every concept your teen is losing points on.', '16px', '400'));
    var pains = [
      "You don't have time to sit with your teen every day.",
      'The math is beyond you now.',
      'A tutor at $200' + EN + '$500 is out of the question.',
      'Left alone, your teen just spins their wheels, month after month.'
    ];
    var ul = document.createElement('ul');
    for (var i = 0; i < pains.length; i++) {
      var li = document.createElement('li');
      var dot = document.createElement('span');
      dot.textContent = '\u2022';
      dot.style.color = '#D97706';
      dot.style.fontWeight = '700';
      dot.style.marginRight = '10px';
      li.appendChild(dot);
      li.appendChild(document.createTextNode(pains[i]));
      ul.appendChild(li);
    }
    wrap.appendChild(ul);
    var got = document.createElement('p');
    got.style.fontSize = '16px';
    got.style.lineHeight = '1.6';
    got.style.margin = '12px 0';
    var strong = document.createElement('strong');
    strong.textContent = 'We got you.';
    got.appendChild(strong);
    got.appendChild(document.createTextNode(" That's why we founded OutScore Math Academy."));
    wrap.appendChild(got);
    wrap.appendChild(mkP("Inside, your teen's assessment results become Top Priorities " + EM + " they tell your teen exactly where to go and what to work on. It's like someone holding their hand, without paying someone to hold their hand.", '16px', '400'));
    wrap.appendChild(mkP("You see progress, and gaps closing, week after week. There's a brand-new timed SAT every week. And your teen stays until the gaps are closed.", '16px', '400'));
    wrap.appendChild(mkP("We'll keep refining the Academy and giving you the best value we can, so you never have to pay thousands for tutoring.", '16px', '400'));
    if (!sec || !sec.parentNode || sec === document.body) {
      h2.parentNode.insertBefore(wrap, h2);
    } else {
      sec.parentNode.insertBefore(wrap, sec);
    }
  }
  function stackWrap() { return document.querySelector('[data-ov24-stack]'); }
  function renameStackLabels() {
    var stack = stackWrap();
    if (!stack) return;
    var btns = stack.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var head = btns[i].children[1];
      if (!head) continue;
      var t = norm(head.textContent);
      if (t === '59 long-form video lessons') { head.textContent = '11+ hours of video lessons'; head.setAttribute('data-os55-renamed', 'video'); }
      else if (t === '2,065 practice questions') { head.textContent = '2,065-question practice bank'; head.setAttribute('data-os55-renamed', 'bank'); }
    }
  }
  var NEW_ROWS = [
    { label: 'Word problems become pictures', body: 'Type the problem in, watch it turn into a graph, and read the answer off the picture. No more guessing what the question is asking.', after: 'The Desmos course' },
    { label: 'The hardest questions, solved in Desmos', body: 'The course ends where it matters most: the toughest questions on the test, worked through step by step in Desmos.', after: 'Word problems become pictures' },
    { label: 'Nothing extra to buy', body: 'The course is inside every Academy plan, next to the lessons and the practice questions. No add-on, no upgrade, no separate checkout.', after: 'The hardest questions, solved in Desmos' },
    { label: 'Start with a diagnosis', body: 'Our free assessment reads all 59 concepts and returns a score out of 800 plus the exact concepts costing your teen points ' + EM + ' before a dollar is spent.', before: 'A personal roadmap from your assessment' },
    { label: 'Put everything in order', body: 'Lessons, practice, the Guide, and the Desmos course all follow the same 59-concept map, so your teen always works on the next right thing ' + EM + ' never random questions.', after: 'A personal roadmap from your assessment' },
    { label: 'Explain every miss', body: "All 2,065 practice questions carry a full step-by-step solution, and a 24/7 instructor answers questions the moment they're stuck " + EM + ' not the next day.', after: '24/7 AI instructor' }
  ];
  function findRow(stack, needle) {
    var btns = stack.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if (norm(btns[i].textContent).indexOf(needle) !== -1) return btns[i].parentElement;
    }
    return null;
  }
  function hasRow(stack, label) {
    var btns = stack.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if (labelOf(btns[i]) === label) return true;
    }
    return false;
  }
  function buildRow(def) {
    var row = document.createElement('div');
    row.setAttribute('data-os55-row', '1');
    row.setAttribute('data-os55-label', def.label);
    row.style.borderBottom = '1px solid #e5e7eb';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.style.display = 'flex';
    btn.style.alignItems = 'flex-start';
    btn.style.gap = '10px';
    btn.style.width = '100%';
    btn.style.padding = '14px 16px';
    btn.style.background = 'transparent';
    btn.style.border = 'none';
    btn.style.cursor = 'pointer';
    btn.style.textAlign = 'left';
    btn.style.fontSize = '16px';
    btn.style.fontWeight = '700';
    btn.style.lineHeight = '1.35';
    btn.style.color = '#1B2A4A';
    var check = document.createElement('span');
    check.textContent = '\u2713';
    check.style.color = '#15803d';
    check.style.flexShrink = '0';
    var head = document.createElement('span');
    head.textContent = def.label;
    head.style.flex = '1';
    var chev = document.createElement('span');
    chev.textContent = '\u25BE';
    chev.style.color = '#D97706';
    chev.style.flexShrink = '0';
    chev.style.transition = 'transform 0.2s ease';
    btn.appendChild(check);
    btn.appendChild(head);
    btn.appendChild(chev);
    var panel = document.createElement('div');
    panel.style.display = 'none';
    panel.style.padding = '0 16px 16px 42px';
    panel.style.fontSize = '15px';
    panel.style.lineHeight = '1.55';
    panel.style.color = '#334155';
    var p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = def.body;
    panel.appendChild(p);
    btn.addEventListener('click', function () {
      var isOpen = panel.style.display !== 'none';
      panel.style.display = isOpen ? 'none' : 'block';
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      chev.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
    });
    row.appendChild(btn);
    row.appendChild(panel);
    return row;
  }
  function addNewRows() {
    var stack = stackWrap();
    if (!stack) return;
    for (var i = 0; i < NEW_ROWS.length; i++) {
      var def = NEW_ROWS[i];
      if (hasRow(stack, def.label)) continue;
      var row = buildRow(def);
      var anchor = null;
      if (def.after) anchor = findRow(stack, def.after);
      if (anchor) {
        anchor.parentNode.insertBefore(row, anchor.nextSibling);
      } else if (def.before) {
        anchor = findRow(stack, def.before);
        if (anchor) anchor.parentNode.insertBefore(row, anchor);
        else stack.appendChild(row);
      } else {
        stack.appendChild(row);
      }
    }
  }
  function rowIsBlank(el) {
    var t = visibleText(el);
    t = t.replace(/\u2713/g, '').replace(/\u25BE/g, '').replace(/\u25B8/g, '').replace(/\u2304/g, '').trim();
    return t === '';
  }
  function auditBlankRows() {
    var stack = stackWrap();
    if (stack) {
      var btns = stack.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        var head = btns[i].children[1];
        if (head && head.style.display === 'none') head.style.display = '';
        if (head) {
          head.style.setProperty('visibility', 'visible', 'important');
          head.style.setProperty('opacity', '1', 'important');
        }
        if (rowIsBlank(btns[i])) {
          var row = btns[i].parentElement;
          if (row && row !== stack) hideEl(row);
        }
      }
    }
    var tables = document.querySelectorAll('table, [role="table"]');
    for (var t = 0; t < tables.length; t++) {
      var table = tables[t];
      var al = norm(table.getAttribute('aria-label') || '');
      if (al.indexOf("What's included") === -1 && norm(table.textContent).indexOf('SAT Math Academy') === -1) continue;
      var rows = table.querySelectorAll('[role="row"], tr, [role="rowheader"]');
      for (var r = 0; r < rows.length; r++) {
        var el = rows[r];
        if (el.getAttribute && el.getAttribute('role') === 'columnheader') continue;
        if (el.querySelector && el.querySelector('[role="columnheader"]')) continue;
        if (rowIsBlank(el)) {
          hideEl(el);
          var par = el.parentElement;
          if (par && par !== table && rowIsBlank(par)) hideEl(par);
        }
      }
    }
    var h2 = academyH2();
    if (h2) {
      var sec = academySection(h2);
      if (sec) {
        var bs = sec.querySelectorAll('button');
        for (var b = 0; b < bs.length; b++) {
          var btn = bs[b];
          if (btn.id === 'mobile-cta' || btn.closest('#mobile-cta')) continue;
          if (btn.getAttribute('aria-label')) continue;
          if (btn.querySelector('svg, img')) continue;
          if (rowIsBlank(btn)) {
            var par2 = btn.parentElement;
            if (par2 && par2 !== sec && rowIsBlank(par2)) hideEl(par2);
            else hideEl(btn);
          }
        }
      }
    }
  }
  function ensureCloser() {
    var stack = stackWrap();
    if (!stack || document.getElementById('os55-closer')) return;
    var p = document.createElement('p');
    p.id = 'os55-closer';
    p.setAttribute('data-os55', 'closer');
    p.style.margin = '0';
    p.style.padding = '14px 16px 4px';
    p.style.fontWeight = '700';
    p.style.fontSize = '16px';
    p.style.lineHeight = '1.45';
    p.style.color = '#1B2A4A';
    p.style.textAlign = 'center';
    p.appendChild(document.createTextNode('One hour of private SAT tutoring runs $175' + EN + '$300.'));
    p.appendChild(document.createElement('br'));
    p.appendChild(document.createTextNode('A month of everything above is $49.'));
    var foot = stack.querySelector('[data-ov24-cancel-note]');
    if (foot) stack.insertBefore(p, foot);
    else stack.appendChild(p);
  }
  function removeEssay() {
    ensureCloser();
    var desmos = document.getElementById('os27-desmos');
    if (desmos) hideEl(desmos);
    var why = document.getElementById('os27-why-free');
    if (why) hideEl(why);
    var hs = document.querySelectorAll('h2');
    for (var i = 0; i < hs.length; i++) {
      var t = norm(hs[i].textContent);
      if (t === 'The calculator is built into the test. We teach your teen to master it.' || t === 'Free tools give your teen questions. The Academy gives them a plan.') {
        var sec = hs[i].closest('section, div');
        if (sec && sec.id !== 'os55-summary') hideEl(sec);
      }
    }
  }
  function apply() {
    try { injectStyle(); } catch (e) {}
    try { buildSummary(); } catch (e) {}
    try { renameStackLabels(); } catch (e) {}
    try { addNewRows(); } catch (e) {}
    try { ensureCloser(); } catch (e) {}
    try { removeEssay(); } catch (e) {}
    try { auditBlankRows(); } catch (e) {}
  }
  apply();
  var n = 0;
  var iv = setInterval(function () {
    apply();
    if (++n >= 240) clearInterval(iv);
  }, 500);
  if (window.MutationObserver) {
    var deb = null;
    var mo = new MutationObserver(function () {
      if (deb) return;
      deb = setTimeout(function () { deb = null; apply(); }, 300);
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
})();
