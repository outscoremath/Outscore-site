// overrides71.js — Dec 18, 2026, price-card headline fix, second attempt.
// Supersedes overrides70.js. New layer only; no earlier layer is edited or
// deleted. overrides70.js is left untouched in the repo and is unwired in
// public/index.html when this layer is wired.
//
// Why overrides70 did not hold (verified live Dec 18, ~10:15 PM EST):
// hiding the whole overrides26/29 headline host ([data-os26-headline])
// hid the plan line too — the plan line lives INSIDE that host — and
// overrides70's own block never rendered, because it anchored to the
// first h1/h2/h3 in the card, which is a hidden title copy inside the
// host, so the block landed inside the hidden host. The live card then
// showed only the title, the two Bonus lines and the Join button.
// This layer fixes both causes:
//   - It anchors to the VISIBLE title (a heading with a real on-screen
//     box), and places its block as a direct child of the card, right
//     after the title's top-level block — never inside the host.
//   - It moves the needed elements OUT of the host before hiding it:
//     "(self-paced)" into the block, overrides62's "monthly" after the
//     "$49" line, and the plan line ([data-os62-planline]) to directly
//     after the block. Only then is the host hidden, and only when the
//     visible title is not inside it.
// The block contains, in the dictated order: "(self-paced)" (the existing
// leaf, moved in, size read live), "Starting at" (small, same size as
// "(self-paced)"), "$49" (3.25rem, 800, navy), then "monthly" directly
// after the "$49" line, then the plan line with "$199 every year".
// It keeps the "Join the Academy" button directly after the last "Bonus:"
// line, so it stays last in the card, full-width (the job overrides64
// did; this layer takes it over so unwiring overrides64/70 does not
// move the button). Every move/insert is guarded — a node is only moved
// when it is not already in place — so after the first pass this layer
// makes no further structural changes. It re-applies on a 1-second
// interval (never expires) and a MutationObserver.
// Revert: delete this file and restore overrides70.js (or overrides64.js)
// in public/index.html.
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os71) return;
  window.__os71 = true;
  window.__os71CardCount = 0;
  var NAVY = '#1B2A4A';
  var MUTED = '#475569';
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function set(el, prop, val) { try { el.style.setProperty(prop, val, 'important'); } catch (e) {} }
  function isVisible(el) {
    if (!el) return false;
    try {
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return false;
      var cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      return true;
    } catch (e) { return true; }
  }
  function placeAfter(node, ref) {
    try {
      if (!node || !ref || !ref.parentNode) return;
      if (node.parentNode === ref.parentNode && node.previousElementSibling === ref) return;
      ref.parentNode.insertBefore(node, ref.nextSibling);
    } catch (e) {}
  }
  function topChildOf(card, el) {
    var n = el;
    while (n && n.parentNode && n.parentNode !== card) n = n.parentNode;
    return (n && n.parentNode === card) ? n : null;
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
      if (norm(hs[i].textContent).indexOf('SAT Math Academy') === 0 && isVisible(hs[i])) { title = hs[i]; break; }
    }
    if (!title) return;
    var titleTop = topChildOf(card, title) || title;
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
    var monthly = card.querySelector('[data-os62-monthly]');
    if (!monthly) {
      var ms = leafIn(card, function (el) { return norm(el.textContent) === 'monthly'; });
      if (ms.length) monthly = ms[0];
    }
    var plan = card.querySelector('[data-os62-planline]');
    if (!plan) {
      var ps = leafIn(card, function (el) { return norm(el.textContent).indexOf('$199 every year') !== -1; });
      if (ps.length) plan = ps[0];
    }
    var host = card.querySelector('[data-os26-headline]');
    var head = card.querySelector('[data-os71-head]');
    if (!head) {
      head = document.createElement('div');
      head.setAttribute('data-os71-head', '1');
      placeAfter(head, titleTop);
    } else {
      placeAfter(head, titleTop);
    }
    if (sub && (sub.parentNode !== head || sub !== head.firstChild)) {
      try { head.insertBefore(sub, head.firstChild); } catch (e) {}
    }
    if (!sub) {
      sub = document.createElement('div');
      sub.textContent = '(self-paced)';
      head.insertBefore(sub, head.firstChild);
    }
    if (sub) set(sub, 'display', 'block');
    var startEl = head.querySelector('[data-os71-starting]');
    if (!startEl) {
      startEl = document.createElement('div');
      startEl.setAttribute('data-os71-starting', '1');
      startEl.textContent = 'Starting at';
      head.appendChild(startEl);
    }
    var priceEl = head.querySelector('[data-os71-price]');
    if (!priceEl) {
      priceEl = document.createElement('div');
      priceEl.setAttribute('data-os71-price', '1');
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
    if (monthly) placeAfter(monthly, priceEl);
    if (plan) placeAfter(plan, head);
    if (host && !host.contains(title)) set(host, 'display', 'none');
    var old = card.querySelectorAll('[data-os64-starting],[data-os64-price],[data-os70-head],[data-os70-starting],[data-os70-price]');
    for (var a = 0; a < old.length; a++) set(old[a], 'display', 'none');
    var starting = leafIn(card, function (el) {
      if (el.closest && el.closest('[data-os71-head]')) return false;
      return norm(el.textContent).indexOf('Starting at') === 0;
    });
    for (var b = 0; b < starting.length; b++) set(starting[b], 'display', 'none');
    var dollars = leafIn(card, function (el) {
      if (el.closest && el.closest('[data-os71-head]')) return false;
      return norm(el.textContent) === '$49';
    });
    for (var c = 0; c < dollars.length; c++) set(dollars[c], 'display', 'none');
    var join = card.querySelector('[data-os62-join]');
    if (join) {
      var bonus = leafIn(card, function (el) {
        return norm(el.textContent).indexOf('Bonus:') === 0;
      });
      if (bonus.length) placeAfter(join, bonus[bonus.length - 1]);
      else {
        if (plan) placeAfter(join, plan);
        else if (card.lastChild !== join) { try { card.appendChild(join); } catch (e) {} }
      }
      set(join, 'display', 'block');
      set(join, 'width', '100%');
    }
  }
  function fixAll() {
    var cards = findCards();
    window.__os71CardCount = cards.length;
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
