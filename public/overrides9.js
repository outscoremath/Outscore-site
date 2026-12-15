// overrides9.js — Referral Program button in the footer (Dec 14, 2026).
//
// A small "Referral Program" button is added in the footer area at
// the very bottom of the homepage (dark footer, below the copyright
// and College Board disclaimer, alongside the Contact email link
// outscoremath@gmail.com). It is NOT in the sticky bottom bar and NOT
// in the pricing/packages area. Clicking it reveals one line of text
// right there in the footer, in place, with no new page:
// "Earn a $50 Amazon gift card when a friend buys a workshop — just
// have them mention your name when they sign up."
// Clicking again hides the line. This works WITH Change 5: the
// referral line stays OUT of the tiers/packages area (overrides8
// removes it there); this footer button is its new and only home on
// the page. Homepage only (path '/').
//
// The button is styled quietly to match the footer: no background or
// border, inherits the footer's font and muted colour, small size,
// underlined like the footer's other quiet links. The built bundle
// is not edited.
(function () {
  'use strict';
  var BUTTON_ID = 'ov9-referral';
  var TEXT_ID = 'ov9-referral-text';
  var REVEAL_TEXT = 'Earn a $50 Amazon gift card when a friend buys a workshop \u2014 just have them mention your name when they sign up.';
  var DISCLAIMER = 'This site and the guide are not affiliated with or endorsed by the College Board';
  var COPYRIGHT = '\u00a9 OutScore Math Academy';

  function isHomePage() {
    var path = window.location && window.location.pathname;
    return path === '/' || path === '';
  }

  function innermostContaining(needle) {
    var els = document.querySelectorAll('body *');
    var best = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if ((el.textContent || '').indexOf(needle) === -1) continue;
      var desc = el.querySelectorAll('*');
      var hasInner = false;
      for (var j = 0; j < desc.length; j++) {
        if ((desc[j].textContent || '').indexOf(needle) !== -1) { hasInner = true; break; }
      }
      if (!hasInner) { best = el; break; }
    }
    return best;
  }

  function insertButton() {
    if (!document.body || !isHomePage()) return;
    if (document.getElementById(BUTTON_ID)) return;
    var anchor = innermostContaining(DISCLAIMER);
    var parent = null;
    var after = null;
    if (anchor && anchor.parentNode) {
      parent = anchor.parentNode;
      after = anchor.nextSibling;
    } else {
      var copy = innermostContaining(COPYRIGHT);
      if (copy && copy.parentNode) {
        parent = copy.parentNode;
        after = null;
      }
    }
    if (!parent) return;
    var wrap = document.createElement('div');
    wrap.id = BUTTON_ID;
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Referral Program';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', TEXT_ID);
    button.style.cssText = 'background:none;border:0;padding:0;margin:0.75rem 0 0;font:inherit;font-size:0.875rem;color:inherit;text-decoration:underline;cursor:pointer;text-align:left;display:block;';
    var text = document.createElement('p');
    text.id = TEXT_ID;
    text.textContent = REVEAL_TEXT;
    text.hidden = true;
    text.style.cssText = 'margin:0.5rem 0 0;font-size:0.875rem;color:inherit;';
    button.addEventListener('click', function () {
      var open = text.hidden;
      text.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    });
    wrap.appendChild(button);
    wrap.appendChild(text);
    if (after) {
      parent.insertBefore(wrap, after);
    } else {
      parent.appendChild(wrap);
    }
  }

  function schedule() {
    if (schedule._t) return;
    schedule._t = setTimeout(function () {
      schedule._t = null;
      insertButton();
    }, 50);
  }

  function boot() {
    insertButton();
    if (window.MutationObserver && document.body) {
      var observer = new MutationObserver(function () { schedule(); });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
    var n = 0;
    var timer = setInterval(function () {
      insertButton();
      if (++n >= 10) clearInterval(timer);
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
