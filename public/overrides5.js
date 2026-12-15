// overrides5.js — Rename the "One Year Gold" pricing tier to
// "One Year Gold Mastery" everywhere it appears on the site.
// Owner decision, Dec 14, 2026. Price stays $1,999; nothing else
// about the tier changes, and no other tier name is touched.
//
// The built bundle is not edited. This override rewrites the tier
// name in rendered text (comparison table, tier cards, mobile
// layout, waitlist/plan lists, FAQ, cart and checkout views) and in
// aria-label / title / alt / placeholder attributes, and re-applies
// on every DOM change, so views rendered later (cart, FAQ answers,
// dialogs) are renamed too. The negative lookahead prevents
// "One Year Gold Mastery" from ever becoming "... Mastery Mastery".
(function () {
  'use strict';
  var OLD = /One Year Gold(?! Mastery)/g;
  var NEW = 'One Year Gold Mastery';
  var ATTRS = ['aria-label', 'title', 'alt', 'placeholder'];

  function renameString(value) {
    return typeof value === 'string' ? value.replace(OLD, NEW) : value;
  }

  function renameAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var name = ATTRS[i];
      var value = el.getAttribute && el.getAttribute(name);
      if (value && OLD.test(value)) {
        OLD.lastIndex = 0;
        el.setAttribute(name, value.replace(OLD, NEW));
      }
      OLD.lastIndex = 0;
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
          return node.nodeValue.indexOf('One Year Gold') !== -1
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

  function run() {
    renameTree(document.body);
    if (document.title) document.title = renameString(document.title);
  }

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
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === 'characterData') {
            if (m.target && m.target.nodeValue && m.target.nodeValue.indexOf('One Year Gold') !== -1) { schedule(); return; }
          } else if (m.addedNodes && m.addedNodes.length) {
            schedule(); return;
          } else if (m.type === 'attributes' && m.target) {
            var v = m.target.getAttribute && m.target.getAttribute(m.attributeName);
            if (v && v.indexOf('One Year Gold') !== -1) { schedule(); return; }
          }
        }
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRS
      });
    }
    // Safety net for late renders: a few delayed passes, then stop.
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
