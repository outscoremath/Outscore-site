// overrides25.js — Dec 17, 2026: owner-ordered changes.
// CHANGE 1 — Academy plans: 6 months ($149) and 1 year ($199). The bundle's plan
//   list only offers $49/month and $99 every 3 months. Any "6 months" / "1 year"
//   plan box whose body repeats the $99-quarterly text gets that body replaced
//   with the ruled text below, and a compact line under the Academy price card
//   lists the two added plans, so all four prices sit together in the pricing area.
// CHANGE 2 — Remove every X row: hide every bundle-list row whose marker is an X
//   / "Not included" (the whole row, at every width). In the desktop comparison
//   table, hide the X marker inside each "Not included" cell instead (the row and
//   its green checks stay: one row carries several packages' markers). Surviving
//   bundle-list rows get their green check on the LEFT of the text and the chevron
//   at the right end — the pattern of the overrides24 value stack (green check
//   left, gold chevron right). The reorder is visual only (flex order, no DOM
//   moves), so expand/collapse is untouched.
// Why this layer exists: overrides24 hid X rows only in real <table> elements, so
//   it missed the bundle's phone <article> cards (chevron left, feature text,
//   marker at right) and the div-based comparison table. This layer targets the
//   actual rendering: the <article> cards, and table cells by role as well as tag.
// NOTE (Dec 17, 2026, after the first deploy): two earlier layers still fight
//   the "$199" price, because $199 was the OLD 6-month prepay price. overrides.js
//   patchWaitlist() removes any child of the "SAT Math Academy plans" list whose
//   textContent contains "$199"/"$299", and overrides15 cleanPageText() strips
//   "$199"/"$299" from every text node in the document, every second. So this
//   layer never writes "$199" as one text node, and never puts a "$199" item
//   inside the plans list: the 1-year price is split across two text nodes
//   ("$" and "199") in the compact line and in the standalone 1-year box that
//   sits just after the plans list, and a rewritten box inside the plans list
//   gets its "$" as a CSS ::before so its textContent holds no "$199".
//   ($149 needs no protection: no earlier layer targets it.)
// Revert: delete this file and its <script> tag in public/index.html. Never edit
// or delete earlier override layers. Idempotent; re-applies on a MutationObserver,
// on click and on resize, because the bundle is React.
(function () {
  "use strict";
  if (window.__os25Done) return;
  window.__os25Done = true;

  var FEATURE_LABELS = [
    "Live workshops — all 59 concepts, taught live",
    "A full year of the rolling live workshops",
    "Full Academy access",
    "Four quarterly 30-minute check-ins with parent, student, and instructor",
    "Over 11 hours of long-form video lectures and lessons",
    "Practice bank — questions for all 59 concepts",
    "Every question with a full step-by-step solution",
    "Every question mapped to its concept",
    "Filter by concept and difficulty — drill exactly your gaps",
    "The Complete SAT Math PDF Guide",
    "Weekly assessment after each live session",
    "Free two-page concept summary",
    "700 promise",
    "Live workshops run year-round, skipping holiday weeks",
    "Live workshops run year-round",
    "Every workshop in your 12 months — every one different, with brand-new questions",
    "Progress report when you retake the assessment",
    "Weekly progress report — practice done, questions right and wrong, and the concepts that still need work",
    "Every workshop recording — including recordings from before you joined",
    "Second sibling saves 50%",
    "Every student gets their own login",
    "One login for the whole family"
  ];

  var PLANS = {
    "6 months": {
      price: "$149",
      prefix: "$149 for 6 months (about $25/month). ",
      body: "$149 for 6 months (about $25/month). Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle."
    },
    "1 year": {
      price: "$199",
      prefix: "$199 for 1 year (about $17/month). ",
      body: "$199 for 1 year (about $17/month). Cancel anytime before the next cycle inside your own login; access continues to the end of the paid cycle."
    }
  };

  var PLANS_LINE_TEXT = "Also available: $149 for 6 months (about $25/month) · $199 for 1 year (about $17/month)";

  function planKeys() { return ["6 months", "1 year"]; }

  function norm(s) { return (s || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }

  function labelOfButton(btn) {
    var t = norm(btn.textContent);
    var best = null;
    for (var i = 0; i < FEATURE_LABELS.length; i++) {
      var l = FEATURE_LABELS[i];
      if (t.indexOf(l) === 0 && (!best || l.length > best.length)) best = l;
    }
    return best;
  }

  function svgPaths(el) {
    var out = [];
    var paths = el.querySelectorAll ? el.querySelectorAll("svg path") : [];
    for (var i = 0; i < paths.length; i++) { var d = paths[i].getAttribute("d"); if (d) out.push(d); }
    return out;
  }
  function hasPath(el, frags) {
    var ps = svgPaths(el);
    for (var i = 0; i < ps.length; i++) {
      for (var j = 0; j < frags.length; j++) { if (ps[i].indexOf(frags[j]) !== -1) return true; }
    }
    return false;
  }
  // Lucide icons used by the bundle: Check "M20 6 9 17l-5-5", X "M18 6 6 18" /
  // "m6 6 12 12", ChevronDown "m6 9 6 6 6-6".
  function hasCheck(el) { return hasPath(el, ["M20 6 9 17l-5-5", "M20 6L9 17l-5-5"]); }
  function hasXPath(el) { return hasPath(el, ["M18 6 6 18", "m6 6 12 12"]); }
  function hasChevron(el) { return hasPath(el, ["m6 9 6 6 6-6", "m18 15-6-6-6 6", "m9 18 6-6 6 6", "m15 18-6-6 6-6"]); }

  function isXButton(btn) {
    var t = norm(btn.textContent);
    if (t.indexOf("Not included") !== -1) return true;
    if (t.indexOf("×") !== -1 || t.indexOf("✕") !== -1 || t.indexOf("✗") !== -1) return true;
    if (hasXPath(btn)) return true;
    return false;
  }
  function isIncludedButton(btn) {
    var t = norm(btn.textContent);
    return t.indexOf("Not included") === -1 && t.indexOf("×") === -1 && t.indexOf("✕") === -1 && t.indexOf("✗") === -1 && !hasXPath(btn);
  }

  function hideEl(el) {
    if (!el) return;
    el.style.display = "none";
    el.setAttribute("data-os25-hidden", "1");
  }

  function ensureStyle() {
    if (document.getElementById("os25-style")) return;
    var st = document.createElement("style");
    st.id = "os25-style";
    st.textContent = '[data-os25-hidden]{display:none !important;}.os25-cur::before{content:"$";}';
    (document.head || document.documentElement).appendChild(st);
  }

  // Split a "$199" occurrence in a text node into "$" and "199" spans, so no
  // single text node holds "$199" (overrides15 strips that string from every
  // text node in the document, every second). The rendered text is unchanged.
  function split199InTextNode(node) {
    var v = node.nodeValue || "";
    var idx = v.indexOf("$199");
    if (idx === -1) return;
    var parent = node.parentNode;
    if (!parent) return;
    var before = v.slice(0, idx);
    var after = v.slice(idx + 4);
    var frag = document.createDocumentFragment();
    if (before) frag.appendChild(document.createTextNode(before));
    var d = document.createElement("span");
    d.textContent = "$";
    d.setAttribute("data-os25-dollar", "1");
    frag.appendChild(d);
    var n = document.createElement("span");
    n.textContent = "199";
    frag.appendChild(n);
    var rest = null;
    if (after) { rest = document.createTextNode(after); frag.appendChild(rest); }
    parent.replaceChild(frag, node);
    if (rest && after.indexOf("$199") !== -1) split199InTextNode(rest);
  }
  function split199(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var node;
    var nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    for (var i = 0; i < nodes.length; i++) split199InTextNode(nodes[i]);
  }
  // Protect a "$199" price inside the plans list as well: render its "$"
  // through CSS, so the element's textContent holds no "$199" at all
  // (overrides.js patchWaitlist removes plans-list children whose textContent
  // contains "$199"). Only the spans split199 just made are converted.
  function protect199(el, inPlansList) {
    split199(el);
    if (!inPlansList) return;
    var dollars = el.querySelectorAll("span[data-os25-dollar='1']");
    for (var i = 0; i < dollars.length; i++) {
      dollars[i].textContent = "";
      dollars[i].setAttribute("class", "os25-cur");
    }
  }

  function countFeatureButtons(el) {
    if (!el.querySelectorAll) return 0;
    var bs = el.querySelectorAll("button");
    var n = 0;
    for (var i = 0; i < bs.length; i++) { if (labelOfButton(bs[i])) n++; }
    return n;
  }

  // The row's own wrapper: climb from the button until the parent holds more
  // than one feature button (or is the list / article). Never climbs past the
  // list, so a nested row hides only itself, never its whole card.
  function rowGroup(btn, list) {
    var el = btn;
    while (el.parentElement && el.parentElement !== list) {
      var p = el.parentElement;
      if (countFeatureButtons(p) > 1) return el;
      el = p;
    }
    return el;
  }

  function hideRow(btn, list) {
    var g = rowGroup(btn, list);
    if (g && countFeatureButtons(g) === 1) hideEl(g);
    else hideEl(btn);
    var cid = btn.getAttribute("aria-controls");
    if (cid) { var p = document.getElementById(cid); if (p && g && !g.contains(p)) hideEl(p); }
  }

  // Green check left, text next, gold chevron at the right end — visual only
  // (flex order), so the button's click handler and expand/collapse are untouched.
  function reorderButton(btn) {
    var kids = [];
    for (var i = 0; i < btn.children.length; i++) kids.push(btn.children[i]);
    if (kids.length < 2) return;
    var markerIdx = -1, chevronIdx = -1, labelIdx = -1;
    for (var k = 0; k < kids.length; k++) {
      var kid = kids[k];
      var kt = norm(kid.textContent);
      var isMarker = hasCheck(kid) || hasXPath(kid) || (kid.querySelector("svg") && kt.indexOf("Included") !== -1) || kt === "✓" || kt === "✔" || kt === "✗" || kt === "×";
      var isChevron = hasChevron(kid);
      if (isMarker && markerIdx === -1) markerIdx = k;
      if (isChevron && chevronIdx === -1) chevronIdx = k;
      if (!isMarker && !isChevron && kt.length > 0 && labelIdx === -1) labelIdx = k;
    }
    if (markerIdx === -1 || chevronIdx === -1) {
      // Positional fallback: the original layout is chevron first, marker last.
      if (kids.length >= 3 && kids[0].querySelector("svg") && kids[kids.length - 1].querySelector("svg")) {
        chevronIdx = 0;
        markerIdx = kids.length - 1;
        if (labelIdx === -1) labelIdx = 1;
      } else {
        return;
      }
    }
    if (labelIdx === -1) {
      for (var m = 0; m < kids.length; m++) {
        if (m !== markerIdx && m !== chevronIdx && norm(kids[m].textContent).length > 0) { labelIdx = m; break; }
      }
    }
    // Is the label a bare text node of the button (not wrapped in an element)?
    var bareText = false;
    if (btn.childNodes) {
      for (var n = 0; n < btn.childNodes.length; n++) {
        var cn = btn.childNodes[n];
        if (cn.nodeType === 3 && norm(cn.nodeValue).length > 0) { bareText = true; break; }
      }
    }
    var marker = kids[markerIdx], chevron = kids[chevronIdx];
    btn.style.display = "flex";
    btn.style.alignItems = "center";
    btn.style.gap = "0.5rem";
    marker.style.order = bareText ? "-1" : "1";
    marker.style.flex = "0 0 auto";
    if (labelIdx !== -1 && labelIdx !== markerIdx) {
      var lab = kids[labelIdx];
      lab.style.order = "2";
      lab.style.flex = "1 1 auto";
      lab.style.minWidth = "0";
      lab.style.textAlign = "left";
    } else if (labelIdx === markerIdx) {
      // Marker and label live in one span: the check already sits before the
      // text inside it, so it only needs to grow and lead the row.
      marker.style.flex = "1 1 auto";
      marker.style.textAlign = "left";
    }
    chevron.style.order = bareText ? "2" : "3";
    chevron.style.flex = "0 0 auto";
    chevron.style.color = "#D97706";
    chevron.style.marginLeft = "auto";
    btn.setAttribute("data-os25-ordered", "1");
  }

  function processArticle(article) {
    // The Upgrade view is another view's business (overrides3); leave it alone.
    var ups = article.querySelectorAll("button, a");
    for (var u = 0; u < ups.length; u++) { if (norm(ups[u].textContent) === "Upgrade now") return; }
    var btns = [];
    var all = article.querySelectorAll("button");
    for (var i = 0; i < all.length; i++) { if (labelOfButton(all[i])) btns.push(all[i]); }
    if (!btns.length) return;
    // Lowest common ancestor of the feature buttons (their list).
    var list = article;
    var chain = [];
    var el = btns[0];
    while (el) { chain.push(el); el = el.parentElement; }
    for (var c = 0; c < chain.length; c++) {
      var cand = chain[c];
      if (cand.tagName === "BUTTON") continue;
      var ok = true;
      for (var k = 1; k < btns.length; k++) { if (!cand.contains(btns[k])) { ok = false; break; } }
      if (ok) { list = cand; break; }
    }
    for (var j = 0; j < btns.length; j++) {
      var btn = btns[j];
      if (isXButton(btn)) { hideRow(btn, list); continue; }
      if (isIncludedButton(btn) && hasCheck(btn)) reorderButton(btn);
    }
  }

  function processArticles() {
    var articles = document.querySelectorAll("article");
    for (var a = 0; a < articles.length; a++) {
      try { processArticle(articles[a]); } catch (e) { /* one card must not stop the others */ }
    }
  }

  // Desktop comparison table: hide the X marker inside each "Not included"
  // cell (and blank its screen-reader label). The row and its green checks stay.
  function processTable() {
    var tables = document.querySelectorAll("table, [role='table']");
    for (var ti = 0; ti < tables.length; ti++) {
      var table = tables[ti];
      var tt = table.textContent || "";
      if (tt.indexOf("Packages compared") === -1 && tt.indexOf("What's included in the Academy") === -1 && tt.indexOf("Not included in") === -1) continue;
      var cells = table.querySelectorAll("td, [role='cell']");
      for (var ci = 0; ci < cells.length; ci++) {
        var cell = cells[ci];
        var ct = norm(cell.textContent);
        if (ct.indexOf("Not included") === -1 && !hasXPath(cell)) continue;
        var svgs = cell.querySelectorAll("svg");
        for (var s = 0; s < svgs.length; s++) svgs[s].style.display = "none";
        var srs = cell.querySelectorAll(".sr-only, [class*='sr-only']");
        for (var r = 0; r < srs.length; r++) { if (norm(srs[r].textContent).indexOf("Not included") === 0) srs[r].textContent = ""; }
        var leaves = cell.querySelectorAll("*");
        for (var l = 0; l < leaves.length; l++) {
          var lf = leaves[l];
          if (!lf.children.length && norm(lf.textContent).indexOf("Not included") === 0) lf.textContent = "";
        }
        cell.setAttribute("data-os25-xcell", "1");
      }
    }
  }

  // Any other "Not included" marker outside the table and the cards.
  function processGeneric() {
    var els = document.querySelectorAll("body *");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length) continue;
      var t = norm(el.textContent);
      if (t.indexOf("Not included") !== 0) continue;
      if (el.closest && el.closest("table, [role='table'], article")) continue;
      el.textContent = "";
      var p = el.parentElement;
      if (p) {
        var svgs = p.querySelectorAll("svg");
        for (var s = 0; s < svgs.length; s++) { if (hasXPath(svgs[s])) svgs[s].style.display = "none"; }
      }
    }
  }

  // ---- Change 1: plan prices ----

  function hasPlanHeading(box, key) {
    var hs = box.querySelectorAll("h1, h2, h3, h4, h5, strong, b");
    for (var i = 0; i < hs.length; i++) { if (norm(hs[i].textContent) === key) return true; }
    var spans = box.querySelectorAll("span");
    for (var j = 0; j < spans.length; j++) { if (norm(spans[j].textContent) === key) return true; }
    return norm(box.textContent).indexOf(key) === 0;
  }

  function rewriteTextNode(node, plan) {
    var v = node.nodeValue || "";
    if (v.indexOf("$99 every 3 months") !== -1) {
      v = v.replace(/\$99 every 3 months[\s\S]*?Cancel anytime/, plan.prefix + "Cancel anytime");
      v = v.replace(/\$99 every 3 months[\s\S]*$/, plan.body);
    }
    if (v.indexOf("$99") !== -1) v = v.split("$99").join(plan.price);
    if (v.indexOf("quarterly") !== -1 && (v.indexOf("$") !== -1 || v.indexOf("subscription") !== -1)) v = plan.body;
    if (v !== node.nodeValue) node.nodeValue = v;
  }

  function rewritePlanBox(box, key) {
    var plan = PLANS[key];
    if (box.getAttribute("data-os25-plan-fixed")) return;
    // Un-hide a plan box an earlier layer hid, when it sits in the plans list.
    var inList = false;
    if (box.closest) {
      var inListEl = box.closest('[aria-label*="plans" i]');
      if (inListEl && box.style.display === "none") { box.style.display = ""; box.removeAttribute("aria-hidden"); }
      inList = !!box.closest('[aria-label*="SAT Math Academy plans" i]');
    }
    var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    var node;
    var nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    for (var i = 0; i < nodes.length; i++) rewriteTextNode(nodes[i], plan);
    protect199(box, inList);
    box.setAttribute("data-os25-plan-fixed", key);
  }

  function findPlanBoxes() {
    var keys = planKeys();
    var found = {};
    // (a) Items in the plans list.
    var lists = document.querySelectorAll('[aria-label*="plans" i]');
    for (var li = 0; li < lists.length; li++) {
      var items = lists[li].querySelectorAll("li, [role='listitem'], [role='option']");
      for (var i2 = 0; i2 < items.length; i2++) {
        var item = items[i2];
        for (var k = 0; k < keys.length; k++) {
          if (!found[keys[k]] && hasPlanHeading(item, keys[k]) && (item.textContent || "").indexOf("$99") !== -1) found[keys[k]] = item;
        }
      }
    }
    // (b) Any other plan box on the page (an article card), except Upgrade cards.
    var arts = document.querySelectorAll("article");
    for (var a = 0; a < arts.length; a++) {
      var art = arts[a];
      if (/Upgrade now/.test(art.textContent || "")) continue;
      for (var k2 = 0; k2 < keys.length; k2++) {
        if (!found[keys[k2]] && hasPlanHeading(art, keys[k2]) && (art.textContent || "").indexOf("$99") !== -1) found[keys[k2]] = art;
      }
    }
    return found;
  }

  // Add one plan item, cloned from the 3-month item in the plans list. The
  // clone is informational only: no buttons, links, inputs or selection roles,
  // so it can never select — or charge — a plan; it only states the ruled price
  // and terms next to the two real options.
  function addPlanItem(container, key) {
    var plan = PLANS[key];
    var list = document.querySelector('[aria-label*="SAT Math Academy plans" i]') || document.querySelector('[aria-label*="plans" i]');
    if (!list) return;
    var template = null;
    var items = list.querySelectorAll("li");
    for (var t = 0; t < items.length; t++) { if (norm(items[t].textContent).indexOf("3 months") !== -1) { template = items[t]; break; } }
    if (!template && items.length) template = items[items.length - 1];
    if (!template) return;
    var clone = template.cloneNode(true);
    clone.removeAttribute("id");
    clone.setAttribute("data-os25-added", key);
    var inter = clone.querySelectorAll("button, a, input, select, textarea");
    for (var x = inter.length - 1; x >= 0; x--) {
      var old = inter[x];
      var span = document.createElement("span");
      span.className = old.className;
      while (old.firstChild) span.appendChild(old.firstChild);
      old.parentNode.replaceChild(span, old);
    }
    clone.removeAttribute("role");
    clone.removeAttribute("aria-checked");
    clone.removeAttribute("aria-selected");
    clone.removeAttribute("tabindex");
    var desc = clone.querySelectorAll("*");
    for (var d = 0; d < desc.length; d++) {
      desc[d].removeAttribute("aria-checked");
      desc[d].removeAttribute("aria-selected");
      desc[d].removeAttribute("tabindex");
      desc[d].removeAttribute("id");
    }
    var walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    var node;
    var nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    for (var n = 0; n < nodes.length; n++) {
      var v = nodes[n].nodeValue || "";
      if (v.indexOf("$99 every 3 months") !== -1) rewriteTextNode(nodes[n], plan);
      else if (v.indexOf("3 months") !== -1) nodes[n].nodeValue = v.split("3 months").join(key);
      else if (v.indexOf("$99") !== -1) rewriteTextNode(nodes[n], plan);
    }
    var walker2 = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    var node2;
    while ((node2 = walker2.nextNode())) rewriteTextNode(node2, plan);
    split199(clone);
    container.appendChild(clone);
  }

  // The companion list for the 1-year plan: it sits just after the plans list
  // (same styling, no plans aria-label, so overrides.js patchWaitlist does not
  // treat it as a plans list and cannot remove its "$199" item).
  function companionList(list) {
    var sib = list.nextElementSibling;
    while (sib) {
      if (sib.getAttribute && sib.getAttribute("data-os25-companion")) return sib;
      sib = sib.nextElementSibling;
    }
    var ul = document.createElement("ul");
    ul.setAttribute("data-os25-companion", "1");
    if (list.className) ul.className = list.className;
    if (list.nextSibling) list.parentNode.insertBefore(ul, list.nextSibling);
    else list.parentNode.appendChild(ul);
    return ul;
  }

  function ensurePlanItems() {
    var keys = planKeys();
    var found = findPlanBoxes();
    for (var k = 0; k < keys.length; k++) {
      if (found[keys[k]]) rewritePlanBox(found[keys[k]], keys[k]);
    }
    var list = document.querySelector('[aria-label*="SAT Math Academy plans" i]') || document.querySelector('[aria-label*="plans" i]');
    if (!list) return;
    // A 1-year item left inside the plans list by the first version of this
    // layer cannot survive there (overrides.js patchWaitlist removes list
    // children whose textContent holds "$199"); the 1-year plan now lives in
    // the companion list just after the plans list instead.
    var stale = list.querySelectorAll('[data-os25-added="1 year"]');
    for (var s = 0; s < stale.length; s++) { if (stale[s].parentNode) stale[s].parentNode.removeChild(stale[s]); }
    var listText = norm(list.textContent);
    // 6 months is safe inside the plans list: $149 is not a ruled-off amount.
    var six = list.querySelector('[data-os25-added="6 months"]');
    if (six && norm(six.textContent).indexOf("$149") === -1) { six.parentNode.removeChild(six); six = null; }
    if (!six && listText.indexOf("6 months") === -1) addPlanItem(list, "6 months");
    var comp = companionList(list);
    if (!comp) return;
    var one = comp.querySelector('[data-os25-added="1 year"]');
    if (one && norm(one.textContent).indexOf("$199") === -1) { one.parentNode.removeChild(one); one = null; }
    if (!one) addPlanItem(comp, "1 year");
  }

  // (Re)build the compact line with the "$199" split across two text nodes,
  // so the document-wide "$199" text strip in overrides15 cannot touch it.
  function buildPlansLine(line) {
    while (line.firstChild) line.removeChild(line.firstChild);
    line.appendChild(document.createTextNode(PLANS_LINE_TEXT));
    split199(line);
  }

  // Compact line under the Academy price card, so all four prices sit together.
  function ensurePlansLine() {
    var existing = document.querySelectorAll("[data-os25-plans-line]");
    for (var e = 0; e < existing.length; e++) {
      if (norm(existing[e].textContent) !== PLANS_LINE_TEXT) buildPlansLine(existing[e]);
    }
    var anchors = [];
    var all = document.querySelectorAll("p, span, div");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var t = el.textContent || "";
      if (t.indexOf("$49/mo subscription") === -1) continue;
      if (t.length > 250) continue;
      var inner = el.querySelectorAll("p, span, div");
      var deeper = false;
      for (var j = 0; j < inner.length; j++) { if ((inner[j].textContent || "").indexOf("$49/mo subscription") !== -1) { deeper = true; break; } }
      if (deeper) continue;
      anchors.push(el);
    }
    for (var a = 0; a < anchors.length && a < 3; a++) {
      var anchor = anchors[a];
      var parent = anchor.parentElement;
      if (!parent) continue;
      if (parent.querySelector("[data-os25-plans-line]")) continue;
      if (anchor.nextElementSibling && anchor.nextElementSibling.getAttribute("data-os25-plans-line")) continue;
      var line = document.createElement("div");
      line.setAttribute("data-os25-plans-line", "1");
      line.style.fontSize = "0.85rem";
      line.style.lineHeight = "1.45";
      line.style.marginTop = "6px";
      line.style.color = "inherit";
      buildPlansLine(line);
      if (anchor.nextSibling) parent.insertBefore(line, anchor.nextSibling);
      else parent.appendChild(line);
    }
  }

  function apply() {
    try { ensureStyle(); } catch (e) {}
    try { processTable(); } catch (e) {}
    try { processArticles(); } catch (e) {}
    try { ensurePlanItems(); } catch (e) {}
    try { ensurePlansLine(); } catch (e) {}
    try { processGeneric(); } catch (e) {}
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () { scheduled = false; apply(); }, 250);
  }

  function start() {
    apply();
    var tries = 0;
    var timer = setInterval(function () { apply(); if (++tries >= 120) clearInterval(timer); }, 1000);
    if (window.MutationObserver) {
      new MutationObserver(function () { schedule(); }).observe(document.documentElement, { childList: true, subtree: true });
    }
    document.addEventListener("click", function () { setTimeout(apply, 400); }, true);
    var lastW = window.innerWidth;
    window.addEventListener("resize", function () { if (window.innerWidth === lastW) return; lastW = window.innerWidth; setTimeout(apply, 300); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
