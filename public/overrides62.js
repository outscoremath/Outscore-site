// overrides62.js — Dec 18, 2026, Academy price-card restructure (owner-dictated).
// New layer only; no earlier layer is edited or deleted.
//
// The card (both renders: desktop and the mobile lg:hidden copy are both
// [role=columnheader] elements containing "SAT Math Academy" — the same
// finder overrides29 uses) is rebuilt top to bottom, exactly as dictated:
//  1. "SAT Math Academy" — bigger: 2.5rem, weight 800, the dominant title.
//  2. "(self-paced)" — untouched, directly under the title (its own size is
//     pinned at runtime so the bigger title cannot grow it).
//  3. "Starting at" — the overrides26/29 headline's first span, now a block
//     line under "(self-paced)", sized to match "(self-paced)" (read live).
//  4. "$49" — the headline's second span, block line, 3.25rem, weight 800.
//  5. "monthly" — new line under the $49, 1rem, weight 500.
//  6. Plan line, kept, plus the missed year plan:
//     "$49 monthly · $99 every three months · $149 every six months · $199 every year"
//  7. "Reserve Your Spot" is hidden and replaced by a big orange full-width
//     button "Join the Academy", same orange (#F97316) and pill style family
//     as the top-bar Join button, linking to the Academy app — the same
//     destination as the top-bar Join button (https://outscore-academy.onrender.com,
//     overrides51's ACADEMY_URL; read from the live top-bar link when present).
// Everything else in the card and section stays the same.
//
// How this layer survives the earlier layers (all of which keep running):
//  - overrides15 runs every second and strips "$199" (and "$299") from any
//    single text node, so every price here is built as separate "$" and
//    number spans — no text node ever contains "$199" (the overrides25
//    technique). The plan line is rebuilt only if its text has been damaged,
//    so in steady state this layer makes no structural changes at all.
//  - overrides29 rebuilds any price line in a card whose text is not exactly
//    its old EXPECTED_LINE (no year plan). This layer therefore leaves the
//    original price-line element's text exactly as overrides29 expects and
//    hides it, and inserts its own plan line. overrides29 skips a price line
//    that contains an a/button/h1/h2/h3 descendant, so the new plan line
//    carries a visually-hidden anchor (display:none, aria-hidden) — that is
//    the only reason that anchor exists.
//  - When hiding the original price line, this layer never hides an ancestor
//    of its own new elements: any element containing a [data-os62-*] node is
//    excluded, so a wrapper holding the new plan line can never be hidden.
//  - overrides28 sets the title to 2rem and overrides29 sets the $49 span to
//    3rem, but only when they rewrite; this layer re-applies its sizes on a
//    1-second interval (never expires) and a MutationObserver, like
//    overrides60. Their intervals stop after ~120s; this layer's does not,
//    so it wins long-term. Style-only re-application does not retrigger
//    their observers (they watch childList/characterData only).
//  - overrides43's /join capture handler is attached only to the top-bar link
//    element, and overrides51 only retargets top-bar Join links, so the new
//    card Join link keeps its Academy-app href.
// Revert: delete this file and remove its <script> tag from public/index.html
// (the original price line and Reserve button stay hidden in the DOM, so
// removing this layer restores the previous card).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os62) return;
  window.__os62 = true;
  window.__os62CardCount = 0;
  window.__os62JoinCount = 0;
  var ACADEMY_URL = 'https://outscore-academy.onrender.com';
  var ORANGE = '#F97316';
  var ORANGE_HOVER = '#EA580C';
  var NAVY = '#1B2A4A';
  var MUTED = '#475569';
  var PLAN_TEXT = '$49 monthly · $99 every three months · $149 every six months · $199 every year';

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function set(el, prop, val) { try { el.style.setProperty(prop, val, 'important'); } catch (e) {} }

  function injectStyle() {
    if (document.getElementById('os62-style')) return;
    var st = document.createElement('style');
    st.id = 'os62-style';
    st.textContent =
      '[data-os62-join]{display:block !important;width:100% !important;box-sizing:border-box !important;' +
      'background:' + ORANGE + ' !important;color:#FFFFFF !important;font-weight:700 !important;' +
      'font-size:1.125rem !important;line-height:1.2 !important;padding:16px 24px !important;' +
      'border-radius:9999px !important;text-align:center !important;text-decoration:none !important;' +
      'margin-top:16px !important;cursor:pointer !important;}' +
      '[data-os62-join]:hover,[data-os62-join]:focus{background:' + ORANGE_HOVER + ' !important;color:#FFFFFF !important;}' +
      '[data-os62-planline]{display:block !important;font-size:1rem !important;font-weight:500 !important;' +
      'color:' + MUTED + ' !important;line-height:1.5 !important;margin-top:12px !important;}' +
      '[data-os62-monthly]{display:block !important;font-size:1rem !important;font-weight:500 !important;' +
      'color:' + MUTED + ' !important;line-height:1.4 !important;margin-top:2px !important;}';
    (document.head || document.documentElement).appendChild(st);
  }

  function academyUrl() {
    try {
      var links = document.querySelectorAll('a');
      for (var i = 0; i < links.length; i++) {
        if (norm(links[i].textContent) === 'Join the Academy' && links[i].href &&
            links[i].href.indexOf('outscore-academy.onrender.com') !== -1) return links[i].href;
      }
    } catch (e) {}
    return ACADEMY_URL;
  }

  function findCards() {
    var out = [];
    var hs = document.querySelectorAll('[role="columnheader"]');
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent).indexOf('SAT Math Academy') !== -1) out.push(hs[i]);
    }
    return out;
  }

  function leafIn(card, pred) {
    var all = card.querySelectorAll('*');
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!pred(el)) continue;
      var childHit = false;
      var kids = el.querySelectorAll('*');
      for (var j = 0; j < kids.length; j++) { if (pred(kids[j])) { childHit = true; break; } }
      if (!childHit) out.push(el);
    }
    return out;
  }

  function buildPlanLine() {
    var div = document.createElement('div');
    div.setAttribute('data-os62-planline', '1');
    // Every price is "$" in its own span + number in the following text node,
    // so no text node ever contains "$199" (overrides15 would strip it).
    var parts = [['$', '49 monthly · '], ['$', '99 every three months · '],
                 ['$', '149 every six months · '], ['$', '199 every year']];
    for (var i = 0; i < parts.length; i++) {
      var s = document.createElement('span');
      s.textContent = parts[i][0];
      div.appendChild(s);
      div.appendChild(document.createTextNode(parts[i][1]));
    }
    var guard = document.createElement('a');
    guard.setAttribute('data-os62-guard', '1');
    guard.setAttribute('aria-hidden', 'true');
    guard.setAttribute('tabindex', '-1');
    guard.setAttribute('href', '#products');
    guard.style.setProperty('display', 'none', 'important');
    guard.textContent = ' ';
    div.appendChild(guard);
    return div;
  }

  function fixCard(card) {
    // 1. Title — bigger, dominant. (overrides28 sets it to 2rem; re-applied here.)
    var title = null;
    var hs = card.querySelectorAll('h1,h2,h3');
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent).indexOf('SAT Math Academy') === 0) { title = hs[i]; break; }
    }
    if (title) {
      set(title, 'font-size', '2.5rem');
      set(title, 'line-height', '1.1');
      set(title, 'font-weight', '800');
      set(title, 'color', NAVY);
    }
    // 2. "(self-paced)" — keep its current size; pin that size so the bigger
    //    title cannot grow it if it lives inside the heading.
    var sub = null;
    var subs = leafIn(card, function (el) { return norm(el.textContent) === '(self-paced)'; });
    if (subs.length) sub = subs[0];
    var subSize = '1rem';
    var subColor = MUTED;
    if (sub) {
      try {
        var cs = window.getComputedStyle(sub);
        if (cs.fontSize) subSize = cs.fontSize;
        if (cs.color) subColor = cs.color;
      } catch (e) {}
      set(sub, 'font-size', subSize);
    }
    // 3+4. Headline host (overrides26/29): move it to directly under
    //    "(self-paced)" (or the title) and split its two spans into block lines.
    var host = card.querySelector('[data-os26-headline="1"]');
    if (!host) {
      var cands = leafIn(card, function (el) {
        var t = norm(el.textContent);
        return t === 'Starting at $49' || t === 'Starting at $49 monthly · Cancel anytime';
      });
      if (cands.length) host = cands[0];
    }
    if (host && sub && host !== sub && !host.contains(sub) && !sub.contains(host) &&
        sub.parentNode && !/^(H1|H2|H3)$/.test(sub.parentNode.tagName)) {
      var anchor = sub.nextSibling;
      if (host.parentNode !== sub.parentNode || host.previousSibling !== sub) {
        try { sub.parentNode.insertBefore(host, anchor); } catch (e) {}
      }
    } else if (host && title && host !== title && !host.contains(title)) {
      try { title.parentNode.insertBefore(host, title.nextSibling); } catch (e) {}
    }
    if (host) {
      set(host, 'display', 'block');
      set(host, 'margin-top', '8px');
      var spans = host.querySelectorAll(':scope > span');
      if (spans.length >= 2) {
        var s1 = spans[0], s2 = spans[1];
        set(s1, 'display', 'block');
        set(s1, 'font-size', subSize);
        set(s1, 'font-weight', '600');
        set(s1, 'color', subColor);
        set(s1, 'line-height', '1.4');
        set(s2, 'display', 'block');
        set(s2, 'font-size', '3.25rem');
        set(s2, 'font-weight', '800');
        set(s2, 'color', NAVY);
        set(s2, 'line-height', '1.05');
      }
    }
    // 5. "monthly" line under the $49.
    var monthly = card.querySelector('[data-os62-monthly]');
    if (!monthly) {
      monthly = document.createElement('div');
      monthly.setAttribute('data-os62-monthly', '1');
      monthly.textContent = 'monthly';
      if (host && host.parentNode) {
        try { host.parentNode.insertBefore(monthly, host.nextSibling); } catch (e) { card.appendChild(monthly); }
      } else { card.appendChild(monthly); }
    }
    if (host && monthly.parentNode !== host.parentNode) {
      try { host.parentNode.insertBefore(monthly, host.nextSibling); } catch (e) {}
    }
    // 6. Plan line: hide the original (text left exactly as overrides29
    //    expects) and use our own, placed after "monthly". Never hide an
    //    ancestor of our own new elements.
    var priceEls = leafIn(card, function (el) {
      if (el.closest && el.closest('[data-os62-planline]')) return false;
      if (el.closest && el.closest('#os27-bonus')) return false;
      if (el.querySelector && el.querySelector('[data-os62-planline],[data-os62-monthly],[data-os62-join]')) return false;
      var t = norm(el.textContent);
      return t.indexOf('$99 every three months') !== -1 && t.length < 220;
    });
    for (var p = 0; p < priceEls.length; p++) set(priceEls[p], 'display', 'none');
    var plan = card.querySelector('[data-os62-planline]');
    if (!plan) {
      plan = buildPlanLine();
      if (monthly && monthly.parentNode) {
        try { monthly.parentNode.insertBefore(plan, monthly.nextSibling); } catch (e) { card.appendChild(plan); }
      } else { card.appendChild(plan); }
    } else if (norm(plan.textContent) !== PLAN_TEXT) {
      var fresh = buildPlanLine();
      try { plan.parentNode.replaceChild(fresh, plan); plan = fresh; } catch (e) {}
    }
    if (monthly && plan.parentNode !== monthly.parentNode) {
      try { monthly.parentNode.insertBefore(plan, monthly.nextSibling); } catch (e) {}
    }
    // 7. Join button: hide "Reserve Your Spot", insert the big orange button.
    var reserve = null;
    var btns = card.querySelectorAll('button, a');
    for (var b = 0; b < btns.length; b++) {
      var bt = norm(btns[b].textContent);
      var al = btns[b].getAttribute('aria-label') || '';
      if (bt === 'Reserve Your Spot' || al.indexOf('Add SAT Math Academy') !== -1) {
        if (btns[b].tagName === 'BUTTON' || bt === 'Reserve Your Spot') { reserve = btns[b]; break; }
      }
    }
    if (reserve) set(reserve, 'display', 'none');
    var join = card.querySelector('[data-os62-join]');
    if (!join) {
      join = document.createElement('a');
      join.setAttribute('data-os62-join', '1');
      join.textContent = 'Join the Academy';
      join.href = academyUrl();
      if (reserve && reserve.parentNode) {
        try { reserve.parentNode.insertBefore(join, reserve.nextSibling); } catch (e) { card.appendChild(join); }
      } else { card.appendChild(join); }
    }
    if (join.getAttribute('href') !== academyUrl()) join.setAttribute('href', academyUrl());
    if (norm(join.textContent) !== 'Join the Academy') join.textContent = 'Join the Academy';
  }

  function apply() {
    try { injectStyle(); } catch (e) {}
    var cards = [];
    try { cards = findCards(); } catch (e) { cards = []; }
    window.__os62CardCount = cards.length;
    var joins = 0;
    for (var i = 0; i < cards.length; i++) {
      try { fixCard(cards[i]); } catch (e) {}
    }
    try { joins = document.querySelectorAll('[data-os62-join]').length; } catch (e) {}
    window.__os62JoinCount = joins;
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
