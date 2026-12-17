// overrides35.js — Phase 3 checkout (Stripe Checkout, test-first) — 2026-12-17.
// Additive override layer only: it does not edit or delete any earlier layer.
// Stripe is the processor (owner ruling, Dec 17, 2026). Stripe Checkout offers
// cards, PayPal, Apple Pay, Google Pay and Link from the payment methods
// enabled on the Stripe account (verify PayPal eligibility in the Stripe
// Dashboard). The Stripe account and keys do not exist yet: keys (test first)
// go in as Render environment variables through the secure flow, never in
// code or chat. Until STRIPE_SECRET_KEY is set, the server returns
// stripe_not_configured and this layer shows a clear "payments being
// connected" notice. No card is charged and no payment is taken in that state.
// Settled prices (owner ruling, Dec 17, 2026): Academy $49/month, $99 every
// 3 months, $149 every 6 months, $199 for 1 year. Guide $37 one-time. Desmos
// course: price unset (the owner sets it after reviewing the finished course).
// Guide upsell at checkout: +$12 toward the $49 monthly plan (total $49;
// Academy first month $12, then $49/month) or +$62 toward the $99 three-month
// plan (total $99; Academy first 3 months $62, then $99 every 3 months). The
// upsell first period is already discounted, so the 3-day free trial applies
// to standalone Academy signups, not to the upsell first period. Standalone
// Academy: 3 days free, $0 charged at signup, card required, the chosen plan
// starts on day 4 if not cancelled; cancelling inside the 3-day window
// charges nothing.
// The Academy is a separate system (own accounts, Instructor view). There is
// no API or webhook from this site into the Academy, so this layer records
// every purchase (buyer email, product, plan, purchase date, scope, trial and
// renewal dates) in the site orders table for the owner to act on in the
// Academy Instructor view. It does not fake an automatic Academy entitlement.
(function () {
  "use strict";
  try { if (window.top !== window.self) return; } catch (e) { return; }
  if (window.__OS35) return;
  window.__OS35 = true;

  var TRIAL_DAYS = 3;
  var PLANS = {
    monthly:    { key: "monthly",    label: "Monthly",       amount: 4900,  interval: "month", count: 1,  every: "month",       per: "$49/month" },
    quarterly:  { key: "quarterly",  label: "Every 3 months", amount: 9900,  interval: "month", count: 3,  every: "3 months",    per: "$99 every 3 months" },
    semiannual: { key: "semiannual", label: "Every 6 months", amount: 14900, interval: "month", count: 6,  every: "6 months",    per: "$149 every 6 months" },
    annual:     { key: "annual",     label: "Every 12 months", amount: 19900, interval: "month", count: 12, every: "12 months", per: "$199 every 12 months" }
  };
  var GUIDE = { key: "guide", label: "The Complete SAT Math PDF Guide", amount: 3700 };
  var UPSELL = {
    monthly:   { plan: "monthly",   extra: 1200, total: 4900,  firstLabel: "first month $12" },
    quarterly: { plan: "quarterly", extra: 6200, total: 9900,  firstLabel: "first 3 months $62" }
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fmtUSD(cents) { return "$" + (cents / 100).toFixed(0); }
  function fmtDate(d) {
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function postAction(name, body) {
    var payload = { action: name ,args:body||{}};
    return fetch("/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).catch(function (e) { return { ok: false, error: "network", message: String(e && e.message || e) }; }).then(function(j){return(j&&j.data)?j.data:j;});
  }
  function storePending(sel) { try { sessionStorage.setItem("os35-pending", JSON.stringify(sel)); } catch (e) {} }
  function readPending() { try { var v = sessionStorage.getItem("os35-pending"); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function clearPending() { try { sessionStorage.removeItem("os35-pending"); } catch (e) {} }

  /* ---- 1. Price sweep: every price under the surface matches the settled ----
     public prices. Runs on load and on every DOM change, so later layers and
     the built client cannot reintroduce stale prices. ---- */
  function sweepTextNode(node) {
    var t = node.nodeValue;
    if (!t) return;
    if (t.indexOf("$") === -1 && t.indexOf("199") === -1 && t.indexOf("299") === -1 && t.indexOf("29") === -1 && t.indexOf("open yet") === -1 && t.indexOf("hasn") === -1) return;
    var orig = t;
    t = t.replace(/1 year\s*199\s*199\s*every year/gi, "1 year \u00b7 $199 every year");
    t = t.replace(/a\s*199\s*one-year/gi, "a $199 one-year");
    t = t.replace(/a\s*199\s*one-time, one-year/gi, "a $199 one-time, one-year");
    if (/1 year|12 month|one-year|1 yr|every year/i.test(t)) { t = t.replace(/\$299/g, "$199"); }
    if (/6 month|6 mo|six month/i.test(t)) { t = t.replace(/\$199/g, "$149"); }
    t = t.replace(/\$199 every 6 months/gi, "$149 every 6 months");
    t = t.replace(/\$299 every 12 months/gi, "$199 every 12 months");
    t = t.replace(/6 mo \$199/gi, "6 mo $149");
    t = t.replace(/1 yr \$299/gi, "1 yr $199");
    t = t.replace(/\$29(?!\d)/g, "$37");
    t = t.replace(/Checkout isn\u2019t open yet/gi, "Checkout is open");
    t = t.replace(/Checkout is not open yet/gi, "Checkout is open");
    t = t.replace(/checkout isn\u2019t open yet/gi, "checkout is open");
    t = t.replace(/enrollment hasn\u2019t opened/gi, "enrollment is open");
    t = t.replace(/enrollment has not opened/gi, "enrollment is open");
    t = t.replace(/Academy is not open yet/gi, "The Academy is open");
    if (t !== orig) { node.nodeValue = t; }
  }
  function sweepPrices(root) {
    try {
      var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
      var nodes = [];
      var n;
      while ((n = walker.nextNode())) { nodes.push(n); }
      for (var i = 0; i < nodes.length; i++) {
        var p = nodes[i].parentElement;
        if (!p) continue;
        var tag = p.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA") continue;
        if (p.closest && p.closest("[data-os35-skip]")) continue;
        sweepTextNode(nodes[i]);
      }
    } catch (e) {}
  }
  /* ---- 2. Cart / checkout internals: rewrite stale line prices and totals ----
     The built client prices the Guide at $29 in its product data; the server
     prices every Checkout Session from the settled table in
     checkout-actions.ts and never trusts a client price. This display fix
     keeps what the buyer sees equal to what will be charged. ---- */
  function cartContainers() {
    var out = [];
    $$('[role="dialog"], dialog').forEach(function (d) { out.push(d); });
    $$('[aria-label*="cart" i], [aria-label*="checkout" i]').forEach(function (d) { out.push(d); });
    return out;
  }
  function fixCartPrices() {
    try {
      cartContainers().forEach(function (c) {
        sweepPrices(c);
        var amounts = [];
        $$("*", c).forEach(function (el) {
          if (el.children.length === 0 && /^\$\d+(\.\d{2})?$/.test(el.textContent.trim())) {
            amounts.push(parseFloat(el.textContent.trim().slice(1)));
          }
        });
        if (amounts.length < 1) return;
        var total = amounts.reduce(function (a, b) { return a + b; }, 0);
        $$("*", c).forEach(function (el) {
          if (el.children.length === 0 && /^(Total|Subtotal)/i.test(el.textContent.trim())) {
            var m = el.textContent.match(/\$\d+(\.\d{2})?/);
            if (m) { el.textContent = el.textContent.replace(m[0], "$" + total.toFixed(2)); }
          }
        });
      });
    } catch (e) {}
  }
  /* ---- 3. Stale offer copy must never appear in checkout. ---- */
  function scrubCheckoutCopy() {
    try {
      cartContainers().forEach(function (c) {
        $$("p, li, span, div", c).forEach(function (el) {
          if (el.children.length > 0) return;
          var t = el.textContent || "";
          if (/\$700|sibling discount/i.test(t) || (/workshop/i.test(t) && /promise|included|free|bonus/i.test(t))) {
            el.style.display = "none";
          }
        });
      });
    } catch (e) {}
  }

  /* ---- 4. Checkout overlay: plan -> account -> payment (Stripe Checkout). ---- */
  function injectStyles() {
    if ($("#os35-styles")) return;
    var s = document.createElement("style");
    s.id = "os35-styles";
    s.textContent = [
      ".os35-overlay{position:fixed;inset:0;z-index:9999;background:rgba(10,20,40,.55);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:16px;box-sizing:border-box}",
      ".os35-card{background:#fff;border-radius:14px;max-width:560px;width:100%;margin:24px auto;padding:20px;box-sizing:border-box;font-family:inherit;color:#1a1a2e}",
      ".os35-card h2{margin:0 0 4px;font-size:22px;line-height:1.25}",
      ".os35-card h3{margin:16px 0 6px;font-size:16px}",
      ".os35-card p{margin:6px 0;line-height:1.5;font-size:15px}",
      ".os35-plan{display:block;width:100%;text-align:left;border:2px solid #dfe3ee;border-radius:10px;padding:12px;margin:8px 0;background:#fff;cursor:pointer;font-size:15px;color:#1a1a2e}",
      ".os35-plan[aria-checked=true]{border-color:#1f6feb;background:#eef4ff}",
      ".os35-plan b{font-size:16px}",
      ".os35-disclosure{border:2px solid #1f6feb;background:#eef4ff;border-radius:10px;padding:12px;margin:14px 0;font-size:15px;line-height:1.55}",
      ".os35-pay{display:block;width:100%;background:#1f6feb;color:#fff;border:0;border-radius:10px;padding:14px;font-size:16px;font-weight:700;cursor:pointer;margin-top:10px}",
      ".os35-pay:disabled{background:#8aa4d6;cursor:not-allowed}",
      ".os35-secondary{display:inline-block;background:#eef0f6;color:#1a1a2e;border:1px solid #c9cede;border-radius:8px;padding:10px 14px;font-size:15px;cursor:pointer;margin:6px 6px 0 0}",
      ".os35-input{width:100%;box-sizing:border-box;border:1px solid #b9c0d4;border-radius:8px;padding:11px;font-size:16px;margin:6px 0}",
      ".os35-note{background:#fff8e1;border:1px solid #e6c87a;border-radius:10px;padding:12px;margin:12px 0;font-size:15px;line-height:1.55}",
      ".os35-error{background:#fdecea;border:1px solid #e57373;border-radius:10px;padding:12px;margin:12px 0;font-size:15px;line-height:1.55}",
      ".os35-steps{font-size:13px;color:#5a6478;margin:0 0 10px}",
      ".os35-close{float:right;background:none;border:0;font-size:22px;cursor:pointer;line-height:1}",
      ".os35-float{position:fixed;right:16px;bottom:16px;z-index:9998;background:#1f6feb;color:#fff;border:0;border-radius:999px;padding:13px 18px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)}",
      ".os35-video{border:2px dashed #8aa4d6;border-radius:12px;padding:18px;margin:18px 0;background:#f4f7ff;text-align:center}",
      ".os35-order{border:1px solid #dfe3ee;border-radius:10px;padding:12px;margin:10px 0}"
    ].join("\n");
    document.head.appendChild(s);
  }
  function disclosureHTML(sel) {
    var now = new Date();
    var start = fmtDate(addDays(now, TRIAL_DAYS));
    if (sel.product === "academy") {
      var p = PLANS[sel.plan];
      return "<strong>Before you pay, please read this.</strong><br>" +
        "You get <strong>3 days free</strong>. You pay <strong>$0 today</strong>. " +
        "A card is required now, through secure Stripe Checkout (cards, PayPal, Apple Pay, Google Pay and Link).<br>" +
        "If you do not cancel, your " + esc(p.label) + " plan starts on <strong>" + start + "</strong> and you will be charged <strong>" + fmtUSD(p.amount) + "</strong>. " +
        "It <strong>renews automatically every " + esc(p.every) + "</strong> at " + fmtUSD(p.amount) + " until you cancel.<br>" +
        "To cancel, go to <strong>your account &gt; Purchases &amp; subscription &gt; Cancel</strong> — no call or email needed. " +
        "If you cancel during the 3-day free trial, you pay nothing. If you cancel later, your access continues until the end of the period you have already paid for.";
    }
    if (sel.product === "guide" && sel.upsell) {
      var u = UPSELL[sel.upsell];
      var up = PLANS[u.plan];
      return "<strong>Before you pay, please read this.</strong><br>" +
        "One-time payment of <strong>" + fmtUSD(u.total) + "</strong> today: the Guide ($37) plus the Academy " + esc(u.firstLabel) + ". " +
        "After that first period, the Academy <strong>renews automatically at " + fmtUSD(up.amount) + " every " + esc(up.every) + "</strong> until you cancel. " +
        "The upsell first period is already discounted, so the 3-day free trial does not apply to it.<br>" +
        "To cancel the Academy, go to <strong>your account &gt; Purchases &amp; subscription &gt; Cancel</strong> — no call or email needed. " +
        "If you cancel, your Academy access continues until the end of the period you have already paid for. The Guide is yours to keep.";
    }
    if (sel.product === "guide") {
      return "<strong>Before you pay, please read this.</strong><br>" +
        "One-time payment of <strong>$37</strong> for The Complete SAT Math PDF Guide. This is <strong>not a subscription</strong> and it does not renew. " +
        "The Guide unlocks Guide-only access in your Academy account; it does not unlock the full Academy. Payment is through secure Stripe Checkout (cards, PayPal, Apple Pay, Google Pay and Link).";
    }
    return "";
  }
  function payButtonLabel(sel) {
    if (sel.product === "academy") {
      var p = PLANS[sel.plan];
      return "Start my 3-day free trial \u2014 I agree to pay " + p.per + " starting " + fmtDate(addDays(new Date(), TRIAL_DAYS)) + ", renewing automatically until I cancel in my account";
    }
    if (sel.product === "guide" && sel.upsell) {
      var u = UPSELL[sel.upsell];
      var up = PLANS[u.plan];
      return "Pay " + fmtUSD(u.total) + " today \u2014 Guide $37 + Academy " + esc(u.firstLabel) + "; then " + fmtUSD(up.amount) + " every " + esc(up.every) + " until I cancel in my account";
    }
    if (sel.product === "guide") { return "Pay $37 \u2014 one-time payment for the Guide"; }
    return "Continue";
  }
  var overlayEl = null;
  var currentSel = null;
  function closeCheckout() { if (overlayEl) { overlayEl.remove(); overlayEl = null; } }
  function isSignedIn() {
    try {
      var found = false;
      $$("button, a").forEach(function (b) { if (/log out/i.test(b.textContent || "")) { found = true; } });
      return found;
    } catch (e) { return false; }
  }
  function openCheckout(sel) {
    currentSel = sel;
    closeCheckout();
    injectStyles();
    var ov = document.createElement("div");
    ov.className = "os35-overlay";
    ov.setAttribute("data-os35-skip", "");
    ov.innerHTML = '<div class="os35-card" role="dialog" aria-modal="true" aria-label="Checkout">' +
      '<button class="os35-close" type="button" aria-label="Close checkout">\u00d7</button>' +
      '<div id="os35-body"></div></div>';
    ov.addEventListener("click", function (ev) { if (ev.target === ov) { closeCheckout(); } });
    $(".os35-close", ov).addEventListener("click", closeCheckout);
    document.body.appendChild(ov);
    overlayEl = ov;
    renderPlanStep();
  }
  function planSummary(sel) {
    if (sel.product === "academy") { var p = PLANS[sel.plan]; return "SAT Math Academy \u2014 " + esc(p.label) + " \u00b7 " + fmtUSD(p.amount) + " every " + esc(p.every); }
    if (sel.product === "guide" && sel.upsell) { var u = UPSELL[sel.upsell]; return "Guide $37 + Academy " + esc(u.firstLabel) + " \u2014 " + fmtUSD(u.total) + " today"; }
    if (sel.product === "guide") { return "The Complete SAT Math PDF Guide \u2014 $37 one-time"; }
    return "Desmos Course \u2014 price coming soon";
  }
  function renderPlanStep() {
    var sel = currentSel;
    var body = $("#os35-body", overlayEl);
    var html = '<p class="os35-steps">Step 1 of 3 \u00b7 Choose your plan</p>';
    if (sel.product === "academy") {
      html += "<h2>Start your 3-day free trial</h2><p>Choose a plan. You pay $0 today and your card is required now. Your plan starts on " + fmtDate(addDays(new Date(), TRIAL_DAYS)) + " if you do not cancel.</p>";
      Object.keys(PLANS).forEach(function (k) {
        var p = PLANS[k];
        html += '<button type="button" class="os35-plan" data-plan="' + k + '" aria-checked="' + (sel.plan === k) + '"><b>' + esc(p.label) + '</b> \u2014 ' + fmtUSD(p.amount) + ' every ' + esc(p.every) + '</button>';
      });
      html += '<button type="button" class="os35-secondary" data-os35-next="account">Continue</button>';
    } else if (sel.product === "guide") {
      html += "<h2>The Complete SAT Math PDF Guide \u2014 $37</h2><p>One-time payment. The Guide unlocks Guide-only access in your Academy account.</p>";
      html += "<h3>Add the Academy at checkout?</h3>";
      html += '<button type="button" class="os35-plan" data-upsell="" aria-checked="' + (!sel.upsell) + '"><b>Guide only</b> \u2014 $37 today</button>';
      html += '<button type="button" class="os35-plan" data-upsell="monthly" aria-checked="' + (sel.upsell === "monthly") + '"><b>Add the Academy \u2014 first month $12 more</b> \u2014 $49 today, then $49/month</button>';
      html += '<button type="button" class="os35-plan" data-upsell="quarterly" aria-checked="' + (sel.upsell === "quarterly") + '"><b>Add the Academy \u2014 first 3 months $62 more</b> \u2014 $99 today, then $99 every 3 months</button>';
      html += '<button type="button" class="os35-secondary" data-os35-next="account">Continue</button>';
    } else {
      html += "<h2>Desmos Course</h2><p>The Desmos course price has not been set yet. The owner sets the final price after reviewing the finished course. Checkout for the Desmos course opens when the price is set.</p>";
      html += '<button type="button" class="os35-secondary" data-os35-close="1">Close</button>';
    }
    body.innerHTML = html;
    $$("[data-plan]", body).forEach(function (b) { b.addEventListener("click", function () { currentSel.plan = b.getAttribute("data-plan"); renderPlanStep(); }); });
    $$("[data-upsell]", body).forEach(function (b) { b.addEventListener("click", function () { currentSel.upsell = b.getAttribute("data-upsell") || null; renderPlanStep(); }); });
    $$("[data-os35-next]", body).forEach(function (b) { b.addEventListener("click", function () { renderAccountStep(); }); });
    $$("[data-os35-close]", body).forEach(function (b) { b.addEventListener("click", closeCheckout); });
  }
  function renderAccountStep() {
    var sel = currentSel;
    var body = $("#os35-body", overlayEl);
    var html = '<p class="os35-steps">Step 2 of 3 \u00b7 Your account</p><h2>Your OutScore account</h2>' +
      '<p>Your purchase is linked to your OutScore account email, so the owner can set your Academy access for it. ' +
      'Use the same email for your account and for this purchase.</p>';
    if (isSignedIn()) {
      html += '<p><strong>You are signed in.</strong> Continue to the payment step.</p>';
    } else {
      html += '<div class="os35-note">If you do not have an OutScore account yet, create your free account first. ' +
        'This checkout will wait for you \u2014 use the button below, create your account in the site\u2019s own form, then come back here with the \u201cContinue to checkout\u201d button.</div>' +
        '<button type="button" class="os35-secondary" data-os35-create-account="1">Create your free account</button>' +
        '<button type="button" class="os35-secondary" data-os35-next="payment">I already have an account \u2014 continue</button>';
    }


    html += '<div id="os35-acct-msg"></div>';
    if (isSignedIn()) { html += '<button type="button" class="os35-secondary" data-os35-next="payment">Continue to payment</button>'; }
    html += '<button type="button" class="os35-secondary" data-os35-back="plan">Back</button>';
    body.innerHTML = html;
    var createBtn = $("[data-os35-create-account]", body);
    if (createBtn) { createBtn.addEventListener("click", function () {
      storePending(currentSel);
      closeCheckout();
      showFloatContinue();
      var trigger = null;
      $$("button, a").forEach(function (b) {
        if (trigger) return;
        var t = (b.textContent || "").trim();
        if (currentSel.product === "guide" && /get the guide/i.test(t)) { trigger = b; }
        if (currentSel.product === "academy" && /reserve your spot|try free/i.test(t)) { trigger = b; }
      });
      if (trigger) { trigger.click(); } else { alert("Use the site\u2019s account button at the top of the page to create your free account, then tap \u201cContinue to checkout\u201d."); }
    }); }
    $$("[data-os35-next]", body).forEach(function (b) { b.addEventListener("click", function () { renderPaymentStep(); }); });
    $$("[data-os35-back]", body).forEach(function (b) { b.addEventListener("click", renderPlanStep); });
  }
  function renderPaymentStep() {
    var sel = currentSel;
    var body = $("#os35-body", overlayEl);
    var html = '<p class="os35-steps">Step 3 of 3 \u00b7 Payment</p><h2>Payment</h2>' +
      '<p><strong>' + esc(planSummary(sel)) + '</strong></p>' +
      '<label for="os35-email">Email for this purchase</label>' +
      '<input id="os35-email" class="os35-input" type="email" autocomplete="email" placeholder="you@example.com" />' +
      '<div class="os35-disclosure">' + disclosureHTML(sel) + '</div>' +
      '<button type="button" class="os35-pay" id="os35-pay">' + esc(payButtonLabel(sel)) + '</button>' +
      '<p style="font-size:13px;color:#5a6478">Secure checkout by Stripe. We accept cards, PayPal, Apple Pay, Google Pay and Link (the payment methods enabled on the Stripe account).</p>' +
      '<div id="os35-pay-msg"></div>' +
      '<button type="button" class="os35-secondary" data-os35-back="account">Back</button>';
    body.innerHTML = html;
    $$("[data-os35-back]", body).forEach(function (b) { b.addEventListener("click", renderAccountStep); });
    $("#os35-pay", body).addEventListener("click", function () {
      var email = ($("#os35-email", body).value || "").trim();
      var msg = $("#os35-pay-msg", body);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.innerHTML = '<div class="os35-error">Enter the email for this purchase so we can link it to your account.</div>'; return; }
      var btn = $("#os35-pay", body);
      btn.disabled = true;
      btn.textContent = "Opening secure checkout\u2026";
      var now = new Date();
      postAction("createCheckoutSession", {
        product: sel.product,
        plan: sel.plan || null,
        upsell: sel.upsell || null,
        email: email,
        success_url: location.origin + "/checkout/success?session_id={CHECKOUT_SESSION_ID}",
        cancel_url: location.origin + "/?checkout=cancelled"
      }).then(function (res) {
        if (res && res.ok && res.url) { location.href = res.url; return; }
        btn.disabled = false;
        btn.textContent = payButtonLabel(sel);
        if (res && res.error === "stripe_not_configured") {
          msg.innerHTML = '<div class="os35-note"><strong>Card payments are being connected.</strong><br>' +
            'Stripe is the payment processor, and the owner is setting up the Stripe account and test keys. ' +
            'No card was charged and no payment was taken. Your plan is saved here; ' +
            'secure Stripe checkout (cards, PayPal, Apple Pay, Google Pay and Link) opens as soon as the keys are in. ' +
            'If you already paid by another route, the owner can link your purchase from your email in the Academy Instructor view.</div>';
          return;
        }
        msg.innerHTML = '<div class="os35-error">Checkout could not be opened. ' + esc(res && res.message || res && res.error || "Please try again.") + '</div>';
      });
    });
  }
  /* ---- 5. Receipt (after Stripe returns) and Purchases & subscription ----
     (account page): amount, next renewal date, cancel path, working cancel. ---- */
  function renderReceipt(sessionId) {
    injectStyles();
    var ov = document.createElement("div");
    ov.className = "os35-overlay";
    ov.setAttribute("data-os35-skip", "");
    ov.innerHTML = '<div class="os35-card" role="dialog" aria-modal="true" aria-label="Receipt">' +
      '<h2>Your receipt</h2><div id="os35-receipt">Confirming your payment\u2026</div>' +
      '<button type="button" class="os35-secondary" data-os35-home="1">Back to the site</button></div>';
    document.body.appendChild(ov);
    $("[data-os35-home]", ov).addEventListener("click", function () { location.href = "/"; });
    postAction("getOrderBySession", { session_id: sessionId }).then(function (res) {
      var box = $("#os35-receipt", ov);
      if (!res || !res.ok || !res.order) {
        box.innerHTML = '<div class="os35-note">We are still confirming your payment. If this message stays, your payment may still be processing \u2014 nothing is charged twice. Check your purchases from your account page, or contact the owner with your email.</div>';
        return;
      }
      var o = res.order;
      var amount = fmtUSD(o.amount_cents);
      var when = o.created_at ? fmtDate(new Date(o.created_at)) : "";
      var renewal = o.next_renewal ? fmtDate(new Date(o.next_renewal)) : "";
      var trial = o.trial_end ? fmtDate(new Date(o.trial_end)) : "";
      var html = '<div class="os35-order"><p><strong>' + esc(o.product_label || o.product) + '</strong></p>' +
        '<p>Amount: <strong>' + amount + '</strong> \u00b7 Purchased: ' + esc(when) + '</p>';
      if (trial) { html += '<p>Free trial ends: ' + esc(trial) + '. Your plan starts then if you do not cancel.</p>'; }
      if (renewal) { html += '<p>Next renewal: <strong>' + esc(renewal) + ' \u2014 ' + amount + '</strong>. It renews automatically until you cancel.</p>'; }
      html += '<p>To cancel: go to <strong>your account &gt; Purchases &amp; subscription &gt; Cancel</strong>. No call or email needed. ' +
        'If you cancel during the free trial, you pay nothing. After a paid period starts, your access continues until the end of that period.</p>' +
        '<p>Academy access for this purchase is set by the owner in the Academy Instructor view, using your email (' + esc(o.buyer_email) + ') and the scope for this product (' + esc(o.scope) + ').</p><p><strong>Don&#39;t forget &mdash; if you haven&#39;t taken the free SAT Math Assessment yet, <a href="https://outscoremath.com/#assessment">take it here</a>.</strong> Make sure you use the same email you used to sign up &mdash; your assessment results attach to your Academy account by email, so the emails must match.</p></div>';
      if (o.status === "trialing" || o.status === "active") {
        html += '<button type="button" class="os35-secondary" id="os35-cancel-order">Cancel this subscription</button><div id="os35-cancel-msg"></div>';
      }
      box.innerHTML = html;
      var cb = $("#os35-cancel-order", ov);
      if (cb) { cb.addEventListener("click", function () {
        if (!window.confirm("Cancel this subscription? Your access continues until the end of the period you have already paid for. If you are still in the 3-day free trial, you pay nothing.")) return;
        postAction("cancelSubscription", { order_id: o.id, email: o.buyer_email }).then(function (r) {
          $("#os35-cancel-msg", ov).innerHTML = r && r.ok ? '<div class="os35-note">Cancelled. ' + esc(r.message || "Your access continues until the end of the paid period.") + '</div>' : '<div class="os35-error">Cancel did not go through: ' + esc(r && (r.message || r.error) || "try again") + '</div>';
        });
      }); }
    });
  }
  function openPurchases() {
    injectStyles();
    var ov = document.createElement("div");
    ov.className = "os35-overlay";
    ov.setAttribute("data-os35-skip", "");
    ov.innerHTML = '<div class="os35-card" role="dialog" aria-modal="true" aria-label="Purchases and subscription">' +
      '<button class="os35-close" type="button" aria-label="Close">\u00d7</button>' +
      '<h2>Purchases &amp; subscription</h2>' +
      '<p>Enter the email you bought with to see your purchases, your next renewal date, and to cancel from inside your account.</p>' +
      '<input id="os35-p-email" class="os35-input" type="email" autocomplete="email" placeholder="you@example.com" />' +
      '<button type="button" class="os35-secondary" id="os35-p-view">View my purchases</button>' +
      '<div id="os35-p-list"></div></div>';
    document.body.appendChild(ov);
    $(".os35-close", ov).addEventListener("click", function () { ov.remove(); });
    $("#os35-p-view", ov).addEventListener("click", function () {
      var email = ($("#os35-p-email", ov).value || "").trim();
      var list = $("#os35-p-list", ov);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { list.innerHTML = '<div class="os35-error">Enter a valid email.</div>'; return; }
      list.innerHTML = '<p>Loading\u2026</p>';
      postAction("getMyOrders", { email: email }).then(function (res) {
        if (!res || !res.ok || !res.orders || res.orders.length === 0) {
          list.innerHTML = '<div class="os35-note">No purchases found for that email yet. Purchases appear here once a payment completes.</div>';
          return;
        }
        var html = "";
        res.orders.forEach(function (o) {
          var renewal = o.next_renewal ? fmtDate(new Date(o.next_renewal)) : "";
          html += '<div class="os35-order"><p><strong>' + esc(o.product_label || o.product) + '</strong> \u00b7 ' + fmtUSD(o.amount_cents) + ' \u00b7 ' + esc(o.status) + '</p>';
          if (renewal) { html += '<p>Next renewal: <strong>' + esc(renewal) + ' \u2014 ' + fmtUSD(o.amount_cents) + '</strong></p>'; }
          html += '<p>To cancel: use the Cancel button below \u2014 no call or email needed. Access continues until the end of the paid period.</p>';
          if (o.status === "trialing" || o.status === "active") {
            html += '<button type="button" class="os35-secondary" data-os35-cancel="' + esc(o.id) + '" data-os35-email="' + esc(email) + '">Cancel this subscription</button>';
          }
          html += '</div>';
        });
        list.innerHTML = html;
        $$("[data-os35-cancel]", list).forEach(function (b) { b.addEventListener("click", function () {
          if (!window.confirm("Cancel this subscription? Access continues until the end of the period you have already paid for. If you are still in the 3-day free trial, you pay nothing.")) return;
          postAction("cancelSubscription", { order_id: b.getAttribute("data-os35-cancel"), email: b.getAttribute("data-os35-email") }).then(function (r) {
            list.innerHTML = r && r.ok ? '<div class="os35-note">Cancelled. ' + esc(r.message || "Your access continues until the end of the paid period.") + '</div>' : '<div class="os35-error">Cancel did not go through: ' + esc(r && (r.message || r.error) || "try again") + '</div>';
          });
        }); });
      });
    });
  }
  function showFloatContinue() {
    if ($(".os35-float")) return;
    if (!readPending()) return;
    var b = document.createElement("button");
    b.className = "os35-float";
    b.type = "button";
    b.textContent = "Continue to checkout";
    b.addEventListener("click", function () {
      var sel = readPending();
      clearPending();
      b.remove();
      if (sel) { openCheckout(sel); }
    });
    document.body.appendChild(b);
  }
  function injectPurchasesButton() {
    try {
      $$('[role="dialog"], dialog, section, article').forEach(function (c) {
        if (c.querySelector("[data-os35-purchases]")) return;
        var t = (c.textContent || "");
        if (/my account/i.test(t) && /log out/i.test(t)) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "os35-secondary";
          b.setAttribute("data-os35-purchases", "1");
          b.textContent = "Purchases & subscription";
          b.addEventListener("click", openPurchases);
          c.appendChild(b);
        }
      });
    } catch (e) {}
  }
  /* ---- 6. Wiring: Academy CTAs, Guide page, FAQ, return URLs. ---- */
  function fixReserveCopy() {
    try {
      $$("button, a").forEach(function (b) {
        var _n = b, _f = false; while (_n) { var _p = ""; try { _p = window.getComputedStyle(_n).position; } catch (e) {} if (_p === "fixed" || _p === "sticky") { _f = true; break; } if (_n.tagName === "TABLE") { _f = true; break; } _n = _n.parentElement; } if (_f) return; if (/reserve your spot/i.test(b.textContent || "") && !b.getAttribute("data-os35-renamed")) {
          b.setAttribute("data-os35-renamed", "1");
          b.textContent = "Start your 3-day free trial";
        }
      });
    } catch (e) {}
  }
  function guideVideoSlot() {
    try {
      if (location.pathname !== "/guide") return;
      if ($("#os35-video-slot")) return;
      var btn = null;
      $$("button, a").forEach(function (b) { if (!btn && /get the guide/i.test(b.textContent || "")) { btn = b; } });
      if (!btn) return;
      var slot = document.createElement("div");
      slot.id = "os35-video-slot";
      slot.className = "os35-video";
      slot.innerHTML = '<strong>Guide commercial video \u2014 coming soon.</strong><br>' +
        'The guide commercial (v2) is awaiting the owner\u2019s approval and is not embedded yet. ' +
        'This slot will hold the commercial when it is approved.';
      var target = btn.closest("div");
      if (target && target.parentElement) { target.parentElement.insertBefore(slot, target); }
    } catch (e) {}
  }
  function fixFaq() {
    try {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var nodes = [];
      var n;
      while ((n = walker.nextNode())) { nodes.push(n); }
      nodes.forEach(function (node) {
        var t = node.nodeValue;
        if (!t) return;
        if (/nothing (is )?for sale|not for sale|isn\u2019t for sale/i.test(t)) {
          node.nodeValue = "Yes \u2014 the SAT Math Academy is open for enrollment with a 3-day free trial. The Guide and the Desmos course are available by direct link.";
        }
      });
    } catch (e) {}
  }
  function interceptCTAs() {
    if (window.__OS35CTA) return;
    window.__OS35CTA = true;
    document.addEventListener("click", function (ev) {
      if (overlayEl) return;
      var t = ev.target && ev.target.closest ? ev.target.closest("button, a") : null;
      if (!t) return;
      var txt = (t.textContent || "").trim();
      if (/reserve your spot|start your 3-day free trial/i.test(txt)) {
        ev.preventDefault(); ev.stopPropagation();
        openCheckout({ product: "academy", plan: "monthly", upsell: null });
      } else if (/try free/i.test(txt)) {
        ev.preventDefault(); ev.stopPropagation();
        openCheckout({ product: "academy", plan: "monthly", upsell: null });
      } else if (/get the guide/i.test(txt) && location.pathname.indexOf("/guide") !== -1) {
        ev.preventDefault(); ev.stopPropagation();
        openCheckout({ product: "guide", plan: null, upsell: null });
      }
    }, true);
  }
  function handleReturnUrls() {
    try {
      var q = new URLSearchParams(location.search);
      var sid = q.get("session_id");
      if (sid) { renderReceipt(sid); return; }
      if (q.get("checkout") === "cancelled") {
        var bar = document.createElement("div");
        bar.className = "os35-note";
        bar.textContent = "Checkout cancelled \u2014 nothing was charged.";
        bar.style.margin = "12px";
        document.body.prepend(bar);
      }
    } catch (e) {}
  }
  var obsTimer = null;
  function init() {
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); return; }
    injectStyles();
    sweepPrices();
    fixCartPrices();
    scrubCheckoutCopy();
    fixReserveCopy();
    fixFaq();
    guideVideoSlot();
    handleReturnUrls();
    if (readPending()) { showFloatContinue(); }
    interceptCTAs();
    var obs = new MutationObserver(function () {
      if (obsTimer) return;
      obsTimer = setTimeout(function () {
        obsTimer = null;
        sweepPrices();
        fixCartPrices();
        scrubCheckoutCopy();
        fixReserveCopy();
        fixFaq();
        guideVideoSlot();
        injectPurchasesButton();
        if (readPending() && !overlayEl) { showFloatContinue(); }
      }, 250);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.__OS35 = {
    version: "2026-12-17",
    openCheckout: openCheckout,
    openPurchases: openPurchases,
    renderReceipt: renderReceipt
  };
  init();
})();
