/* overrides24.js — 2026-12-16/17 — Owner-ordered copy fix (Manar).
 *
 * New dated override layer stacked on top of overrides17-23. Nothing was
 * deleted and no earlier layer was touched. Revert: delete this file and
 * its <script src="overrides24.js"> tag in public/index.html, then redeploy.
 *
 * What this layer does, display/text only, no scroll moves:
 *  1. Removes "packages" wording: the "Packages" heading becomes
 *     "What's included in the Academy", the nav link becomes
 *     "What's included", and the multi-tier sentence
 *     "Every package is built on the same 59 concepts..." is hidden.
 *     Table / section aria-labels that said "packages" are reworded.
 *  2. Removes "Top SAT scores start here" (and its side-by-side sentence).
 *  3. Restructures the Academy offer from a tier comparison into a
 *     single-offer EXPANDABLE VALUE STACK (Dec 17 update, superseding
 *     the flat list): the comparison table bodies are hidden, so every
 *     X / "Not included" row is gone — live workshops, the 700 promise,
 *     check-ins, recordings, sibling discount, and the rest — and the
 *     Free Two-Page Concept Summary column is hidden too. Under the
 *     Academy price card sits the stack: 9 items, each a bold headline
 *     with a green check on the LEFT and a tap-to-expand arrow on the
 *     right, revealing a 2-4 sentence explanation that sells the item
 *     (what it is, what is inside it, what it does for the student).
 *     Counts stay visible even when collapsed. A small asterisk
 *     footnote sits at the bottom of the stack instead of a cancel
 *     item: "* Plans renew until cancelled. Cancel anytime before
 *     the next cycle, right inside your account."
 *     POLISH FIX (Dec 17, 12:18 AM): live verification showed the
 *     comparison table reappearing after the SPA re-rendered it, so
 *     the table hiding is now done three ways at once — a <style>
 *     rule in <head> that hides the comparison table bodies with
 *     !important (it survives re-renders), hiding each X row and
 *     each "Not included" cell individually, and hiding the body
 *     element itself — and the stack is now built as a child of the
 *     Academy section itself (not just after the table) and is
 *     placed right after the comparison table (POLISH FIX 3, Dec 17, 12:38 AM) and re-placed there by every apply() if it is ever detached.
 *     Patterns borrowed from single-offer research (Memberium
 *     membership sales pages; Apexure subscription landing pages;
 *     Muzli accordion playbook): list everything members get with an
 *     explanation of how each item helps; a bold header button with
 *     an icon at the left, a chevron at the right end that rotates
 *     to show open/closed state, a divider between items, a content
 *     panel under the header, several items openable at once, and the
 *     first item open by default; price framing and no-commitment
 *     reassurance near the price.
 *  4. Hides the Free Two-Page Concept Summary as a standalone offer:
 *     its column in the comparison table, its card in the
 *     "explained" section, and its standalone block (heading, intro
 *     and "Send me the free sheet" form) in Free resources. The
 *     assessment itself, and wording inside the assessment flow /
 *     results saying the summary comes with the assessment results,
 *     are NOT touched.
 *  5. No standalone "bonus" framing of the Guide anywhere in the
 *     offers area: any "Bonus: ... $37 Guide ... included free with
 *     any Academy plan" callout is hidden. The Guide appears only
 *     as a regular feature inside the included stack (stack item 3).
 *  6. Price framing, added near the price: "$99 every 3 months -
 *     about a dollar a day." (99 / 90 is about $1.10 a day.) A value
 *     anchor sits at the top of the stack, using only verified
 *     competitor facts: families pay $397 a year for PrepScholar and
 *     up to $449 for UWorld's course, for courses covering both
 *     subjects with no one to ask in the base plans. No retail
 *     "worth" figure for our own stack was invented, and the word
 *     "package" is not used for our offer anywhere in this layer.
 *  7. The stack ships the AI instructor, the Desmos course and the
 *     weekly Sunday test, by the owner's direct orders Dec 17. HARD
 *     RULE, confirmed by the owner: no score guarantees or numeric
 *     outcome promises anywhere — no "guaranteed points", not even
 *     with "if you do the work" attached. Weekly test day is SUNDAY
 *     in the shipped copy; the owner mentioned Tuesday in one breath
 *     and the day is pending her direct confirmation — do not change
 *     it to Tuesday without a later owner update.
 *  8. The roadmap item's expander uses the owner's exact journey
 *     language (assessment analysis, what to watch first, which
 *     questions to filter on, starting at a 400 or at a 600 pushing
 *     toward 800). The practice-questions expander carries the
 *     filtering line (by concept, by difficulty, by wrong / not
 *     tried yet), and the parent-report expander carries "we monitor
 *     your student's progress" (tracked practice, scores over time,
 *     stuck points).
 *  9. Reviews slot (Dec 17): an empty, HIDDEN reviews/testimonials
 *     section is built just above the footer, styled to the brand
 *     (navy #1B2A4A, gold #F5B301), ready to receive real parent
 *     reviews. It ships EMPTY and hidden tonight — there are no
 *     reviews yet, so there are no invented quotes, no placeholder
 *     names, no star ratings, nothing that looks like a testimonial.
 *     HOW IT IS SWITCHED ON: a later one-line layer sets the
 *     section's display to block and appends real review items into
 *     the empty list inside it — see buildReviewsSlot() below:
 *     the section is [data-ov24-reviews] and its empty list is
 *     [data-ov24-review-list]. Do not fill it until real parent
 *     reviews arrive.
 *
 * Guards (same settled-state pattern as overrides20-23): wait for an
 * h1 plus a non-empty footer, then run on a 500 ms interval for 60 s
 * and on a debounced MutationObserver afterwards. Never hides Academy
 * content and never hides #mobile-cta. Brand: navy #1B2A4A, golds
 * #D97706 / #F5B301, phone-first (full-width buttons, wrapping text).
 */
(function () {
  'use strict';

  var CHECK = '\u2713';
  var CHEV = '\u25BE';

  // Value anchor at the top of the stack. Only verified competitor facts.
  var VALUE_ANCHOR = 'Courses with less in them sell for $300-$450+. Families pay $397 a year for PrepScholar and up to $449 for UWorld\'s course, for courses covering both subjects with no one to ask in the base plans. This is $49 a month - about a dollar a day on the 3-month plan.';

  // Asterisk footnote at the bottom of the Academy section. The cancel
  // item is NOT in the stack; it lives here, as quiet fine print.
  var CANCEL_NOTE = '* Plans renew until cancelled. Cancel anytime before the next cycle, right inside your account.';

  var PRICE_LINE = '$99 every 3 months - about a dollar a day.';

  // Headline -> expander text. Only verified facts from the owner.
  // (No cancel item: see CANCEL_NOTE above.)
  var STACK = [
    {
      h: '59 long-form video lessons',
      b: 'Every SAT math concept, taught one concept at a time in long-form video - 11+ hours in total, explained step by step. Your student watches the concept, sees it worked through, and only then practices it, so nothing is rushed or skipped. One concept at a time means gaps are found and closed in order, not papered over.'
    },
    {
      h: '2,065 practice questions',
      b: '35 questions for every one of the 59 concepts, organized by concept so practice targets exactly the gap. Every question gives instant feedback and a full step-by-step solution, so a wrong answer becomes a lesson instead of a dead end. And the bank can be filtered by concept, by difficulty, and by the questions your student got wrong or has not tried yet - so every practice session drills exactly what still needs work.'
    },
    {
      h: 'The full Guide, included',
      b: 'A 140-page downloadable guide, included free with the Academy. Every concept is explained plainly in a few lines, with 235 worked examples at rising difficulty levels and 295 practice problems, each with workspace under it and a full step-by-step answer key. Download it to a phone for on-the-go study, or print it - it is the whole course in your student\'s pocket.'
    },
    {
      h: 'The Desmos course, included',
      b: 'The most comprehensive Desmos video series for the SAT. Every way the built-in calculator is used on the test is taught button by button, from zero, so your student never has to guess at it. They learn how to turn word problems into graphs and equations in Desmos, read answers off intersections and sliders, and use the calculator to maximize their score.'
    },
    {
      h: '24/7 AI instructor - instant answers, unlimited questions',
      b: 'Ask any question under any video, any worked example, or any practice question, any time - instant answers, unlimited questions, 24/7. You get a hint first, then the exact step explained from our own solution, so the help always matches what was just taught. Your student is never stuck and never waits until tomorrow.'
    },
    {
      h: 'A brand-new timed SAT-style test every Sunday',
      b: 'A full math test under real timing, every Sunday. Results are immediate: a score out of 800 and the concepts to work on, so the next week\'s study has a clear target. It is the weekly rehearsal that turns practice into test-day readiness.',
      note: 'Weekly tests begin at launch.'
    },
    {
      h: 'A personal roadmap from your assessment',
      b: "The moment you take the free assessment, you get a comprehensive analysis of your student's skill set \u2014 every gap, by concept. Then we tell you exactly how to start in the Academy: what to watch first, which questions to filter on, and where to begin. Starting at a 400? Here's your first concept. At a 600 and pushing toward 800? Here's your path. No wandering, no guessing what to study next."
    },
    {
      h: 'A weekly progress report for parents',
      b: 'Every week, parents get a progress report: what was studied, the latest test score, and where the student got stuck. We monitor your student\'s progress - tracked practice, scores over time, and stuck points - so you can see the work happening without having to ask. If something stalls, you will know that week, not at the end of the term.'
    },
    {
      h: 'Works on any device',
      b: 'Phone, tablet, or computer - nothing to install. Your student can watch a lesson, work a question, or check the Guide from anywhere, on the device they already have. Study fits around their day, not the other way around.'
    }
  ];

  function norm(el) {
    return (el.textContent || '')
      .replace(/\u2019/g, "'")
      .replace(/[\u2014\u2013]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hide(el) {
    if (!el) return;
    if (el.id === 'mobile-cta' || el.closest('#mobile-cta')) return;
    el.style.display = 'none';
  }

  // A <style> in <head> (outside the SPA root, so re-renders cannot
  // remove it) that keeps the comparison table bodies hidden even
  // after the app re-renders the table with fresh elements. POLISH FIX 2 (Dec 17, 12:29 AM): the comparison table is a CSS-grid ARIA table (role="table"/"rowheader"/"cell", no <tr>/<tbody>), so the rule hides those roles too, keeping the Academy price card ([role="columnheader"]) visible.
  function injectTableStyle() {
    if (document.querySelector('[data-ov24-style]')) return;
    var head = document.querySelector('head');
    if (!head) return;
    var st = document.createElement('style');
    st.setAttribute('data-ov24-style', '1');
    st.textContent = 'table[aria-label*="Packages compared"] tbody, table[aria-label*="What\'s included in the Academy"] tbody, [role="table"][aria-label*="Packages compared"] [role="rowheader"], [role="table"][aria-label*="Packages compared"] [role="cell"], [role="table"][aria-label*="What\'s included in the Academy"] [role="rowheader"], [role="table"][aria-label*="What\'s included in the Academy"] [role="cell"] { display: none !important; }';
    head.appendChild(st);
  }

  // Hide the smallest card/block holding a Free-summary heading, without
  // climbing into a container that also holds the Academy card or the
  // Free-videos block.
  function hideCardForHeading(heading, stopPhrases) {
    var candidate = heading;
    var node = heading.parentElement;
    var guard = 0;
    while (node && guard < 5) {
      guard++;
      var t = norm(node);
      var stop = stopPhrases.some(function (p) { return t.indexOf(p) !== -1; });
      if (stop) break;
      if (t.indexOf('SAT Math Academy') !== -1) break;
      candidate = node;
      node = node.parentElement;
    }
    hide(candidate);
  }

  function stackTarget() {
    var h2s = document.querySelectorAll('h2');
    var h2 = null;
    h2s.forEach(function (h) {
      if (norm(h) === "What's included in the Academy" || norm(h) === 'Packages') h2 = h;
    });
    if (!h2) return null;
    var node = h2.parentElement;
    while (node && node !== document.body) {
      if (node.querySelector('table')) return node;
      node = node.parentElement;
    }
    return h2.parentElement;
  }

  function buildStack() {
    var target = stackTarget();
    if (!target) return;
    var existing = document.querySelector('[data-ov24-stack]');
    if (existing) {
      if (document.contains(existing)) {
        existing.style.display = 'block';
        return;
      }
      (function(){ var tbl=document.querySelector('[role="table"][aria-label*="What\'s included in the Academy"]')||document.querySelector('[role="table"]')||document.querySelector('table'); if(tbl&&tbl.parentNode){ tbl.parentNode.insertBefore(existing,tbl.nextSibling); } else { target.appendChild(existing); } })();
      existing.style.display = 'block';
      return;
    }
    var wrap = document.createElement('div');
    wrap.setAttribute('data-ov24-stack', '1');
    wrap.style.marginTop = '16px';
    wrap.style.background = '#ffffff';
    wrap.style.border = '1px solid #e5e7eb';
    wrap.style.borderRadius = '12px';
    wrap.style.overflow = 'hidden';
    wrap.style.textAlign = 'left';
    wrap.style.color = '#1B2A4A';
    // Price framing at the top of the stack if the price card itself
    // did not already get one (guarded globally, so it never doubles).
    if (!document.querySelector('[data-ov24-price]')) {
      var price = document.createElement('p');
      price.setAttribute('data-ov24-price', '1');
      price.textContent = PRICE_LINE;
      price.style.margin = '0';
      price.style.padding = '14px 16px 0';
      price.style.fontWeight = '700';
      price.style.fontSize = '14px';
      price.style.lineHeight = '1.4';
      price.style.color = '#1B2A4A';
      price.style.textAlign = 'center';
      wrap.appendChild(price);
    }
    var anchor = document.createElement('p');
    anchor.setAttribute('data-ov24-value', '1');
    anchor.textContent = VALUE_ANCHOR;
    anchor.style.margin = '0';
    anchor.style.padding = '14px 16px';
    anchor.style.background = '#FEF3C7';
    anchor.style.borderBottom = '1px solid #e5e7eb';
    anchor.style.fontSize = '14px';
    anchor.style.fontWeight = '600';
    anchor.style.lineHeight = '1.55';
    anchor.style.color = '#1B2A4A';
    wrap.appendChild(anchor);
    STACK.forEach(function (item, idx) {
      var open = idx === 0;
      var row = document.createElement('div');
      if (idx < STACK.length - 1) row.style.borderBottom = '1px solid #e5e7eb';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.style.display = 'flex';
      btn.style.alignItems = 'flex-start';
      btn.style.gap = '10px';
      btn.style.width = '100%';
      btn.style.padding = '14px 16px';
      btn.style.background = 'transparent';
      btn.style.border = 'none';
      btn.style.cursor = 'pointer';
      btn.style.textAlign = 'left';
      btn.style.fontSize = '16px';
      btn.style.fontWeight = '700';
      btn.style.lineHeight = '1.35';
      btn.style.color = '#1B2A4A';
      var check = document.createElement('span');
      check.textContent = CHECK;
      check.style.color = '#15803d';
      check.style.flexShrink = '0';
      var head = document.createElement('span');
      head.textContent = item.h;
      head.style.flex = '1';
      var chev = document.createElement('span');
      chev.textContent = CHEV;
      chev.style.color = '#D97706';
      chev.style.flexShrink = '0';
      chev.style.transition = 'transform 0.2s ease';
      if (open) chev.style.transform = 'rotate(180deg)';
      btn.appendChild(check);
      btn.appendChild(head);
      btn.appendChild(chev);
      var panel = document.createElement('div');
      panel.style.display = open ? 'block' : 'none';
      panel.style.padding = '0 16px 16px 42px';
      panel.style.fontSize = '15px';
      panel.style.lineHeight = '1.55';
      panel.style.color = '#334155';
      var p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = item.b;
      panel.appendChild(p);
      if (item.note) {
        var n = document.createElement('p');
        n.style.margin = '8px 0 0';
        n.style.fontSize = '13px';
        n.style.color = '#64748b';
        n.textContent = item.note;
        panel.appendChild(n);
      }
      btn.addEventListener('click', function () {
        var isOpen = panel.style.display !== 'none';
        panel.style.display = isOpen ? 'none' : 'block';
        btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        chev.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
      });
      row.appendChild(btn);
      row.appendChild(panel);
      wrap.appendChild(row);
    });
    // Asterisk footnote at the bottom of the Academy section.
    var foot = document.createElement('p');
    foot.setAttribute('data-ov24-cancel-note', '1');
    foot.textContent = CANCEL_NOTE;
    foot.style.margin = '0';
    foot.style.padding = '12px 16px';
    foot.style.fontSize = '12px';
    foot.style.lineHeight = '1.5';
    foot.style.color = '#64748b';
    wrap.appendChild(foot);
    (function(){ var tbl=document.querySelector('[role="table"][aria-label*="What\'s included in the Academy"]')||document.querySelector('[role="table"]')||document.querySelector('table'); if(tbl&&tbl.parentNode){ tbl.parentNode.insertBefore(wrap,tbl.nextSibling); } else { target.appendChild(wrap); } })();
  }

  // Reviews slot: built EMPTY and HIDDEN. There are no reviews yet.
  // To switch it on, a later layer sets the section's display to
  // block and appends real review items into [data-ov24-review-list].
  // Until then, nothing here is visible and nothing is invented.
  function buildReviewsSlot() {
    if (document.querySelector('[data-ov24-reviews]')) return;
    var footer = document.querySelector('footer');
    if (!footer || !footer.parentNode) return;
    var section = document.createElement('section');
    section.setAttribute('data-ov24-reviews', '1');
    section.setAttribute('aria-label', 'What parents say');
    section.style.display = 'none';
    section.style.background = '#1B2A4A';
    section.style.color = '#ffffff';
    section.style.borderRadius = '12px';
    section.style.margin = '32px 16px';
    section.style.padding = '32px 20px';
    section.style.textAlign = 'center';
    var h = document.createElement('h2');
    h.textContent = 'What parents say';
    h.style.margin = '0';
    h.style.fontSize = '28px';
    h.style.lineHeight = '1.2';
    h.style.fontWeight = '700';
    h.style.color = '#F5B301';
    section.appendChild(h);
    var list = document.createElement('div');
    list.setAttribute('data-ov24-review-list', '1');
    section.appendChild(list);
    footer.parentNode.insertBefore(section, footer);
  }

  function apply() {
    var i, el, t;

    // ---- 1. "Packages" wording: reword the heading and nav, hide the sentence.
    document.querySelectorAll('h2').forEach(function (h) {
      if (norm(h) === 'Packages') h.textContent = "What's included in the Academy";
    });
    document.querySelectorAll('a').forEach(function (a) {
      if (norm(a) === 'Packages') a.textContent = "What's included";
    });
    document.querySelectorAll('p, div').forEach(function (p) {
      t = norm(p);
      if (t.length < 500 && t.indexOf('Every package is built on the same 59 concepts') === 0) hide(p);
      if (t.length < 500 && t.indexOf('Whether your teen needs self-paced depth') === 0) hide(p);
      if (t.length < 500 && t.indexOf('Everything free here is actually free') === 0) hide(p);
      if (t === 'Free - Start Here') hide(p);
    });

    // ---- 2. "Top SAT scores start here" and its side-by-side sentence.
    document.querySelectorAll('th, p, strong, span, h3').forEach(function (x) {
      t = norm(x);
      if (t.indexOf('Top SAT scores start here') === 0) hide(x);
      if (t.indexOf('Get the SAT math prep you need to boost') === 0) hide(x);
    });

    // ---- Aria-labels that still speak of packages.
    document.querySelectorAll('[aria-label]').forEach(function (x) {
      var label = x.getAttribute('aria-label') || '';
      if (label.indexOf('Packages compared') !== -1) {
        x.setAttribute('aria-label', "What's included in the Academy");
      } else if (label.indexOf('Each package, explained') !== -1) {
        x.setAttribute('aria-label', "What's included in the Academy, explained");
      } else if (label.indexOf('package in your cart') !== -1) {
        x.setAttribute('aria-label', label.replace(/package/i, 'item'));
      } else if (/package/i.test(label)) {
        x.setAttribute('aria-label', label.replace(/packages/gi, 'membership').replace(/package/gi, 'membership'));
      }
    });

    // ---- 3. Comparison tables -> single-offer price card + value stack.
    // Loop EVERY matching table, and hide its body three ways: the
    // <style> rule (survives re-renders), the body element, and each
    // X row / "Not included" cell individually.
    try { injectTableStyle(); } catch (e) { /* keep page running */ }
    var tables = document.querySelectorAll('table');
    for (i = 0; i < tables.length; i++) {
      (function (table) {
        if (norm(table).indexOf('SAT Math Academy (self-paced)') === -1) return;
        table.setAttribute('aria-label', "What's included in the Academy");
        table.style.width = '100%';
        var academyTh = null;
        table.querySelectorAll('thead th, thead td, th, td').forEach(function (th) {
          t = norm(th);
          if (t.indexOf('Top SAT scores start here') === 0) { hide(th); return; }
          if (t.indexOf('Free Two-Page Concept Summary') !== -1 && t.indexOf('SAT Math Academy') === -1) { hide(th); return; }
          if (t.indexOf('SAT Math Academy (self-paced)') !== -1 && t.indexOf('Starting at') !== -1) academyTh = th;
        });
        var tbody = table.querySelector('tbody');
        if (tbody) hide(tbody);
        table.querySelectorAll('tr').forEach(function (tr) {
          var cells = tr.querySelectorAll('td');
          var academyNotIncluded = false;
          cells.forEach(function (c) {
            var ct = norm(c);
            if (ct.indexOf('Not included in') === 0) hide(c);
            if (ct.indexOf('Not included in SAT Math Academy') === 0) academyNotIncluded = true;
          });
          if (academyNotIncluded) hide(tr);
        });
        // Price framing, right by the price, in the Academy card.
        if (academyTh) {
          academyTh.setAttribute('colspan', '3');
          academyTh.style.width = '100%';
          if (!academyTh.querySelector('[data-ov24-price]') && !document.querySelector('[data-ov24-price]')) {
            var price = document.createElement('p');
            price.setAttribute('data-ov24-price', '1');
            price.textContent = PRICE_LINE;
            price.style.fontWeight = '700';
            price.style.fontSize = '14px';
            price.style.lineHeight = '1.4';
            price.style.color = '#1B2A4A';
            price.style.margin = '8px 0 0';
            price.style.textAlign = 'center';
            academyTh.appendChild(price);
          }
        }
      })(tables[i]);
    }
    try { buildStack(); } catch (e) { /* keep page running */ }

    // ---- 4. Free Two-Page Concept Summary as a standalone offer: gone.
    // (The assessment, and wording inside its flow/results saying the
    // summary comes with the assessment results, are left alone.)
    document.querySelectorAll('h3').forEach(function (h) {
      t = norm(h);
      if (t === 'Free Two-Page Concept Summary' && !h.closest('table')) {
        hideCardForHeading(h, ['One powerful way', 'Free videos, every day']);
      }
      if (t.toLowerCase() === 'the free two-page concept summary') {
        hideCardForHeading(h, ['Free videos, every day', 'Free resources']);
      }
    });
    document.querySelectorAll('a').forEach(function (a) {
      if (norm(a) === 'Get it free') hide(a);
    });
    document.querySelectorAll('button').forEach(function (b) {
      if (norm(b) === 'Send me the free sheet') {
        var form = b.closest('form');
        if (form) hide(form); else hide(b);
      }
    });

    // ---- 5. No standalone "bonus" framing of the Guide in the offers
    // area. The Guide appears only as a regular stack item (item 3).
    document.querySelectorAll('p, li, div, span').forEach(function (x) {
      t = norm(x);
      if (t.indexOf('Bonus:') === 0 && t.indexOf('Guide') !== -1 && t.indexOf('$37') !== -1) {
        var node = x, candidate = x;
        while (node && norm(node).length < 400) {
          candidate = node;
          if (norm(node).indexOf('is included free with any Academy plan') !== -1) break;
          node = node.parentElement;
        }
        hide(candidate);
      }
    });

    // ---- 6. Reviews slot, empty and hidden, just above the footer.
    try { buildReviewsSlot(); } catch (e) { /* keep page running */ }
  }

  // ---- Settled-state guard, same pattern as overrides20-23.
  var runOnce = false;
  var stableTimer = null;
  var lastRun = 0;
  var applyTimer = null;
  var interval = null;

  function applySafe() { try { apply(); } catch (e) { /* keep page running */ } }

  function scheduleApply() {
    if (applyTimer) clearTimeout(applyTimer);
    applyTimer = setTimeout(applySafe, 300);
  }

  function tryRun() {
    if (runOnce) return;
    if (!document.querySelector('h1')) return;
    var footer = document.querySelector('footer');
    if (!footer || !footer.textContent.trim()) return;
    runOnce = true;
    applySafe();
    interval = setInterval(applySafe, 500);
    setTimeout(function () { clearInterval(interval); }, 60000);
  }

  function scheduleTry() {
    var now = Date.now();
    if (now - lastRun < 250) return;
    lastRun = now;
    if (stableTimer) clearTimeout(stableTimer);
    stableTimer = setTimeout(tryRun, 900);
  }

  var mo = new MutationObserver(function () {
    if (runOnce) scheduleApply(); else scheduleTry();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
  tryRun();
})();
