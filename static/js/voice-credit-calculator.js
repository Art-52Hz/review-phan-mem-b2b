(function () {
  // elevenlabs.io/pricing, checked 2026-12-17. extra = USD per extra minute (about 1,000 credits).
  var PLANS = [
    { name: "Free", price: 0, credits: 10000, extra: null },
    { name: "Starter", price: 6, credits: 30000, extra: 0.20 },
    { name: "Creator", price: 22, credits: 121000, extra: 0.18 },
    { name: "Pro", price: 99, credits: 600000, extra: 0.17 },
    { name: "Scale", price: 299, credits: 1800000, extra: 0.17 },
    { name: "Business", price: 990, credits: 6000000, extra: 0.17 }
  ];
  function el(id) { return document.getElementById("vcc-" + id); }
  function num(id) { var n = parseFloat(el(id).value); return isFinite(n) && n > 0 ? n : 0; }
  function int(n) { return Math.round(n).toLocaleString("en-US"); }
  function usd(n) { return "$" + n.toFixed(2); }
  function cost(p, credits) {
    var over = Math.max(0, credits - p.credits);
    if (!over) return p.price;
    if (p.extra === null) return null;
    return p.price + Math.max(5, over / 1000 * p.extra);
  }
  function calc() {
    var status = el("status"), out = el("results");
    var chars = num("chars"), jobs = num("jobs"), commercial = el("use").value === "yes";
    if (!chars || !jobs) { status.textContent = "Enter a script or a character count, and at least one script a month."; out.innerHTML = ""; return; }
    var perJob = chars * num("model") * (1 + num("retake") / 100), credits = Math.ceil(perJob * jobs);
    var rows = PLANS.filter(function (p) { return !(commercial && p.name === "Free"); })
      .map(function (p) { return { p: p, c: cost(p, credits) }; })
      .filter(function (r) { return r.c !== null; });
    var best = rows.reduce(function (a, b) { return b.c < a.c ? b : a; });
    status.textContent = "";
    out.innerHTML =
      '<div class="vps-card"><strong>Cheapest plan for this month: ' + best.p.name + '</strong>' +
      '<p style="font-size:2rem;font-weight:700;margin:.2em 0">' + usd(best.c) + '/month</p>' +
      '<p>' + int(credits) + ' credits a month, ' + int(perJob) + ' per script including retakes.</p>' +
      '<p>About ' + (chars / 1000).toFixed(1) + ' minutes of finished audio per script, ' + usd(best.c / jobs) + ' each.</p></div>' +
      '<div class="vps-card"><strong>Other plans at the same volume</strong><ul>' +
      rows.filter(function (r) { return r !== best; }).slice(0, 4).map(function (r) {
        return "<li>" + r.p.name + ": " + usd(r.c) + (credits > r.p.credits ? " (" + usd(r.p.price) + " + top-up)" : "") + "</li>";
      }).join("") + "</ul></div>";
  }
  function init() {
    if (!el("script")) return;
    el("script").addEventListener("input", function () {
      var n = el("script").value.length;
      if (n) el("chars").value = n;
      calc();
    });
    ["chars", "jobs", "retake", "model", "use"].forEach(function (id) { el(id).addEventListener("input", calc); });
    calc();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
