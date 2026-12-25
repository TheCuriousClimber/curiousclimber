/* =====================================================================
   Site-wide behaviour: mobile nav, footer year, Gumroad checkout
   ---------------------------------------------------------------------
   GOING LIVE WITH PAYMENTS (Gumroad):
   1. Create a Gumroad account and note your subdomain, e.g. if your page is
      https://thecuriousclimber.gumroad.com then your user is "thecuriousclimber".
   2. Create one Gumroad product per item below and copy its permalink
      (the bit after /l/ in the product URL, e.g. gumroad.com/l/contact-strength
      → "contact-strength").
   3. Fill in GUMROAD_USER and the permalinks in GUMROAD_PRODUCTS.
   Any product left as "" keeps the demo checkout modal (nothing is charged),
   so you can go live one product at a time. See GUMROAD-SETUP.md for details.
   ===================================================================== */
(function () {
  "use strict";

  /* relative prefix to reach /legal/ from any page depth (root, /articles/, /legal/) */
  var LEGAL = /\/(articles|legal)\//.test(location.pathname) ? "../" : "";

  // >>> THE ONLY LINE YOU MUST EDIT TO GO LIVE <<<
  // Set this to your Gumroad subdomain. While it's "" the whole site stays in
  // safe demo mode (nothing is charged), no matter what's in GUMROAD_PRODUCTS.
  var GUMROAD_USER = "thecuriousclimber"; // LIVE — real Gumroad checkout. Set back to "" to return to safe demo mode.

  // Permalinks are pre-filled to match each product key. Create your Gumroad
  // products using these exact permalinks (see GUMROAD-SETUP.md) and they light
  // up automatically once GUMROAD_USER is set. Change a value here only if your
  // Gumroad permalink differs; set a value back to "" to keep that one in demo.
  // Only two verified, deliverable-backed products carry live checkout. Every
  // other former product was a "ghost" (no compiled deliverable) and its
  // checkout has been removed from the site. Do not re-add a slug here unless a
  // real deliverable exists for it.
  var GUMROAD_PRODUCTS = {
    // --- $39 CAD flagship (delivered via Gumroad; source in products/contact-strength) ---
    "contact-strength":  "contact-strength",
    // --- $0 lead magnet (delivers downloads/finger-loading-readiness-screen.pdf) ---
    "readiness-screen":  "readiness-screen"
  };
  /* ------------------------------------------------------------------ */

  /* ---- Visitor stats (Cloudflare Web Analytics: free, no cookies) ----
     OFF until a site token is pasted below. To turn it on: create a free
     Cloudflare account → Web Analytics → add thecuriousclimber.github.io →
     copy only the token from the snippet it shows. The token is not a secret;
     it is visible in every visitor's page source. */
  var CF_ANALYTICS_TOKEN = "";
  if (CF_ANALYTICS_TOKEN && location.hostname === "thecuriousclimber.github.io") {
    var cf = document.createElement("script");
    cf.type = "module";
    cf.src = "https://static.cloudflareinsights.com/beacon.min.js?token=" + encodeURIComponent(CF_ANALYTICS_TOKEN);
    document.head.appendChild(cf);
  }

  function gumroadUrl(permalink) {
    return "https://" + GUMROAD_USER + ".gumroad.com/l/" + permalink + "?wanted=true";
  }

  /* ---- Mobile nav toggle ---- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () { links.classList.toggle("open"); });
  }

  /* ---- Footer year ---- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* footer legal links — injected on every page so the legal pages are always reachable */
  var fbar = document.querySelector(".footer-bottom");
  if (fbar) {
    var legalSpan = document.createElement("span");
    legalSpan.innerHTML =
      '<a href="' + LEGAL + 'legal/terms.html">Terms</a> · ' +
      '<a href="' + LEGAL + 'legal/privacy.html">Privacy</a> · ' +
      '<a href="' + LEGAL + 'legal/disclaimer.html">Health Disclaimer</a> · ' +
      '<a href="' + LEGAL + 'legal/par-q.html">Readiness (PAR-Q)</a>';
    fbar.appendChild(legalSpan);
  }

  /* ---- Wire up configured Gumroad buttons ----
     For each [data-product] whose key has a permalink AND GUMROAD_USER is set,
     turn the button into a real Gumroad checkout link (overlay when gumroad.js
     loads, otherwise a normal link to the hosted checkout — either way it works).
     Buttons left unconfigured fall through to the demo modal below. */
  var gumroadScriptAdded = false;
  function wireGumroad() {
    if (!GUMROAD_USER) return false;
    var any = false;
    var btns = document.querySelectorAll("[data-product]:not(.gumroad-button)");
    for (var i = 0; i < btns.length; i++) {
      var el = btns[i];
      var key = el.getAttribute("data-product");
      var permalink = GUMROAD_PRODUCTS[key];
      if (!permalink) continue;               // keep demo modal for this one
      el.setAttribute("href", gumroadUrl(permalink));
      el.classList.add("gumroad-button");
      el.removeAttribute("data-buy");          // opt out of the demo handler
      any = true;
    }
    if (any && !gumroadScriptAdded) {
      gumroadScriptAdded = true;
      var s = document.createElement("script");
      s.src = "https://gumroad.com/js/gumroad.js";
      s.async = true;
      document.body.appendChild(s);           // enhances .gumroad-button links
    }
    return any;
  }
  wireGumroad();
  /* expose so dynamically-rendered buttons (e.g. the Performance builder) can
     be wired after they're inserted */
  window.KOC = { wireGumroad: wireGumroad };

  /* ---- Demo checkout modal (fallback when Gumroad isn't configured) ---- */
  function buildModal() {
    var overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true">' +
      '<button class="close" aria-label="Close">&times;</button>' +
      '<h3 id="modal-title">Checkout</h3>' +
      '<p id="modal-body" class="muted"></p>' +
      '<div class="mt-3"><button class="btn btn-primary btn-block" id="modal-confirm">Continue to secure checkout</button></div>' +
      '<p class="muted mt-2" style="font-size:.78rem">By continuing you agree to our <a href="' + LEGAL + 'legal/terms.html">Terms</a>, <a href="' + LEGAL + 'legal/privacy.html">Privacy Policy</a> and <a href="' + LEGAL + 'legal/disclaimer.html">Health &amp; Fitness Disclaimer</a>.</p>' +
      '<p class="muted mt-2" style="font-size:.8rem">Demo build — no card is charged. Add your Gumroad links in <code>assets/js/site.js</code> to go live.</p>' +
      "</div>";
    document.body.appendChild(overlay);
    function close() { overlay.classList.remove("open"); }
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay || e.target.classList.contains("close")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
    return overlay;
  }

  var modal = null;
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-buy]");
    if (!el) return;
    e.preventDefault();
    if (!modal) modal = buildModal();
    var name = el.getAttribute("data-buy") || "this item";
    var price = el.getAttribute("data-price") || "";
    modal.querySelector("#modal-title").textContent = name;
    modal.querySelector("#modal-body").textContent =
      "You're purchasing “" + name + "”" + (price ? " for " + price : "") +
      ". After payment you'll get instant access / confirmation by email.";
    var confirm = modal.querySelector("#modal-confirm");
    confirm.textContent = price ? "Pay " + price + " securely" : "Continue to secure checkout";
    modal.classList.add("open");
  });
})();
