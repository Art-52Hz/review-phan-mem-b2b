/* Uses the site's existing GA setup; sends no referral query, token or link text. */
(function () {
  "use strict";
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!link || typeof window.gtag !== "function") return;
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    if (dnt === "1" || dnt === "yes") return;
    var target;
    try { target = new URL(link.href, window.location.href); } catch (_) { return; }
    if (target.protocol !== "https:" || target.hostname !== window.location.hostname) return;
    if (!/^\/downloads\/[a-z0-9-]+\.(txt|pdf|csv|zip|json)$/.test(target.pathname)) return;
    window.gtag("event", "checklist_download_click", {
      asset_path: target.pathname,
      article_path: window.location.pathname,
      transport_type: "beacon"
    });
  });
  // 23/12/2026: free n8n workflows on GitHub (n8n-watchdog, n8n-safe-runs) count as downloads too
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[href^='https://github.com/Art-52Hz/']") : null;
    if (!link || typeof window.gtag !== "function") return;
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    if (dnt === "1" || dnt === "yes") return;
    window.gtag("event", "free_tool_github_click", { asset_path: new URL(link.href).pathname, article_path: window.location.pathname, transport_type: "beacon" });
  });
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[data-affiliate='true']") : null;
    if (!link) return;
    var dnt = navigator.doNotTrack || window.doNotTrack || navigator.msDoNotTrack;
    if (dnt === "1" || dnt === "yes") return;
    var target;
    try { target = new URL(link.href, window.location.href); } catch (_) { return; }
    if (target.protocol !== "https:" || target.hostname === window.location.hostname) return;
    var programs = {
      "mangools.com": "mangools", "get.murf.ai": "murf",
      "try.elevenlabs.io": "elevenlabs", "get.surfshark.net": "surfshark", "beautifulai.partnerlinks.io": "beautifulai",
      "ultahost.com": "ultahost", "www.hostinger.com": "hostinger",
      "systeme.io": "systeme", "www.tradingview.com": "tradingview",
      "seranking.com": "seranking", "www.forexvps.net": "forexvps", "www.interserver.net": "interserver", "secure.rosehosting.com": "rosehosting", "cyberpanel.net": "cyberpanel", "tnahosting.net": "tnahosting", "go.cloudwm.com": "kamatera", "www.make.com": "make"
    };
    var article = link.getAttribute("data-article");
    // 25/12/2026: nut "See deal" o trang chu nam ngoai .post-content nen truoc day khong duoc dem
    var content = link.closest(".post-content") || link.closest("main");
    if (!programs[target.hostname] || !article || !/^[a-z0-9][a-z0-9-]{0,254}$/.test(article) || !content) return;
    var bounds = content.getBoundingClientRect();
    var ratio = bounds.height > 0 ? (link.getBoundingClientRect().top - bounds.top) / bounds.height : 0;
    var position = ratio < 1 / 3 ? "top" : ratio < 2 / 3 ? "middle" : "bottom";
    // 01/12/2026: dem phia may chu (Cloudflare Worker) - adblock chan GA4 nen GA4 dem thieu; bot khong chay JS nen khong bi dem.
    try {
      var beacon = "https://aipf-clicks.clickcounter.workers.dev/c?p=" + programs[target.hostname] + "&a=" + article + "&pos=" + position;
      if (navigator.sendBeacon) navigator.sendBeacon(beacon);
    } catch (_) {}
    if (typeof window.gtag !== "function") return;
    window.gtag("event", "affiliate_click", {
      program: programs[target.hostname],
      article: article,
      position: position,
      transport_type: "beacon"
    });
    // Microsoft Ads UET (23/11/2026): cung su kien lam muc tieu chuyen doi; chi chay khi the UET da tai.
    if (window.uetq && typeof window.uetq.push === "function") {
      window.uetq.push("event", "affiliate_click", { event_category: programs[target.hostname], event_label: article });
    }
  });
})();
