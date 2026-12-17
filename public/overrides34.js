// public/overrides34.js — Dec 17, 2026 (owner dashboard, Phase 4)
// Analytics beacon: first-party pageviews, clicks, engagement seconds and
// form submits for the owner dashboard, plus the same key clicks mirrored
// to Google Analytics (gtag) once the real Measurement ID is in the site.
//
// Privacy: no personal data is sent. visitor_id is a random id stored in the
// visitor's own browser; labels are the text of the button or link that was
// clicked (never form field values, emails or names). Everything is wrapped
// so a failure here can never break the page.
//
// Checkout funnel: begin_checkout / add_payment_info / purchase are wired in
// Phase 3, when checkout itself exists. Until then the "Reserve Your Spot"
// click is the funnel's first step (it saves the Academy to the cart), and
// the dashboard reads the carts table for the authoritative abandoned-cart
// list.
(function () {
  "use strict";
  try {
    if (window.top !== window.self) return; // do not count iframes
    var VISITOR_KEY = "os_visitor_id";
    var SESSION_KEY = "os_session_id";
    function randHex(n) {
      var s = "";
      var chars = "0123456789abcdef";
      for (var i = 0; i < n; i++) s += chars[Math.floor(Math.random() * 16)];
      return s;
    }
    function getId(key, store) {
      try {
        var v = store.getItem(key);
        if (!v) {
          v = randHex(32);
          store.setItem(key, v);
        }
        return v;
      } catch (e) {
        return "anon-" + randHex(16);
      }
    }
    var visitorId = getId(VISITOR_KEY, window.localStorage);
    var sessionId = getId(SESSION_KEY, window.sessionStorage);
    function send(event, label, value) {
      try {
        var payload = JSON.stringify({
          action: "recordAnalyticsEvent",
          args: {
            visitorId: visitorId,
            sessionId: sessionId,
            event: event,
            path: window.location.pathname || "/",
            label: label || undefined,
            value: value == null ? undefined : value,
          },
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/actions", new Blob([payload], { type: "application/json" }));
          return;
        }
        fetch("/actions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(function () {});
      } catch (e) {
        /* analytics must never break the page */
      }
    }
    function ga(name, params) {
      try {
        if (typeof window.gtag === "function") window.gtag("event", name, params || {});
      } catch (e) {}
    }
    function cleanText(s) {
      return String(s || "").replace(/\s+/g, " ").trim().slice(0, 80);
    }
    // Pageview — once per load.
    function pageview() {
      try {
        send("pageview", cleanText(document.title) || undefined);
      } catch (e) {}
    }
    if (document.readyState === "complete") pageview();
    else window.addEventListener("load", pageview);
    // Clicks on the key elements the owner asked about.
    function gaNameFor(text) {
      if (/assessment/i.test(text)) return "assessment_cta_click";
      if (/reserve your spot/i.test(text)) return "reserve_spot_click";
      if (/try free/i.test(text)) return "try_free_click";
      if (/desmos/i.test(text)) return "desmos_cta_click";
      if (/guide/i.test(text)) return "guide_cta_click";
      if (/(\$49|\$99|\$149|\$199|every month|every three months|every six months|every year)/i.test(text)) return "plan_click";
      if (/checkout|begin checkout/i.test(text)) return "begin_checkout";
      return null;
    }
    document.addEventListener("click", function (e) {
      try {
        var t = e.target && e.target.closest ? e.target.closest("a, button, [role='button'], input[type='submit']") : null;
        if (!t) return;
        var label = cleanText(t.getAttribute("aria-label") || t.textContent || t.value);
        if (!label) return;
        send("click", label);
        var name = gaNameFor(label);
        if (name) ga(name, { label: label });
        // Reserve Your Spot is the closest thing to starting checkout today:
        // it saves the Academy to the cart. The dashboard reads the carts
        // table for the authoritative abandoned-cart list.
        if (/reserve your spot/i.test(label)) ga("begin_checkout", { label: label });
      } catch (err) {}
    }, true);
    // Form submits (waitlist + assessment).
    document.addEventListener("submit", function (e) {
      try {
        var f = e.target;
        var text = cleanText(f.textContent);
        var label = /assessment/i.test(text)
          ? "assessment submit"
          : /reserve|waitlist/i.test(text)
            ? "waitlist submit"
            : cleanText(f.getAttribute("aria-label") || f.id || "form submit");
        send("submit", label);
        if (/assessment/i.test(label)) ga("assessment_submit", { label: label });
        else if (/waitlist/i.test(label)) ga("waitlist_submit", { label: label });
      } catch (err) {}
    }, true);
    // Engagement: 30 seconds per visible interval, plus the tail on hide.
    var lastBeat = Date.now();
    var flushed = false;
    function flushTail() {
      if (flushed) return;
      flushed = true;
      var secs = Math.round((Date.now() - lastBeat) / 1000);
      if (secs > 0 && secs <= 90) send("engagement", undefined, secs);
    }
    setInterval(function () {
      try {
        if (document.visibilityState === "visible") {
          send("engagement", undefined, 30);
          lastBeat = Date.now();
          flushed = false;
        }
      } catch (err) {}
    }, 30000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flushTail();
      else {
        lastBeat = Date.now();
        flushed = false;
      }
    });
    window.addEventListener("pagehide", flushTail);
  } catch (err) {
    /* never break the page */
  }
})();
