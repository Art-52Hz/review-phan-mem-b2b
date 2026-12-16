(function () {
  // n8n.io/pricing checked 2026-12-03; hostinger.com/vps-hosting checked 2026-12-16.
  var CLOUD = [
    { name: "Starter", execs: 2500, annual: 20, monthly: 24 },
    { name: "Pro", execs: 10000, annual: 50, monthly: 60 }
  ];
  var VPS = {
    kvm1: { name: "Hostinger KVM 1", intro: 6.49, renew: 11.99 },
    kvm2: { name: "Hostinger KVM 2", intro: 8.99, renew: 14.99 },
    kvm4: { name: "Hostinger KVM 4", intro: 12.99, renew: 28.99 }
  };
  var TERM = 24;

  function $(id) { return document.getElementById(id); }
  function num(id) { var v = parseFloat($(id).value); return isFinite(v) && v >= 0 ? v : 0; }
  function usd(v) { return "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function card(title, rows, foot) {
    var dl = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
    return '<div class="vps-card"><h3>' + title + "</h3><dl>" + dl + "</dl>" + (foot ? "<p>" + foot + "</p>" : "") + "</div>";
  }

  function render() {
    var execs = num("n8n-exec"), bill = $("n8n-bill").value, months = parseInt($("n8n-months").value, 10);
    var fx = num("n8n-fx") || 1, hours = num("n8n-hours"), rate = num("n8n-rate");
    var v = VPS[$("n8n-vps").value];

    // Self-hosted: intro price for the first 24 months, renewal after that. Each 24-month term is paid upfront.
    var introMonths = Math.min(months, TERM), renewMonths = Math.max(0, months - TERM);
    var hosting = v.intro * introMonths + v.renew * renewMonths;
    var upkeep = hours * rate * months;
    var selfTotal = hosting + upkeep;
    var cash = v.intro * TERM + (renewMonths > 0 ? v.renew * TERM : 0);
    var html = card(v.name + " + n8n Community Edition", [
      ["Hosting over " + months + " months", usd(hosting)],
      ["Your upkeep (" + hours + " h/mo x " + usd(rate) + ")", usd(upkeep)],
      ["Total", usd(selfTotal)],
      ["Paid upfront by month " + (renewMonths > 0 ? 25 : 1), usd(cash)]
    ], "No execution cap from a plan; the limit is the server's CPU and RAM.");

    var plan = null;
    for (var i = 0; i < CLOUD.length; i++) { if (execs <= CLOUD[i].execs) { plan = CLOUD[i]; break; } }
    var status;
    if (!plan) {
      html += card("n8n Cloud", [["Executions needed", execs.toLocaleString("en-US")], ["Listed Cloud plan", "None above 10,000"]],
        "n8n lists Business (40,000 executions) as self-hosted only and Enterprise as contact sales. Self-hosting is the priced option here.");
      status = "Above 10,000 executions a month, no listed n8n Cloud plan fits; self-hosting costs " + usd(selfTotal) + " over " + months + " months.";
    } else {
      var eur = bill === "annual" ? plan.annual : plan.monthly;
      var cloudTotal = eur * fx * months;
      html += card("n8n Cloud " + plan.name, [
        ["Plan limit", plan.execs.toLocaleString("en-US") + " executions/mo"],
        ["Price", "EUR " + eur + "/mo (" + usd(eur * fx) + ")"],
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

  ["n8n-exec", "n8n-bill", "n8n-months", "n8n-vps", "n8n-hours", "n8n-rate", "n8n-fx"].forEach(function (id) {
    $(id).addEventListener("input", render);
    $(id).addEventListener("change", render);
  });
  render();
})();
