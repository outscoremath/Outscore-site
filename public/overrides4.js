// overrides4.js — Remove the 10% discount top banner (owner ruling, Dec 14, 2026).
// The built bundle renders the banner as the first child of the app root:
// a gold bar reading "Use code OUTSCORE10 for 10% off". This override
// removes that banner only and puts nothing in its place. It changes
// no other copy, prices, or layout.
(function () {
  function removeDiscountBanner() {
    try {
      // The banner is the smallest div whose text is the discount line.
      document.querySelectorAll("div").forEach(function (el) {
        var text = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (text === "Use code OUTSCORE10 for 10% off") el.remove();
      });
      // Fallback for a re-rendered banner: any short div mentioning the code.
      document.querySelectorAll("div").forEach(function (el) {
        var text = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (text.indexOf("OUTSCORE10") !== -1 && text.length < 80) el.remove();
      });
    } catch (err) {}
  }

  function start() {
    removeDiscountBanner();
    try {
      var observer = new MutationObserver(removeDiscountBanner);
      observer.observe(document.documentElement, { childList: true, subtree: true });
    } catch (err) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
