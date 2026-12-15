// overrides11.js — Summarize each paid tier's card list (Dec 14, 2026).
//
// The tier cards are the tier columns of the Packages comparison
// table: each column header is the card (name, price, financing,
// buttons), and the column of checkmarks below it is the card's list.
// The comparison table itself is NOT touched — its rows stay complete
// and unchanged. The summary lines below are added to each card
// header, under the existing buttons, and the "See everything
// included" expander under them opens the tier's FULL original
// checkmark list, read live from the table in table order, so all
// detail stays on the page one tap away.
//
// Inventory (live table, after the earlier removals; Free tier
// excluded — paid tiers only):
// - One Year Gold Mastery, 21 included: Live workshops — all 59
//   concepts, taught live; A full year of the rolling live workshops;
//   Full Academy access; Four quarterly 30-minute check-ins with
//   parent, student, and instructor; Over 11 hours of long-form video
//   lectures and lessons; Practice bank — questions for all 59
//   concepts; Every question with a full step-by-step solution; Every
//   question mapped to its concept; Filter by concept and difficulty
//   — drill exactly your gaps; The Complete SAT Math PDF Guide;
//   Unlimited email help; Weekly assessment after each live session;
//   Free two-page concept summary; 700 promise; Live workshops run
//   year-round, skipping holiday weeks; Every workshop we run in your
//   12 months — repeats included; Progress report when you retake the
//   assessment; Weekly progress report — practice done, questions right
//   and wrong, and the concepts that still need work; Every workshop
//   recording — including recordings from before you joined; Second
//   sibling saves 50%; Every student gets their own login.
// - 12 Weeks, 15 included: Live workshops — all 59 concepts, taught
//   live; Over 11 hours of long-form video lectures and lessons;
//   Practice bank — questions for all 59 concepts; Every question with
//   a full step-by-step solution; Every question mapped to its concept;
//   Filter by concept and difficulty — drill exactly your gaps; The
//   Complete SAT Math PDF Guide; Unlimited email help; Weekly
//   assessment after each live session; Free two-page concept summary;
//   Progress report when you retake the assessment; Weekly progress
//   report — practice done, questions right and wrong, and the
//   concepts that still need work; Every workshop recording — including
//   recordings from before you joined; Second sibling saves 50%; Every
//   student gets their own login.
// - SAT Math Academy (self-paced), 11 included: Over 11 hours of
//   long-form video lectures and lessons; Practice bank — questions
//   for all 59 concepts; Every question with a full step-by-step
//   solution; Every question mapped to its concept; Filter by concept
//   and difficulty — drill exactly your gaps; The Complete SAT Math PDF
//   Guide; Unlimited email help; Free two-page concept summary;
//   Progress report when you retake the assessment; Weekly progress
//   report — practice done, questions right and wrong, and the
//   concepts that still need work; One login for the whole family.
//
// The 700 promise keeps its name and its four conditions, attached
// to it exactly as they are now: in the full list it is its own
// expandable line, opening to "The 700 promise holds when the
// student:" plus the four conditions verbatim. Lines removed by
// earlier changes in this pass are not brought back (the full list is
// read from the live table and the removed lines are filtered out).
// The built bundle is not edited.
(function () {
  'use strict';

  var REMOVED = /Leave a review|Referral program|About \$46 per|10% back/i;
  var PROMISE_LABEL = '700 promise';
  var PROMISE_INTRO = 'The 700 promise holds when the student:';
  var PROMISE_CONDITIONS = [
    'Attend at least 90% of the workshops',
    'Complete every assessment after each workshop',
    'Do the assigned practice work in the Academy',
    'Attend the quarterly check-ins'
  ];

  var TIERS = [
    {
      key: 'gold',
      heading: 'One Year Gold Mastery',
      summaries: [
        'A full year of live workshops \u2014 all 59 concepts, taught live, year-round, repeats included',
        '700 promise, with four clear conditions',
        'Full Academy access \u2014 11+ hours of video, the practice bank, and the PDF Guide',
        'Every question explained and mapped \u2014 step-by-step solutions, mapped to its concept, filterable by concept and difficulty',
        'Quarterly check-ins, weekly assessments, and progress reports \u2014 plus unlimited email help',
        'Recordings, logins, and family extras \u2014 every workshop recording, your own login, second sibling saves 50%, free two-page concept summary'
      ]
    },
    {
      key: 'weeks',
      heading: '12 Weeks of Live Workshops',
      summaries: [
        'Live workshops \u2014 all 59 concepts, taught live, for 12 weeks',
        '11+ hours of video, the practice bank, and the PDF Guide',
        'Every question explained and mapped \u2014 step-by-step solutions, mapped to its concept, filterable by concept and difficulty',
        'Weekly assessments and progress reports, plus unlimited email help',
        'Every workshop recording \u2014 including recordings from before you joined',
        'Your own login, second sibling saves 50%, free two-page concept summary'
      ]
    },
    {
      key: 'academy',
      heading: 'SAT Math Academy (self-paced)',
      summaries: [
        "11+ hours of long-form video lectures and lessons, at your teen\u2019s own pace",
        'Practice bank \u2014 every question for all 59 concepts, with full step-by-step solutions',
        'Every question mapped to its concept, filterable by concept and difficulty',
        'The Complete SAT Math PDF Guide and the free two-page concept summary',
        'Progress reports, unlimited email help, and one login for the whole family'
      ]
    }
  ];

  function checkSpan() {
    var s = document.createElement('span');
    s.textContent = '\u2713 ';
    s.style.cssText = 'color:#15803d;margin-right:0.25rem;';
    return s;
  }

  function findTable() {
    return document.querySelector('[role="table"]') || document.querySelector('table');
  }

  function readFullList(table, colIndex) {
    var rows = table.querySelectorAll('[role="row"], tr');
    var list = [];
    for (var r = 1; r < rows.length; r++) {
      var row = rows[r];
      var cells = row.children;
      if (!cells || cells.length <= colIndex) continue;
      var headerCell = cells[0];
      var btn = headerCell.querySelector ? headerCell.querySelector('button') : null;
      var label = btn ? (btn.textContent || '').trim() : (headerCell.textContent || '').trim();
      if (!label || REMOVED.test(label)) continue;
      var cell = cells[colIndex];
      var ct = cell ? (cell.textContent || '') : '';
      if (ct.indexOf('Not included') !== -1) continue;
      if (ct.indexOf('Included in') === -1) continue;
      list.push(label);
    }
    return list;
  }

  function buildBlock(tier, fullList) {
    var wrap = document.createElement('div');
    wrap.setAttribute('data-ov11-tier', tier.key);
    wrap.style.cssText = 'margin:0.75rem 0 0;text-align:left;font-size:0.875rem;line-height:1.5;';
    var ul = document.createElement('ul');
    ul.style.cssText = 'list-style:none;margin:0;padding:0;';
    for (var i = 0; i < tier.summaries.length; i++) {
      var li = document.createElement('li');
      li.style.cssText = 'margin:0.25rem 0;';
      li.appendChild(checkSpan());
      li.appendChild(document.createTextNode(tier.summaries[i]));
      ul.appendChild(li);
    }
    wrap.appendChild(ul);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'See everything included';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'ov11-full-' + tier.key);
    btn.style.cssText = 'background:none;border:0;padding:0;margin:0.5rem 0 0;font:inherit;font-size:0.875rem;color:inherit;text-decoration:underline;cursor:pointer;text-align:left;display:block;';
    var panel = document.createElement('div');
    panel.id = 'ov11-full-' + tier.key;
    panel.hidden = true;
    var fullUl = document.createElement('ul');
    fullUl.style.cssText = 'list-style:none;margin:0.5rem 0 0;padding:0;';
    for (var j = 0; j < fullList.length; j++) {
      var item = fullList[j];
      var fli = document.createElement('li');
      fli.style.cssText = 'margin:0.25rem 0;';
      if (item === PROMISE_LABEL) {
        var pbtn = document.createElement('button');
        pbtn.type = 'button';
        pbtn.setAttribute('aria-expanded', 'false');
        pbtn.setAttribute('aria-controls', 'ov11-700-' + tier.key);
        pbtn.style.cssText = 'background:none;border:0;padding:0;margin:0;font:inherit;font-size:0.875rem;color:inherit;text-decoration:underline;cursor:pointer;text-align:left;';
        pbtn.appendChild(checkSpan());
        pbtn.appendChild(document.createTextNode(PROMISE_LABEL));
        fli.appendChild(pbtn);
        var sub = document.createElement('div');
        sub.id = 'ov11-700-' + tier.key;
        sub.hidden = true;
        var intro = document.createElement('p');
        intro.style.cssText = 'margin:0.25rem 0 0 1.25rem;';
        intro.textContent = PROMISE_INTRO;
        sub.appendChild(intro);
        var subUl = document.createElement('ul');
        subUl.style.cssText = 'list-style:disc;margin:0.25rem 0 0 1.25rem;padding:0 0 0 1rem;';
        for (var k = 0; k < PROMISE_CONDITIONS.length; k++) {
          var cli = document.createElement('li');
          cli.textContent = PROMISE_CONDITIONS[k];
          subUl.appendChild(cli);
        }
        sub.appendChild(subUl);
        (function (button, panelEl) {
          button.addEventListener('click', function () {
            var open = panelEl.hidden;
            panelEl.hidden = !open;
            button.setAttribute('aria-expanded', String(open));
          });
        })(pbtn, sub);
        fli.appendChild(sub);
      } else {
        fli.appendChild(checkSpan());
        fli.appendChild(document.createTextNode(item));
      }
      fullUl.appendChild(fli);
    }
    panel.appendChild(fullUl);
    (function (button, panelEl) {
      button.addEventListener('click', function () {
        var open = panelEl.hidden;
        panelEl.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
      });
    })(btn, panel);
    wrap.appendChild(btn);
    wrap.appendChild(panel);
    return wrap;
  }

  function insertSummaries() {
    if (!document.body) return;
    var table = findTable();
    if (!table) return;
    var rows = table.querySelectorAll('[role="row"], tr');
    if (!rows.length) return;
    var headers = rows[0].querySelectorAll('[role="columnheader"], th');
    if (!headers.length) headers = rows[0].children;
    for (var t = 0; t < TIERS.length; t++) {
      var tier = TIERS[t];
      if (document.querySelector('[data-ov11-tier="' + tier.key + '"]')) continue;
      var colIndex = -1;
      var headerEl = null;
      for (var h = 0; h < headers.length; h++) {
        if ((headers[h].textContent || '').indexOf(tier.heading) !== -1) {
          colIndex = h;
          headerEl = headers[h];
          break;
        }
      }
      if (colIndex < 0 || !headerEl) continue;
      var fullList = readFullList(table, colIndex);
      if (!fullList.length) continue;
      headerEl.appendChild(buildBlock(tier, fullList));
    }
  }

  function schedule() {
    if (schedule._t) return;
    schedule._t = setTimeout(function () {
      schedule._t = null;
      insertSummaries();
    }, 50);
  }

  function boot() {
    insertSummaries();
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
      insertSummaries();
      if (++n >= 10) clearInterval(timer);
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
