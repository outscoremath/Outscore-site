// overrides7.js — Unify the Affirm financing lines (Dec 14, 2026;
// wording amended by the owner ~11:19 PM EST, superseding the
// earlier draft). Both paid tiers use the IDENTICAL sentence, only
// the numbers differ, in the same small text directly under each
// price:
// - One Year Gold Mastery ($1,999): "or as low as $334/mo for 6 months
//   with Affirm"
// - 12 Weeks ($649): "or as low as $162.25/mo for 4 months with Affirm"
// The words "interest-free" are NOT used anywhere in the financing
// lines — actual Affirm terms depend on the buyer, so the page must
// not promise interest-free. The live Gold line read "or as low as
// $334/mo for 6 months at 0% APR with Affirm", so "at 0% APR" is
// dropped to reach the identical sentence. The live 12 Weeks line
// read "or 4 interest-free payments of $162.25 with Affirm" and is
// rewritten to the matching format. Prices, size and position are
// untouched; only the wording of those two lines changes, in place,
// in the same elements. The built bundle is not edited. The
// replacement re-applies on every DOM change, so any view rendered
// later (mobile layout, plan lists) is covered too.
(function () {
  'use strict';
  var GOLD_OLD = /or as low as \$334\/mo for 6 months at 0% APR with Affirm/g;
  var GOLD_NEW = 'or as low as $334/mo for 6 months with Affirm';
  var WEEKS_OLD = /(?:or )?4 interest-free payments of \$162\.25 with Affirm/g;
  var WEEKS_NEW = 'or as low as $162.25/mo for 4 months with Affirm';
  var ATTRS = ['aria-label', 'title', 'alt'];

  function applyReplacements(value) {
    return value.replace(GOLD_OLD, GOLD_NEW).replace(WEEKS_OLD, WEEKS_NEW);
  }

  function renameAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var name = ATTRS[i];
      var value = el.getAttribute && el.getAttribute(name);
      if (value && (value.indexOf('162.25') !== -1 || value.indexOf('334/mo') !== -1)) {
        el.setAttribute(name, applyReplacements(value));
      }
    }
  }

  function renameTree(root) {
    if (!root || !document.body) return;
    var walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          var parent = node.parentNode;
          if (!parent) return NodeFilter.FILTER_REJECT;
          var tag = parent.nodeName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') {
            return NodeFilter.FILTER_REJECT;
          }
          return (node.nodeValue.indexOf('162.25') !== -1 || node.nodeValue.indexOf('334/mo') !== -1)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
      }
    );
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) nodes.push(node);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].nodeValue = applyReplacements(nodes[i].nodeValue);
    }
    var els = root.nodeType === 1 ? [root] : [];
    if (root.querySelectorAll) {
      var all = root.querySelectorAll('*');
      for (var j = 0; j < all.length; j++) els.push(all[j]);
    }
    for (var k = 0; k < els.length; k++) renameAttributes(els[k]);
  }

  function run() { renameTree(document.body); }

  function schedule() {
    if (schedule._t) return;
    schedule._t = setTimeout(function () {
      schedule._t = null;
      run();
    }, 50);
  }

  function boot() {
    run();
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
      run();
      if (++n >= 10) clearInterval(timer);
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
