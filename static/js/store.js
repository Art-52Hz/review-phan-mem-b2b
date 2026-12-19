// Checkout cho /store/ (07/12/2026): PayPal JS SDK + Worker aipf-store. Gia co dinh phia may chu.
(function () {
  document.querySelectorAll(".buy-box").forEach(async function (box) {
    var api = box.dataset.storeApi, product = box.dataset.product;
    var slot = box.querySelector(".buy-paypal"), out = box.querySelector(".buy-result");
    var agree = box.querySelector(".buy-agree"), label = box.querySelector(".buy-consent");
    function show(html, cls) { out.hidden = false; out.className = "buy-result " + (cls || ""); out.innerHTML = html; }
    function track(name, extra) { if (window.gtag) gtag("event", name, Object.assign({ item_id: product }, extra || {})); }
    // 15/12: neu Worker/PayPal treo (mang chan, adblock) thi khong de "Loading secure checkout…" mai mai.
    var stuck = setTimeout(function () {
      if (slot.querySelector(".buy-loading")) slot.innerHTML = "<p class=\"buy-loading\">Checkout is taking longer than usual. Reload the page, turn off ad blockers for this site, or email contact@aiprofreelancer.com and we'll send a PayPal invoice.</p>";
    }, 15000);
    try {
      var cfg = await (await fetch(api + "/api/config")).json();
      var p = cfg.products[product];
      if (!cfg.clientId || !p) throw new Error("checkout not ready");
      await new Promise(function (ok, bad) {
        var s = document.createElement("script");
        s.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(cfg.clientId) + "&currency=" + p.currency + "&intent=capture";
        s.onload = ok; s.onerror = bad; document.head.appendChild(s);
      });
      clearTimeout(stuck);
      slot.innerHTML = "";
      paypal.Buttons({
        style: { layout: "vertical", shape: "rect", label: "pay" },
        // 16/12: phai danh dau o dong y (Luat TMDT D.12) moi mo duoc PayPal.
        onInit: function (data, actions) {
          if (!agree.checked) actions.disable();
          agree.addEventListener("change", function () {
            label.classList.remove("need");
            if (agree.checked) { actions.enable(); out.hidden = true; } else actions.disable();
          });
        },
        onClick: function () {
          if (!agree.checked) { label.classList.add("need"); show("Please tick the box above to accept the terms before paying.", "err"); }
        },
        createOrder: async function () {
          track("begin_checkout", { value: Number(p.price), currency: p.currency });
          var r = await fetch(api + "/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product: product }) });
          var d = await r.json(); if (!d.id) throw new Error(d.error || "order failed"); return d.id;
        },
        onApprove: async function (data, actions) {
          show("Confirming your payment…");
          var r = await fetch(api + "/api/orders/" + data.orderID + "/capture", { method: "POST" });
          var d = await r.json();
          if (r.status === 402) return actions.restart();
          if (d.download) {
            track("purchase", { transaction_id: data.orderID, value: Number(p.price), currency: p.currency });
            show("<strong>Payment received. Thank you!</strong><br><a class=\"btn btn-primary\" href=\"" + d.download + "\">Download " + p.name + "</a><br><small>Order " + data.orderID +
              (d.mailed ? " · link also sent to " + d.email.replace(/</g, "") : "") + ". Bookmark this link: it works 20 times for 60 days.</small>", "ok");
          } else {
            show("Your payment could not be confirmed (" + (d.error || "error") + "). If PayPal charged you, email contact@aiprofreelancer.com with order " + data.orderID + ".", "err");
          }
        },
        onError: function () { show("PayPal checkout failed to load or was interrupted. Please try again, or email contact@aiprofreelancer.com.", "err"); }
      }).render(slot);
    } catch (e) {
      clearTimeout(stuck);
      slot.innerHTML = "<p class=\"buy-loading\">The PayPal button didn't load. Reload the page, or turn off your ad blocker for this page. Still stuck? Email contact@aiprofreelancer.com and we'll send a PayPal invoice for the pack.</p>";
    }
    var form = box.querySelector(".buy-recover form");
    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var msg = form.querySelector(".buy-recover-msg"); msg.textContent = "Checking…";
      var r = await fetch(api + "/api/recover", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: form.id.value, email: form.email.value }) });
      var d = await r.json().catch(function () { return {}; });
      if (d.download) { msg.innerHTML = "<a href=\"" + d.download + "\">Download your pack</a>"; }
      else { msg.textContent = "We couldn't match that order and email. Email contact@aiprofreelancer.com and we'll sort it out."; }
    });
  });
})();
