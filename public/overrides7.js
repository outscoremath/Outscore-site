// overrides7.js — Unify the Affirm financing lines (Dec 14, 2026).
//
// Both paid tiers keep their financing line, in the same small text
// directly under the price, in the same sentence shape:
// "or as low as ... with Affirm".
//
// - One Year Gold Mastery ($1,999): UNCHANGED. Its live line already
//   uses that shape: "or as low as $334/mo for 6 months at 0% APR
//   with Affirm". Nothing about it is touched here.
// - 12 Weeks ($649): reworded from "or 4 interest-free payments of
//   $162.25 with Affirm" to "or as low as $162.25 for 4 interest-free
//   payments with Affirm". Same shape as the Gold line, same real
//   terms ($162.25 x 4 interest-free payments). The 4 payments are
//   NOT called monthly — Affirm pay-in-4 is not monthly.
//
// Only the wording of that one line changes, in place, in the same
// element: price, size and position are untouched. The built bundle
// is not edited. The replacement re-applies on every DOM change, so
// any view rendered later (mobile layout, plan lists) is covered too.
(function () {
  'use strict';
  var OLD = /(?:or )?4 interest-free payments of \$162\.25 with Affirm/g;
  var NEW = 'or as low as $162.25 for 4 interest-free payments with Affirm';
  var ATTRS = ['aria-label', 'title', 'alt'];

  function renameAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var name = ATTRS[i];
      var value = el.getAttribute && el.getAttribute(name);
      if (value && value.indexOf('162.25') !== -1) {
        el.setAttribute(name, value.replace(OLD, NEW));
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
          return node.nodeValue.indexOf('162.25') !== -1
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
      }
    );
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) nodes.push(node);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].nodeValue = nodes[i].nodeValue.replace(OLD, NEW);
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
