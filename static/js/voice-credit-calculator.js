(function () {
  // elevenlabs.io/pricing, checked 2026-12-23 (extra rates 2026-12-19). extra = USD per extra minute (about 1,000 credits).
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
      '<p>About ' + (chars / 750).toFixed(1) + ' minutes of finished audio per script, ' + usd(best.c / jobs) + ' each.</p>' +
      // Next step after the result (28/12/2026). Affiliate link, disclosed at the top of the page.
      '<p><strong>Next step:</strong> ' + (best.p.name === "Free"
        ? 'Free covers this volume, but it has no commercial license. Voice one real script there first.'
        : 'Voice one real script on the Free plan (10,000 credits) to check your own numbers, then choose ' + best.p.name + '.') +
      ' <a href="https://try.elevenlabs.io/01vzwhie5ubt?sid=voice-calc-result" rel="sponsored nofollow noopener noreferrer" data-affiliate="true" data-article="voice-calc-result">Open ElevenLabs plans (affiliate link)</a></p></div>' +
      '<div class="vps-card"><strong>Other plans at the same volume</strong><ul>' +
      rows.filter(function (r) { return r !== best; }).slice(0, 4).map(function (r) {
        return "<li>" + r.p.name + ": " + usd(r.c) + (credits > r.p.credits ? " (" + usd(r.p.price) + " + top-up)" : "") + "</li>";
      }).join("") + "</ul></div>";
  }
  // Free pronunciation preflight (22/12/2026): flags words text-to-speech often misreads. Heuristic, no audio is generated.
  var KNOWN = ["worcester","leicester","gloucester","edinburgh","greenwich","siobhan","saoirse","niamh","aoife","joaquin","xochitl","dziedzic",
    "nguyen","quinoa","epitome","hyperbole","gif","nginx","kubectl","linux","porsche","hermes","van gogh","giannis","sean","segue","colonel",
    "zhang","xiaomi","huawei","tsinghua","qiu","cuong","phuong"];
  function flags(text) {
    var out = { names: {}, acr: {}, nums: {}, mixed: {}, sym: {} }, m, re;
    text.replace(/https?:\/\/\S+|\S+@\S+\.\S+/g, function (u) { out.sym[u] = "a web or email address: write it the way it should be said"; return " "; })
      .split(/\s+/).forEach(function (raw) {
        var w = raw.replace(/^[^\p{L}\p{N}$€£]+|[^\p{L}\p{N}%]+$/gu, ""), lw = w.toLowerCase();
        if (!w) return;
        if (KNOWN.indexOf(lw) > -1 || /[^\x00-\x7F]/.test(w) && /\p{L}/u.test(w)) out.names[w] = 1;
        else if (/^[A-Z][a-z]+$/.test(w) && /(dz|szcz|cz[^h]|^x[aeiou]|^zh|^q[^u]|aoi|ao[^r]|bh|mh|dh[^a]|ij|uy|ngu|tl$|^nh)/i.test(w)) out.names[w] = 1;
        else if (/^[A-Z]{2,6}s?$/.test(w)) out.acr[w] = 1;
        else if (/\d/.test(w) && /[A-Za-z]/.test(w)) out.mixed[w] = 1;
        else if (/[$€£%]|\d[\/:\-–]\d|\d,\d{3}|\d\.\d/.test(w)) out.nums[w] = 1;
        else if (/[&@#\/]/.test(w)) out.sym[w] = "a symbol that can be read aloud or skipped";
      });
    return out;
  }
  function preflight() {
    var box = el("words"); if (!box) return;
    var text = el("script").value, f = flags(text), groups = [
      ["names", "Names and foreign words", "Respell them the way they sound (Siobhan &rarr; Shiv-awn) or add them once to a pronunciation dictionary. In our test, respelling five names added 3 credits and inline IPA added 11."],
      ["acr", "Abbreviations", "Decide letters or word: write N.A.S.A. or Nasa, S-Q-L or sequel."],
      ["nums", "Numbers, prices and dates", "Write them as words where it matters: $1.5k &rarr; fifteen hundred dollars, 3/4 &rarr; three quarters or March fourth."],
      ["mixed", "Letters mixed with numbers", "Product names like GPT-4o or n8n are often spelled out letter by letter. Write how you say it."],
      ["sym", "Symbols and addresses", ""]];
    if (!text.trim()) { box.innerHTML = ""; return; }
    var total = 0, html = groups.map(function (g) {
      var keys = Object.keys(f[g[0]]); total += keys.length; if (!keys.length) return "";
      return "<li><strong>" + g[1] + " (" + keys.length + "):</strong> " + keys.slice(0, 12).map(function (k) { return "<code>" + k.replace(/</g, "&lt;") + "</code>"; }).join(", ") +
        (keys.length > 12 ? " &hellip;" : "") + (g[2] ? "<br><span style=\"opacity:.8\">" + g[2] + "</span>" : "") + "</li>";
    }).join("");
    box.innerHTML = '<div class="vps-card"><strong>' + (total ? "Check these " + total + " words before you render" : "No risky words found") + '</strong>' +
      (total ? "<ul>" + html + "</ul><p style=\"opacity:.8\">Render just the sentences that contain them first. A retake of one sentence costs a few hundred credits; a retake of the whole script costs all of it again.</p>" :
      "<p>Still listen to the first render: this check catches common traps, not every word.</p>") + "</div>";
  }
  function init() {
    if (!el("script")) return;
    el("script").addEventListener("input", function () {
      var n = el("script").value.length;
      if (n) el("chars").value = n;
      calc(); preflight();
    });
    ["chars", "jobs", "retake", "model", "use"].forEach(function (id) { el(id).addEventListener("input", calc); });
    calc();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
