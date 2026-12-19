// overrides70.js — Dec 18, 2026, definitive price-card headline fix
// (owner-dictated 7-point card layout). Supersedes overrides64.js (and the
// headline handling of overrides62.js). New layer only; no earlier layer is
// edited or deleted. overrides64.js is left untouched in the repo and is
// unwired in public/index.html when this layer is wired.
//
// What the live desktop render still showed after overrides62 + overrides64
// (verified Dec 18, ~10:05 PM EST): "Starting at" and "$49" rendered as ONE
// inline line ABOVE "(self-paced)" — not the dictated stack — and the card's
// accessible name flipped between observations (zero, one, then three
// "Starting at" fragments), because overrides26/28/29 keep several headline
// copies in the card and rewrite them, and overrides64's own lines were
// caught in the same fight. Restyling the host cannot win that fight, so
// this layer takes a deterministic route instead:
//   - It hides the whole overrides26/29 headline host ([data-os26-headline])
//     in each card, which kills every old headline copy at once.
//   - It hides overrides64's own lines ([data-os64-starting],
//     [data-os64-price]) and any other leaf whose text starts with
//     "Starting at" or is exactly "$49" (the plan line starts with
//     "$49 monthly", so it is never touched).
//   - It builds ONE canonical headline block [data-os70-head] directly
//     after the card title, containing, in the dictated order:
//       "(self-paced)" (the existing leaf, moved in, size read live),
//       "Starting at" (small, same size as "(self-paced)"),
//       "$49" (3.25rem, 800, navy),
//     and it keeps overrides62's "monthly" directly after the "$49" line.
//   - It keeps the "Join the Academy" button directly after the last
//     "Bonus:" line in the card, so it stays last in the card, full-width
//     (the job overrides64 did; this layer takes it over so unwiring
//     overrides64 does not move the button).
// The new lines' text matches nothing overrides28/29 look for, and every
// move/insert in this layer is guarded — it only moves a node when it is not
// already in place — so after the first pass this layer makes no further
// structural changes and the other layers' observers go quiet. It
// re-applies on a 1-second interval (never expires) and a MutationObserver.
// Revert: delete this file and restore overrides64.js in public/index.html
// (the overrides62 card returns).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os70) return;
  window.__os70 = true;
  window.__os70CardCount = 0;
  window.__os70HiddenCount = 0;
  var NAVY = '#1B2A4A';
  var MUTED = '#475569';
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function set(el, prop, val) { try { el.style.setProperty(prop, val, 'important'); } catch (e) {} }
  function placeAfter(node, ref) {
    try {
      if (!node || !ref || !ref.parentNode) return;
      if (node.parentNode === ref.parentNode && node.previousElementSibling === ref) return;
      ref.parentNode.insertBefore(node, ref.nextSibling);
    } catch (e) {}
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
      var kids = el.querySelectorAll('*');
      var childHit = false;
      for (var j = 0; j < kids.length; j++) { if (pred(kids[j])) { childHit = true; break; } }
      if (!childHit) out.push(el);
    }
    return out;
  }
  function fixCard(card) {
    var title = null;
    var hs = card.querySelectorAll('h1,h2,h3');
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent).indexOf('SAT Math Academy') === 0) { title = hs[i]; break; }
    }
    if (!title) return;
    var subs = leafIn(card, function (el) { return norm(el.textContent) === '(self-paced)'; });
    var sub = subs.length ? subs[0] : null;
    var subSize = '1rem';
    var subColor = MUTED;
    if (sub) {
      try {
        var cs = window.getComputedStyle(sub);
        if (cs.fontSize) subSize = cs.fontSize;
        if (cs.color) subColor = cs.color;
      } catch (e) {}
    }
    var hidden = 0;
    var host = card.querySelector('[data-os26-headline]');
    if (host) { set(host, 'display', 'none'); hidden++; }
    var old64 = card.querySelectorAll('[data-os64-starting],[data-os64-price]');
    for (var a = 0; a < old64.length; a++) { set(old64[a], 'display', 'none'); hidden++; }
    var starting = leafIn(card, function (el) {
      if (el.closest && el.closest('[data-os70-head]')) return false;
      return norm(el.textContent).indexOf('Starting at') === 0;
    });
    for (var b = 0; b < starting.length; b++) { set(starting[b], 'display', 'none'); hidden++; }
    var dollars = leafIn(card, function (el) {
      if (el.closest && el.closest('[data-os70-head]')) return false;
      return norm(el.textContent) === '$49';
    });
    for (var c = 0; c < dollars.length; c++) { set(dollars[c], 'display', 'none'); hidden++; }
    window.__os70HiddenCount = hidden;
    var head = card.querySelector('[data-os70-head]');
    if (!head) {
      head = document.createElement('div');
      head.setAttribute('data-os70-head', '1');
      placeAfter(head, title);
    } else {
      placeAfter(head, title);
    }
    if (sub && (sub.parentNode !== head || sub !== head.firstChild)) {
      try { head.insertBefore(sub, head.firstChild); } catch (e) {}
    }
    if (sub) set(sub, 'display', 'block');
    var startEl = head.querySelector('[data-os70-starting]');
    if (!startEl) {
      startEl = document.createElement('div');
      startEl.setAttribute('data-os70-starting', '1');
      startEl.textContent = 'Starting at';
      head.appendChild(startEl);
    }
    var priceEl = head.querySelector('[data-os70-price]');
    if (!priceEl) {
      priceEl = document.createElement('div');
      priceEl.setAttribute('data-os70-price', '1');
      priceEl.textContent = '$49';
      head.appendChild(priceEl);
    }
    if (sub) placeAfter(startEl, sub);
    placeAfter(priceEl, startEl);
    set(startEl, 'display', 'block');
    set(startEl, 'font-size', subSize);
    set(startEl, 'font-weight', '600');
    set(startEl, 'color', subColor);
    set(startEl, 'line-height', '1.4');
    set(startEl, 'margin-top', '8px');
    set(startEl, 'visibility', 'visible');
    set(priceEl, 'display', 'block');
    set(priceEl, 'font-size', '3.25rem');
    set(priceEl, 'font-weight', '800');
    set(priceEl, 'color', NAVY);
    set(priceEl, 'line-height', '1.05');
    set(priceEl, 'visibility', 'visible');
    var monthly = card.querySelector('[data-os62-monthly]');
    if (!monthly) {
      var ms = leafIn(card, function (el) { return norm(el.textContent) === 'monthly'; });
      if (ms.length) monthly = ms[0];
    }
    if (monthly) placeAfter(monthly, priceEl);
    var join = card.querySelector('[data-os62-join]');
    if (join) {
      var bonus = leafIn(card, function (el) {
        return norm(el.textContent).indexOf('Bonus:') === 0;
      });
      if (bonus.length) placeAfter(join, bonus[bonus.length - 1]);
      else {
        var plan = card.querySelector('[data-os62-planline]');
        if (plan) placeAfter(join, plan);
        else if (card.lastChild !== join) { try { card.appendChild(join); } catch (e) {} }
      }
      set(join, 'display', 'block');
      set(join, 'width', '100%');
    }
  }
  function fixAll() {
    var cards = findCards();
    window.__os70CardCount = cards.length;
    for (var i = 0; i < cards.length; i++) { try { fixCard(cards[i]); } catch (e) {} }
  }
  fixAll();
  setInterval(fixAll, 1000);
  var deb = 0;
  function onMut() {
    var now = Date.now();
    if (now - deb < 250) return;
    deb = now;
    fixAll();
  }
  try {
    var mo = new MutationObserver(onMut);
    mo.observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  } catch (e) {}
})();
