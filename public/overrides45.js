// overrides45.js
// Stray top CTA (Dec 18 owner phone checks). Reversible layer - touches nothing else.
// Cause: overrides26 adds a closing CTA line ("Take the free SAT Math Assessment
// and claim your free two-page summary.") by inserting a wrap immediately
// before the FIRST <footer> in the document (footer.parentNode.insertBefore).
// overrides38 then renames EVERY matching link to "Take the free assessment
// and claim your free two-page guide." with no container check. If the first
// <footer> found is not the page-bottom footer, or a second copy is created,
// a copy of that CTA line renders above the navy header. The stray line is
// site-wide: it also renders at the top of /join, above the form.
// This layer enforces, positionally and per route:
// - On the homepage (/): among all copies of that CTA text (either wording),
//   only the deepest one in the document (the bottom CTA) stays visible;
//   any copy rendered in the top part of the page is hidden. If the only
//   copy is rendered at the very top, it is moved to just before the LAST
//   <footer> (the page-bottom one) instead of being hidden.
// - On every other page (/join and the rest): the line belongs only at the
//   bottom of the homepage, so every copy of it is hidden outright.
// The site is a single-page app, so routes change without a reload: the
// layer re-checks on DOM mutations, on popstate, and shortly after clicks.
// Defensive, idempotent: top-frame only.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  try {
    if (window.top !== window.self) return;
  } catch (e) {
    return;
  }
  if (window.__OS45) return;
  window.__OS45 = true;

  var CTA_TEXTS = [
    'Take the free assessment and claim your free two-page guide.',
    'Take the free SAT Math Assessment and claim your free two-page summary.'
  ];

  function textOf(el) {
    return ((el.textContent || '') + '').replace(/\s+/g, ' ').trim();
  }

  function isHomePage() {
    var p = '';
    try { p = window.location.pathname || '/'; } catch (e) { p = '/'; }
    return p === '/' || p === '' || p === '/index.html';
  }

  function isCta(el) {
    var t = textOf(el);
    var i;
    for (i = 0; i < CTA_TEXTS.length; i++) {
      if (t === CTA_TEXTS[i]) return true;
    }
    return false;
  }

  function docTop(el) {
    var r = el.getBoundingClientRect();
    return r.top + (window.scrollY || window.pageYOffset || 0);
  }

  function ctaWrap(el) {
    var node = el;
    var depth = 0;
    while (node && depth < 6) {
      if (node.getAttribute && node.getAttribute('data-os26-bottom-cta') === '1') return node;
      node = node.parentElement;
      depth++;
    }
    return el;
  }

  function hideWrap(el) {
    var wrap = ctaWrap(el);
    if (wrap.getAttribute('data-os45-hidden')) return;
    wrap.style.display = 'none';
    wrap.setAttribute('data-os45-hidden', '1');
  }

  function fixCtas() {
    var links = document.querySelectorAll('a, button');
    var matches = [];
    var i, el;
    for (i = 0; i < links.length; i++) {
      el = links[i];
      if (isCta(el)) matches.push(el);
    }
    if (matches.length === 0) return false;
    if (!isHomePage()) {
      for (i = 0; i < matches.length; i++) hideWrap(matches[i]);
      return true;
    }
    var docHeight = Math.max(
      document.body ? document.body.scrollHeight : 0,
      document.documentElement ? document.documentElement.scrollHeight : 0
    );
    var deepest = matches[0];
    var deepestTop = docTop(deepest);
    var j, top;
    for (j = 1; j < matches.length; j++) {
      top = docTop(matches[j]);
      if (top > deepestTop) { deepest = matches[j]; deepestTop = top; }
    }
    var changed = false;
    for (j = 0; j < matches.length; j++) {
      el = matches[j];
      if (el === deepest) continue;
      var wrap = ctaWrap(el);
      if (wrap.getAttribute('data-os45-hidden')) continue;
      wrap.style.display = 'none';
      wrap.setAttribute('data-os45-hidden', '1');
      changed = true;
    }
    if (matches.length === 1) {
      var only = matches[0];
      if (deepestTop < 300 && docHeight > 2000) {
        var onlyWrap = ctaWrap(only);
        if (!onlyWrap.getAttribute('data-os45-moved')) {
          var footers = document.querySelectorAll('footer');
          var target = footers.length ? footers[footers.length - 1] : null;
          try {
            if (target && target.parentNode) {
              target.parentNode.insertBefore(onlyWrap, target);
            } else if (document.body) {
              document.body.appendChild(onlyWrap);
            }
            onlyWrap.setAttribute('data-os45-moved', '1');
            changed = true;
          } catch (e) {}
        }
      }
    }
    return changed;
  }

  function run() {
    try { fixCtas(); } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  }
  window.addEventListener('load', run);
  run();

  var count = 0;
  var timer = setInterval(function () {
    run();
    if (++count >= 60) clearInterval(timer);
  }, 1000);

  // The site is a single-page app: routes change without a reload, so keep
  // watching for the stray line after navigation as well as after load.
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    var observer = new MutationObserver(function () { run(); });
    try {
      observer.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  window.addEventListener('popstate', function () { setTimeout(run, 300); });
  document.addEventListener('click', function () { setTimeout(run, 800); }, true);
})();
