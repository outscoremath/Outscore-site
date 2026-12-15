// overrides6.js — Hero copy (Dec 14, 2026 owner ruling) and the
// "Add to cart" -> "Reserve Your Spot" button relabel.
//
// CHANGE 2 — Hero intro copy. Under the hero headline, the paragraph
// that began "We are a team of math lovers..." becomes:
// "Founded by an automotive mechanical engineer, OutScore Math Academy
// helps your teen reach their personal highest SAT math score."
// The assessment starting-point paragraph that followed it becomes:
// "Start with the free assessment. We engineered 22 questions to test
// your teen's SAT math knowledge across every concept — that's their
// starting point. Once they take it, we study their results and send
// a free analysis: what they've mastered, where the gaps are, and our
// recommended next steps to reach their target SAT math score."
// Headlines "SAT Math Prep" and "Your highest SAT math score. That's
// the goal." are NOT changed. Each old paragraph was a single
// paragraph element under the hero headline; it is replaced whole, in
// its own element, so layout and styling are untouched. The FAQ answer
// about the free assessment is different copy and is not touched.
//
// CHANGE 3 — Every button/link whose visible label is exactly
// "Add to cart" (any capitalization) becomes "Reserve Your Spot".
// ONLY the visible label text changes: no handler, href, aria-label,
// class or other attribute is touched, so clicking still adds the
// item to the cart exactly as before. Other labels (e.g. the
// "Get the Guide — $37" link on /guide) are not "Add to cart" and
// are left alone.
//
// The built bundle is not edited. Both changes re-apply on every DOM
// change, so views rendered later are covered too.
(function () {
  'use strict';

  var INTRO_MARKER = /^We are a team of math lovers/;
  var INTRO_NEW = 'Founded by an automotive mechanical engineer, OutScore Math Academy helps your teen reach their personal highest SAT math score.';
  var ASSESS_MARKER = /^The free SAT assessment is your teen[\u2019']s starting point/;
  var ASSESS_NEW = "Start with the free assessment. We engineered 22 questions to test your teen's SAT math knowledge across every concept \u2014 that's their starting point. Once they take it, we study their results and send a free analysis: what they've mastered, where the gaps are, and our recommended next steps to reach their target SAT math score.";
  var ADD_TO_CART = /^add to cart$/i;

  function replaceParagraph(marker, newText, mark) {
    var els = document.querySelectorAll('p, div, section, article, li, span');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.dataset && el.dataset[mark]) continue;
      var text = (el.textContent || '').trim();
      if (!marker.test(text)) continue;
      var desc = el.querySelectorAll('p, div, section, article, li, span');
      var hasInnerMatch = false;
      for (var j = 0; j < desc.length; j++) {
        if (marker.test((desc[j].textContent || '').trim())) { hasInnerMatch = true; break; }
      }
      if (hasInnerMatch) continue;
      el.textContent = newText;
      if (el.dataset) el.dataset[mark] = '1';
      return true;
    }
    return false;
  }

  function relabelButtons() {
    var els = document.querySelectorAll('button, a, [role="button"], input[type="submit"], input[type="button"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.dataset && el.dataset.ov6Btn) continue;
      if (el.tagName === 'INPUT') {
        if (ADD_TO_CART.test((el.value || '').trim())) {
          el.value = 'Reserve Your Spot';
          el.dataset.ov6Btn = '1';
        }
        continue;
      }
      if (!ADD_TO_CART.test((el.textContent || '').trim())) continue;
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        if (/^\s*add to cart\s*$/i.test(node.nodeValue)) {
          node.nodeValue = 'Reserve Your Spot';
        }
      }
      if (el.dataset) el.dataset.ov6Btn = '1';
    }
  }

  function run() {
    if (!document.body) return;
    replaceParagraph(INTRO_MARKER, INTRO_NEW, 'ov6Intro');
    replaceParagraph(ASSESS_MARKER, ASSESS_NEW, 'ov6Assess');
    relabelButtons();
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
