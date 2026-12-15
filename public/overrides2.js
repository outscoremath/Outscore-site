/* OutScore Math — override layer, part 2 (Dec 14, 2026).
 *
 * Follow-up fixes found on live verification after the first override
 * layer shipped: a few strings the first layer missed (split text nodes
 * and curly apostrophes), the Guide column still showing in the desktop
 * comparison table, two One Year Gold rows missing from that table, the
 * 6-month / 1-year plans still showing in the Academy Upgrade view, and
 * the "anything for sale" FAQ answer, which the new $37 Guide made
 * inaccurate. Idempotent; re-applies itself whenever the app re-renders.
 */
(function () {
  'use strict';

  var NEW_TAGLINE = 'One 12-week rolling loop of instructor-led live workshops — join any Saturday';
  var NEW_GOLD_BODY = 'Weekly instructor-led live workshops in one continuous 12-week rolling loop — join any Saturday. You get 12 months of Saturday sessions starting from when you join: every session in your 12 months is included, including repeats, so a student can re-attend any part of the loop. Each session is 90 minutes and the loop covers all 59 concepts in 18 live hours; holiday weeks are skipped. SAT Math Academy and the expanded $37 Guide come with it. If the first score isn’t the one, the next cycle is already included. This is the option that works best for a student who is way behind and has time — highly recommended.';
  var NEW_PER_WORKSHOP = 'One Year Gold is $1,999 — about $46 per live workshop across about 43 teaching weeks a year.';
  var NEW_FAQ_SALE = 'The Complete SAT Math PDF Guide ($37) is available now on the Guide page. The free assessment, the comprehensive analysis, and the two-page concept summary are free. The workshops and SAT Math Academy membership aren’t open for enrollment yet — each has a free waitlist, and the waitlists hear first, by email, when enrollment opens.';

  var RULES = [
    // "Five powerful ways" heading: the heading text is split across two
    // nodes, so match the first part on its own.
    ['Five powerful ways', 'Four powerful ways'],
    // Academy Upgrade group label (also fixed via aria-label below).
    ['SAT Math Academy plans — pick by test date', 'SAT Math Academy plans'],
    // 12 Weeks tagline (live text uses a curly apostrophe; cover both).
    ['One 12-week rolling loop of live workshops, aimed at your teen’s SAT date', NEW_TAGLINE],
    ['One 12-week rolling loop of live workshops, aimed at your teen\'s SAT date', NEW_TAGLINE],
    // One Year Gold "explained" body (curly apostrophe in "isn’t").
    ['Weekly live workshops designed for anyone preparing for the SAT. You get 12 months of weekly workshops starting from when you join: we run a workshop for every SAT test, and you are entitled to join every single one — if there are 10 SAT tests in your 12 months, you may join all 10, including repeats, even when two run on the same weekend. SAT Math Academy and The Complete SAT Math PDF Guide come with it. If the first score isn’t the one, the next cycle is already included. This is the option that works best for a student who is way behind and has time — highly recommended.', NEW_GOLD_BODY],
    // "About $46 per live workshop" row description.
    ['$1,999 spread across at least 48 live workshops in your year comes to about $31 a session.', NEW_PER_WORKSHOP],
    // Academy Upgrade per-plan price lines.
    ['$49/mo· one payment', '$49/mo · renews monthly'],
    ['$33/mo· one payment', '$33/mo — about $33/month']
  ];

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function applyTextRules(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var t = node.nodeValue;
      if (!t) return;
      // Fallbacks that survive the copy being split across nodes.
      if (t.indexOf('aimed at your teen') !== -1 && t.indexOf('rolling loop') !== -1) {
        node.nodeValue = NEW_TAGLINE;
        return;
      }
      if (t.indexOf('Weekly live workshops designed for anyone preparing for the SAT.') === 0 &&
          t.indexOf('we run a workshop for every SAT test') !== -1) {
        node.nodeValue = NEW_GOLD_BODY;
        return;
      }
      if (t.indexOf('at least 48 live workshops') !== -1) {
        node.nodeValue = NEW_PER_WORKSHOP;
        return;
      }
      if (norm(t).indexOf('No — right now everything here is free') === 0) {
        node.nodeValue = NEW_FAQ_SALE;
        return;
      }
      // Split price line: "$49/mo" and "· one payment" in separate nodes.
      if (t.trim() === '· one payment' || t.trim() === '·one payment') {
        var prevText = '';
        var prev = node.previousSibling;
        if (prev) prevText = prev.nodeType === 3 ? prev.nodeValue : (prev.textContent || '');
        var par = node.parentNode;
        if (!prevText && par && par.previousSibling) prevText = par.previousSibling.textContent || '';
        if (prevText.indexOf('$49/mo') !== -1) { node.nodeValue = ' · renews monthly'; return; }
        if (prevText.indexOf('$33/mo') !== -1) { node.nodeValue = ' — about $33/month'; return; }
      }
      var orig = t;
      for (var i = 0; i < RULES.length; i++) {
        if (t.indexOf(RULES[i][0]) !== -1) t = t.split(RULES[i][0]).join(RULES[i][1]);
      }
      if (t !== orig) node.nodeValue = t;
    });
  }

  function getRows(table) {
    var rows = table.querySelectorAll('tr');
    if (rows.length) return Array.prototype.slice.call(rows);
    return Array.prototype.slice.call(table.querySelectorAll('[role="row"]'));
  }

  function getCells(row) {
    if (row.cells && row.cells.length) return Array.prototype.slice.call(row.cells);
    return Array.prototype.filter.call(row.children, function (el) {
      var r = el.getAttribute('role');
      return r === 'cell' || r === 'columnheader' || r === 'rowheader' ||
        el.tagName === 'TD' || el.tagName === 'TH';
    });
  }

  /* Hide the Guide column of the desktop Packages comparison table.
   * The Guide must not compete with the Academy or workshops in the tiers.
   * The feature ROW "The Complete SAT Math PDF Guide" stays: only the
   * Guide's own column (header + per-row cells) is hidden. */
  function hideGuideTableColumn() {
    var tables = document.querySelectorAll('table, [role="table"]');
    tables.forEach(function (table) {
      var rows = getRows(table);
      var guideIdx = -1;
      rows.forEach(function (row) {
        getCells(row).forEach(function (cell, i) {
          if (/^(Included|Not included) in The Complete SAT Math PDF Guide$/.test(norm(cell.textContent))) guideIdx = i;
        });
      });
      if (guideIdx === -1) return;
      if (guideIdx === 0) return;
      rows.forEach(function (row) {
        var cell = getCells(row)[guideIdx];
        if (!cell || cell.style.display === 'none') return;
        var isHeader = cell.tagName === 'TH' || cell.getAttribute('role') === 'columnheader';
        if (isHeader && norm(cell.textContent).indexOf('The Complete SAT Math PDF Guide') === -1) return;
        cell.style.display = 'none';
        cell.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* Add the two One Year Gold checkmark rows the desktop table lacks:
   * "Full Academy access" and the quarterly check-ins, both included
   * only in One Year Gold. Cloned from the "A full year" row, which has
   * the same included/not-included pattern. */
  function cloneGoldRow(srcRow, label, desc) {
    var row = srcRow.cloneNode(true);
    row.setAttribute('data-os2-row', 'true');
    row.removeAttribute('id');
    var btn = row.querySelector('button');
    var descEl = document.createElement('div');
    descEl.textContent = desc;
    descEl.style.display = 'none';
    descEl.setAttribute('data-os2-desc', 'true');
    if (btn) {
      btn.removeAttribute('id');
      btn.removeAttribute('aria-controls');
      btn.setAttribute('aria-expanded', 'false');
      // Replace just the label text node, keeping any chevron/icon.
      var replaced = false;
      var walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
      var textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach(function (tn) {
        if (!replaced && tn.nodeValue.indexOf('A full year of the rolling live workshops') !== -1) {
          tn.nodeValue = tn.nodeValue.split('A full year of the rolling live workshops').join(label);
          replaced = true;
        }
      });
      if (!replaced) btn.textContent = label;
      btn.addEventListener('click', function () {
        var open = descEl.style.display !== 'none';
        descEl.style.display = open ? 'none' : 'block';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
    }
    // Drop any expanded description the source row may be showing.
    var firstCell = getCells(row)[0];
    if (firstCell && btn && firstCell.contains(btn)) {
      var chain = [];
      var n = btn;
      while (n && n !== firstCell) { chain.push(n); n = n.parentNode; }
      Array.prototype.slice.call(firstCell.children).forEach(function (child) {
        if (chain.indexOf(child) === -1 && child !== descEl) firstCell.removeChild(child);
      });
      firstCell.appendChild(descEl);
    }
    return row;
  }

  function insertGoldTableRows() {
    var tables = document.querySelectorAll('table, [role="table"]');
    tables.forEach(function (table) {
      if (table.querySelector('[data-os2-row]')) return;
      var srcRow = null;
      getRows(table).forEach(function (row) {
        var btn = row.querySelector('button');
        if (btn && norm(btn.textContent).indexOf('A full year of the rolling live workshops') !== -1) srcRow = row;
      });
      if (!srcRow || !srcRow.parentNode) return;
      var row1 = cloneGoldRow(srcRow, 'Full Academy access',
        'Every lecture, every practice question, every step-by-step solution — the whole self-paced Academy, included with One Year Gold.');
      var row2 = cloneGoldRow(srcRow, 'Four quarterly 30-minute check-ins with parent, student, and instructor',
        'Four 30-minute check-ins a year — parent, student, and instructor together — to review progress and set the next steps.');
      srcRow.parentNode.insertBefore(row1, srcRow.nextSibling);
      srcRow.parentNode.insertBefore(row2, row1.nextSibling);
      hideGuideTableColumn();
    });
  }

  /* Academy Upgrade view: only the two subscriptions may show. Hide the
   * 6-month and 1-year plan cards wherever they render. */
  function hideUpgradePlans() {
    var arts = document.querySelectorAll('article');
    arts.forEach(function (art) {
      if (art.style.display === 'none') return;
      var t = norm(art.textContent);
      if (t.indexOf('Upgrade now —') === -1) return;
      if (/6 MONTHS|1 YEAR/.test(t) || /\$199|\$299/.test(t)) {
        art.style.display = 'none';
        art.setAttribute('aria-hidden', 'true');
      }
    });
  }

  /* "SAT Math Academy plans — pick by test date" group label. */
  function fixPlansGroupLabel() {
    document.querySelectorAll('[aria-label]').forEach(function (el) {
      var v = el.getAttribute('aria-label');
      if (v && v.indexOf('SAT Math Academy plans — pick by test date') !== -1) {
        el.setAttribute('aria-label', v.split('SAT Math Academy plans — pick by test date').join('SAT Math Academy plans'));
      }
    });
  }

  function patch() {
    try {
      applyTextRules(document.body);
      fixPlansGroupLabel();
      hideUpgradePlans();
      hideGuideTableColumn();
      insertGoldTableRows();
    } catch (err) { /* never break the page */ }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; patch(); }, 50);
  }

  patch();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', patch);
  }
  var obs = new MutationObserver(schedule);
  obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
