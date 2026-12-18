// overrides57 — Mobile render fixes (Dec 18, 2026, urgent owner follow-up, phone screenshots 4:35 PM EST).
// Root causes, confirmed from the app bundle (public/assets/index-gmxzy28a.js) and the override layers:
// 1. Summary unreadable on phone: overrides55 never set a text color or background on
//    #os55-summary, so it inherits the app's dark-navy body text. On desktop it sits on the
//    page's white band (readable); on phone widths the band behind it is dark navy, so the
//    text is dark-on-dark. Fix (phone widths only, below the app's lg breakpoint 1024px):
//    dark navy panel background + text in the page's light body color #e6ecf8 (the hero
//    paragraph color), bold lead and "We got you." in white. Desktop is untouched.
// 2. Blank rows + empty bar on phone: the app renders a SECOND Academy layout for small
//    screens — a `lg:hidden` wrapper holding a "Top SAT scores" card and one <article> per
//    tier, each with its own <ul> of the 23 comparison features. overrides55's blank-row
//    audit only looked at the desktop [data-ov24-stack] and the desktop table, so it never
//    saw the mobile rows. The blank rows are the mobile <li>s whose labels overrides27's
//    owner-ordered delete-list text sweep hides wherever they render (workshops,
//    700-promise, recordings, sibling, assessment rows) — the sweep hides the label but
//    leaves the row shell + chevron. The empty rounded bar is the mobile "Top SAT scores"
//    card: overrides54 hid its inner content, leaving its outer rounded shell.
//    Fix: hide the emptied card shell and every blank <li> left in the mobile wrapper.
// 3. Old stack on phone: overrides24's [data-ov24-stack] is inserted as the next sibling of
//    the desktop role="table" — i.e. INSIDE the desktop table's wrapper, which carries
//    `hidden lg:block` (display:none below 1024px). So on phone widths the whole 15-row
//    stack is hidden and the app's native mobile tier cards show their own (old) feature
//    lists instead. Fix: clone the desktop 15-row stack into the mobile wrapper, right
//    after the Academy article, and hide the Academy article's native <ul> and the other
//    tier articles, so the phone shows the same single Academy price card + the same
//    15-row stack as desktop. (The clone's data-ov24-stack attribute is renamed so
//    overrides24/55/56 never move or rewrite it; its buttons get their own toggle.)
(function () {
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function visibleText(el) {
    if (!el) return '';
    var t = (typeof el.innerText === 'string') ? el.innerText : el.textContent;
    return norm(t || '');
  }

  function injectStyle() {
    if (document.getElementById('os57-style')) return;
    var st = document.createElement('style');
    st.id = 'os57-style';
    st.textContent =
      '[data-os57-stack] button span:nth-child(2){visibility:visible!important;opacity:1!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;}' +
      '@media (max-width:700px){[data-os57-stack] button{padding:14px 12px!important}[data-os57-stack] button span:nth-child(2){min-width:0!important;flex:1 1 auto!important;}}' +
      '@media (max-width:1023px){' +
      '#os55-summary{background:linear-gradient(180deg,#22335c 0%,#1b2a4a 100%)!important;border-radius:16px!important;padding:28px 22px!important;}' +
      '#os55-summary, #os55-summary *{color:#e6ecf8!important;}' +
      '#os55-summary strong{color:#ffffff!important;}' +
      '}';
    document.head.appendChild(st);
  }

  function academyArticle() {
    return document.querySelector('article[aria-label*="SAT Math Academy"]');
  }
  function mobileWrap() {
    var a = academyArticle();
    return a ? a.parentNode : null;
  }
  function desktopStack() {
    return document.querySelector('[data-ov24-stack]');
  }
  function stackLabels(stack) {
    var out = [];
    var btns = stack.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var spans = btns[i].querySelectorAll('span');
      out.push(norm(spans.length > 1 ? spans[1].textContent : btns[i].textContent));
    }
    return out;
  }
  function hasLabel(labels, want) {
    for (var i = 0; i < labels.length; i++) if (labels[i] === want) return true;
    return false;
  }

  var lastSig = '';
  function stripIds(node) {
    if (node.nodeType !== 1) return;
    node.removeAttribute('id');
    var kids = node.querySelectorAll('[id]');
    for (var i = 0; i < kids.length; i++) kids[i].removeAttribute('id');
  }
  function attachToggles(clone) {
    clone.addEventListener('click', function (e) {
      var t = e.target;
      var btn = (t && t.closest) ? t.closest('button') : null;
      if (!btn || !clone.contains(btn)) return;
      var panel = btn.nextElementSibling;
      if (!panel || panel.tagName !== 'DIV') {
        var row = btn.parentNode;
        panel = row ? row.querySelector('div') : null;
      }
      if (!panel) return;
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.style.display = open ? 'none' : 'block';
    });
  }

  function fixMobile() {
    var wrap = mobileWrap();
    var acad = academyArticle();
    if (!wrap || !acad) return;
    var i, j, m;
    var kids = wrap.children;
    for (i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.tagName !== 'ARTICLE') {
        var kt = visibleText(k);
        if (kt === '' || kt.indexOf('Top SAT scores start here') !== -1) k.style.display = 'none';
      }
    }
    var arts = wrap.querySelectorAll('article');
    for (j = 0; j < arts.length; j++) {
      if (arts[j] === acad) { arts[j].style.display = ''; continue; }
      arts[j].style.display = 'none';
    }
    var uls = acad.querySelectorAll('ul');
    for (var u = 0; u < uls.length; u++) uls[u].style.display = 'none';
    var lis = wrap.querySelectorAll('li');
    for (m = 0; m < lis.length; m++) {
      if (visibleText(lis[m]) === '') lis[m].style.display = 'none';
    }
    var stack = desktopStack();
    if (!stack) return;
    var labels = stackLabels(stack);
    if (labels.length < 15 || !hasLabel(labels, 'Explain every miss') || !hasLabel(labels, '11+ hours of video lessons')) {
      var stale = wrap.querySelector('[data-os57-stack]');
      if (stale) stale.parentNode.removeChild(stale);
      lastSig = '';
      return;
    }
    var sig = labels.join('|');
    var existing = wrap.querySelector('[data-os57-stack]');
    if (existing && sig === lastSig) return;
    if (existing) existing.parentNode.removeChild(existing);
    var clone = stack.cloneNode(true);
    clone.removeAttribute('data-ov24-stack');
    clone.setAttribute('data-os57-stack', '1');
    stripIds(clone);
    var cn = clone.querySelector('[data-ov24-cancel-note]');
    if (cn) cn.removeAttribute('data-ov24-cancel-note');
    attachToggles(clone);
    acad.parentNode.insertBefore(clone, acad.nextSibling);
    lastSig = sig;
  }

  function apply() {
    injectStyle();
    fixMobile();
  }

  apply();
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n > 360) clearInterval(iv); }, 500);
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { apply(); });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
})();
