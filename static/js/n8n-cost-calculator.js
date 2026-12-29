(function () {
  // n8n.io/pricing checked 2026-12-29 (same numbers in USD for US visitors and EUR elsewhere).
  var CLOUD = [
    { name: "Starter", execs: 2500, annual: 20, monthly: 24 },
    { name: "Pro", execs: 10000, annual: 50, monthly: 60 }
  ];
  // term = months paid upfront (1 = billed monthly, no contract). upfront = what the provider charges at checkout.
  // Hostinger and UltaHost: official pages, 24-month term, checked 2026-12-29. Kamatera: kamatera.com/pricing preset plans, checked 2026-12-29.
  var VPS = {
    kvm1: { name: "Hostinger KVM 1", spec: "1 vCPU, 4 GB", intro: 6.49, renew: 11.99, term: 24, upfront: 155.76 },
    kvm2: { name: "Hostinger KVM 2", spec: "2 vCPU, 8 GB", intro: 8.99, renew: 14.99, term: 24, upfront: 215.76 },
    kvm4: { name: "Hostinger KVM 4", spec: "4 vCPU, 16 GB", intro: 12.99, renew: 28.99, term: 24, upfront: 311.76 },
    ultabus: { name: "UltaHost VPS Business", spec: "2 cores, 2 GB, managed", intro: 9.78, renew: 9.78, term: 24, upfront: 234.69,
      aff: "https://ultahost.com/vps-hosting#art52hz", brand: "UltaHost" },
    ultapro: { name: "UltaHost VPS Professional", spec: "3 cores, 4 GB, managed", intro: 15.87, renew: 15.87, term: 24, upfront: 380.89,
      aff: "https://ultahost.com/vps-hosting#art52hz", brand: "UltaHost" },
    kama2: { name: "Kamatera Standard", spec: "2 vCPU, 2 GB", intro: 25, renew: 25, term: 1, upfront: 25,
      aff: "https://go.cloudwm.com/visit/?bta=37743&brand=kamatera", brand: "Kamatera" },
    kama4: { name: "Kamatera Pro", spec: "2 vCPU, 4 GB", intro: 39, renew: 39, term: 1, upfront: 39,
      aff: "https://go.cloudwm.com/visit/?bta=37743&brand=kamatera", brand: "Kamatera" }
  };

  function $(id) { return document.getElementById(id); }
  function num(id) { var v = parseFloat($(id).value); return isFinite(v) && v >= 0 ? v : 0; }
  function usd(v) { return "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function card(title, rows, foot) {
    var dl = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
    return '<div class="vps-card"><p class="vps-card-h">' + title + "</p><dl>" + dl + "</dl>" + (foot ? "<p>" + foot + "</p>" : "") + "</div>";
  }

  function render() {
    var execs = num("n8n-exec"), bill = $("n8n-bill").value, months = parseInt($("n8n-months").value, 10);
    var hours = num("n8n-hours"), rate = num("n8n-rate");

    // Self-hosted: intro price for the first term, renewal after that. Long terms are paid upfront; term 1 is billed monthly.
    var key = $("n8n-vps").value, v = VPS[key];
    var introMonths = Math.min(months, v.term), renewMonths = Math.max(0, months - v.term);
    var hosting = v.intro * introMonths + v.renew * renewMonths;
    var upkeep = hours * rate * months;
    var selfTotal = hosting + upkeep;
    var payRow = v.term === 1
      ? ["Billed each month, no contract", usd(v.upfront)]
      : ["Paid upfront at checkout (" + v.term + " months)", usd(v.upfront)];
    var foot = "No execution cap from a plan; the limit is the server's CPU and RAM.";
    if (v.term > 1 && renewMonths > 0) foot += " A renewal of " + usd(v.renew * v.term) + " for the next " + v.term + " months is due in month " + (v.term + 1) + ".";
    if (v.aff) foot += ' <a href="' + v.aff + '" rel="sponsored nofollow noopener noreferrer" data-affiliate="true" data-article="n8n-cost-' + key + '">See this plan on ' + v.brand + "</a> (affiliate link).";
    var html = card(v.name + " (" + v.spec + ") + n8n Community Edition", [
      ["Hosting over " + months + " months", usd(hosting)],
      ["Your upkeep (" + hours + " h/mo x " + usd(rate) + ")", usd(upkeep)],
      ["Total", usd(selfTotal)],
      payRow
    ], foot);

    var plan = null;
    for (var i = 0; i < CLOUD.length; i++) { if (execs <= CLOUD[i].execs) { plan = CLOUD[i]; break; } }
    var status;
    if (!plan) {
      html += card("n8n Cloud", [["Executions needed", execs.toLocaleString("en-US")], ["Listed Cloud plan", "None above 10,000"]],
        "n8n lists Business (40,000 executions) as self-hosted only and Enterprise as contact sales. Self-hosting is the priced option here.");
      status = "Above 10,000 executions a month, no listed n8n Cloud plan fits; self-hosting costs " + usd(selfTotal) + " over " + months + " months.";
    } else {
      var price = bill === "annual" ? plan.annual : plan.monthly;
      var cloudTotal = price * months;
      html += card("n8n Cloud " + plan.name, [
        ["Plan limit", plan.execs.toLocaleString("en-US") + " executions/mo"],
        ["Price", "$" + price + "/mo"],
        ["Total over " + months + " months", usd(cloudTotal)],
        ["Your upkeep", "Handled by n8n"]
      ], bill === "annual" ? "Annual billing is paid per year in advance." : "Monthly billing, cancel any month.");
      var diff = cloudTotal - selfTotal;
      status = diff > 0
        ? "Self-hosting on " + v.name + " is " + usd(diff) + " cheaper over " + months + " months, counting your upkeep time."
        : "n8n Cloud " + plan.name + " is " + usd(-diff) + " cheaper over " + months + " months once your upkeep time is counted.";
    }
    $("n8n-results").innerHTML = html;
    $("n8n-status").textContent = status;
  }

  ["n8n-exec", "n8n-bill", "n8n-months", "n8n-vps", "n8n-hours", "n8n-rate"].forEach(function (id) {
    $(id).addEventListener("input", render);
    $(id).addEventListener("change", render);
  });
  render();
})();
