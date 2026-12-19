// overrides64.js — Dec 18, 2026, price-card repair (follow-up to overrides62).
// New layer only; no earlier layer is edited or deleted.
//
// What overrides62 left wrong on the live desktop render (verified Dec 18,
// ~9:00 PM EST): the earlier layers (overrides26/28/29) keep several headline
// copies in the card and rewrite them, so restyling their host did not stick —
// "Starting at" and "$49" rendered as one inline line ABOVE "(self-paced)",
// a stray bold "Starting at $49 monthly · Cancel anytime*" line was visible,
// and the "Join the Academy" button sat above "monthly"/the plan line instead
// of last in the card. Restyling the earlier layers' host cannot win that
// fight, so this layer takes a deterministic route instead:
//  - It hides EVERY "Starting at…" element in the card (all the earlier
//    layers' headline copies and the stray "Cancel anytime" remnant) and
//    builds the two lines itself, in the dictated place: "Starting at" (small,
//    same size as "(self-paced)") directly under "(self-paced)", then "$49"
//    big (3.25rem, 800) on the next line, before overrides62's "monthly".
//  - It moves the "Join the Academy" button to directly after the last
//    "Bonus:" line in the card, so it is last in the card, full-width.
// overrides62 is left in place and still owns the title size (2.5rem), the
// "monthly" line, the 4-plan line ("$49 monthly · $99 every three months ·
// $149 every six months · $199 every year") and the Join button itself; this
// layer only fixes the headline lines and the button's position. The new
// lines' text ("Starting at", "$49") matches nothing overrides28/29 look
// for (they look for "Starting at $49" as one string and for the "Cancel
// anytime" wording), so they leave them alone, and this layer re-applies on
// a 1-second interval (never expires) and a MutationObserver.
// Revert: delete this file and remove its <script> tag from public/index.html
// (the hidden headline copies stay hidden in the DOM only while this layer
// runs; removing it restores the overrides62 card).
(function () {
  'use strict';
  if (window.top !== window.self) return;
  if (window.__os64) return;
  window.__os64 = true;
  window.__os64CardCount = 0;
  window.__os64HiddenCount = 0;
  window.__os64JoinCount = 0;
  var NAVY = '#1B2A4A';
  var MUTED = '#475569';

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function set(el, prop, val) { try { el.style.setProperty(prop, val, 'important'); } catch (e) {} }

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

  function placeAfter(node, anchor) {
    if (!node || !anchor || !anchor.parentNode) return;
    if (node.parentNode === anchor.parentNode && node.previousSibling === anchor) return;
    try { anchor.parentNode.insertBefore(node, anchor.nextSibling); } catch (e) {}
  }

  function fixCard(card) {
    var title = null;
    var hs = card.querySelectorAll('h1,h2,h3');
    for (var i = 0; i < hs.length; i++) {
      if (norm(hs[i].textContent).indexOf('SAT Math Academy') === 0) { title = hs[i]; break; }
    }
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
    }
    // 1. Hide every "Starting at…" element in the card (the earlier layers'
    //    headline copies and the stray "Cancel anytime" remnant). Never hide
    //    this layer's own lines, and never hide an ancestor of them.
    var starting = leafIn(card, function (el) {
      if (el.hasAttribute('data-os64-starting') || el.hasAttribute('data-os64-price')) return false;
      if (el.closest && el.closest('[data-os64-starting],[data-os64-price]')) return false;
      return norm(el.textContent).indexOf('Starting at') === 0;
    });
    for (var h = 0; h < starting.length; h++) set(starting[h], 'display', 'none');
    window.__os64HiddenCount = starting.length;
    // 2. Build the two lines here, directly under "(self-paced)" (or the title).
    var anchor = null;
    if (sub && sub.parentNode && !/^(H1|H2|H3)$/.test(sub.parentNode.tagName)) anchor = sub;
    else if (title) anchor = title;
    var startEl = card.querySelector('[data-os64-starting]');
    if (!startEl) {
      startEl = document.createElement('div');
      startEl.setAttribute('data-os64-starting', '1');
      startEl.textContent = 'Starting at';
      if (anchor) placeAfter(startEl, anchor); else card.appendChild(startEl);
    }
    var priceEl = card.querySelector('[data-os64-price]');
    if (!priceEl) {
      priceEl = document.createElement('div');
      priceEl.setAttribute('data-os64-price', '1');
      priceEl.textContent = '$49';
      placeAfter(priceEl, startEl);
    }
    if (anchor) placeAfter(startEl, anchor);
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
    // 3. Keep overrides62's "monthly" directly after the $49 line.
    var monthly = card.querySelector('[data-os62-monthly]');
    if (monthly) placeAfter(monthly, priceEl);
    // 4. Move the Join button to directly after the last "Bonus:" line, so it
    //    is last in the card, full-width.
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

  function apply() {
    var cards = [];
    try { cards = findCards(); } catch (e) { cards = []; }
    window.__os64CardCount = cards.length;
    for (var i = 0; i < cards.length; i++) {
      try { fixCard(cards[i]); } catch (e) {}
    }
    try { window.__os64JoinCount = document.querySelectorAll('[data-os62-join]').length; } catch (e) {}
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
