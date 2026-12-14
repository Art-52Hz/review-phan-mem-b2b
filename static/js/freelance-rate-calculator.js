(function () {
  var ids = ["income", "costs", "tax", "weeks", "hours"];
  function val(id) { var n = parseFloat(document.getElementById("frc-" + id).value); return isNaN(n) ? 0 : n; }
  function usd(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function calc() {
    var out = document.getElementById("frc-results"), status = document.getElementById("frc-status");
    if (!out) return;
    var tax = Math.min(Math.max(val("tax"), 0), 90) / 100;
    var gross = (val("income") + val("costs")) / (1 - tax);
    var hours = val("weeks") * val("hours");
    if (hours <= 0) { status.textContent = "Enter weeks and billable hours above zero."; out.innerHTML = ""; return; }
    var rate = gross / hours;
    status.textContent = "";
    out.innerHTML =
      '<div class="vps-card"><strong>Minimum hourly rate</strong><p style="font-size:2rem;font-weight:700;margin:.2em 0">' + usd(rate) + '/hour</p>' +
      '<p>Day rate (8 billable hours): ' + usd(rate * 8) + '</p>' +
      '<p>Revenue needed: ' + usd(gross) + ' a year across ' + Math.round(hours).toLocaleString("en-US") + ' billable hours.</p></div>';
  }
  ids.forEach(function (id) { var el = document.getElementById("frc-" + id); if (el) el.addEventListener("input", calc); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", calc); else calc();
})();
