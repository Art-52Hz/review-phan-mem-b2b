---
title: "TradingView Webhook Alerts to a VPS Bot (2026): Plan Needed, Setup and Monthly Cost"
date: 2026-10-29
lastmod: 2027-01-02
slug: "tradingview-webhook-alerts-bot-vps-2026"
summary: "How to receive TradingView webhook alerts on your own VPS: the plan you need, TradingView's port, timeout and 2FA rules, a minimal receiver, and what the setup costs per month."
draft: false
description: "Send TradingView webhook alerts to a bot on your own VPS. Plan needed (Essential+), ports 80/443 only, 3-second timeout, a minimal receiver and monthly cost."
keywords: ["tradingview webhook", "tradingview webhook vps", "tradingview alerts to bot", "tradingview webhook setup"]
categories: ["Trading Tools"]
tags: ["tradingview", "vps", "trading", "alerts"]
toc: true
cover:
  image: "/images/thumbs/tradingview-webhook-alerts-bot-vps-2026.webp"
  alt: "TradingView Webhook Alerts to a VPS Bot: aiprofreelancer.com guide cover"
  relative: false
---

**For a self-hosted TradingView webhook receiver, start with Essential, enable 2FA, and use an always-on Linux VPS with HTTPS on port 443.** TradingView Essential costs $155.40 for the first 12 months on annual billing (renewals are at TradingView's regular rate); Hostinger KVM 1 adds a $155.76 upfront 24-month commitment, so the first checkout is $311.16 before tax. A webhook sends a message to your endpoint; your own code or a separate execution service decides what to do with it.

**[Choose a TradingView subscription](https://www.tradingview.com/?aff_id=1173587)** · **[Compare Hostinger VPS plans](https://www.hostinger.com/vps-hosting)**

*Affiliate disclosure: the TradingView link above is a referral link. We may earn a commission if you subscribe, at no extra cost to you. [Read our disclosure](/affiliate-disclosure/).*

## Which one should you pick?

{{< picks title="Which one should you pick?" checked="Jan 1, 2027" >}}
{{% pick label="Choose Essential if" name="TradingView Essential" price="$155.40 for 12 months" renew="Renews at TradingView's regular rate; amount not published" note="Annual billing at $12.95/mo; tax may apply" %}}You need webhook alerts and fit within 20 price alerts and 20 technical alerts. [Choose a TradingView subscription](https://www.tradingview.com/?aff_id=1173587).{{% /pick %}}
{{% pick label="Choose a small Linux VPS if" name="Hostinger KVM 1" price="$155.76 for 24 months" renew="$11.99/mo for a 24-month term" note="Billed upfront; Linux needs no Windows license" %}}You want to receive alerts on your own server and can maintain a Linux service. [Compare Hostinger VPS plans](https://www.hostinger.com/vps-hosting).{{% /pick %}}
{{% pick label="Choose hourly billing if" name="Kamatera cloud server" price="From $4/mo (Type A, 1 vCPU, 1 GB)" renew="Monthly, or hourly billed by the minute; no long-term contract" note="Calculator price checked Jan 1, 2027; Type A has no guaranteed resources; extra disk and traffic add to it" %}}You would rather not pay 24 months upfront, or you want to test a receiver for a few weeks first. Kamatera's 30-day free trial covers one server worth up to $100 (card required); you are charged after 30 days unless you terminate the server. Size the server for your own bot code, then [price a Kamatera server](https://go.cloudwm.com/visit/?bta=37743&brand=kamatera "affiliate") (affiliate link).{{% /pick %}}
{{% pick label="Choose a hosted webhook service if" name="A managed receiver" price="Check provider quote" renew="Check provider quote" note="No VPS administration" %}}You do not want to patch a server or manage process restarts. Compare the provider's per-alert limits, retry policy, broker support and total subscription cost before connecting a live account.{{% /pick %}}
{{% pick label="Keep alerts on TradingView if" name="App, email or push alerts" price="$0 on Basic" renew="$0" note="No VPS or webhook receiver" %}}You only need a notification to review manually; a server is unnecessary for that workflow.{{% /pick %}}
{{< /picks >}}

## What the webhook needs

TradingView sends an HTTP POST to the URL saved in an alert. A valid JSON message is sent as `application/json`; other message text is sent as `text/plain`. Webhooks require 2FA. TradingView accepts ports 80 and 443, cancels a request if the remote server takes over three seconds, and does not currently support IPv6. It also warns that delivery can occasionally fail, so check the alert log's Webhook status. These details are from the [official webhook setup instructions](https://www.tradingview.com/support/solutions/43000529348-how-to-configure-webhook-alerts/?aff_id=1173587), checked Nov 29, 2026.

The official [TradingView plan page](https://www.tradingview.com/pricing/?aff_id=1173587), checked January 1, 2027, lists Essential at 20 price alerts and 20 technical alerts. The webhook setup is an alert action; the plan's alert limits, rather than a separate VPS license, set how many active alerts fit. For plan limits by workload, see [TradingView plans explained](/posts/tradingview-plans-explained-2026/).

## Real cost for 12, 24 and 36 months

This model uses today's US public prices, before tax, and assumes Hostinger's listed renewal rate stays unchanged. The official [plan pricing](https://www.tradingview.com/pricing/?aff_id=1173587), checked January 1, 2027, shows Essential at $12.95 per month billed annually, or $155.40 for 12 months at the current annual price. TradingView says discounts apply to the first 12 months only and annual subscriptions renew at a regular rate ([renewal note](https://www.tradingview.com/support/solutions/43000473377-i-got-charged-without-receiving-a-second-year-discount/?aff_id=1173587), checked January 1, 2027), but it does not publish that rate in dollars. So the table shows TradingView renewals as a count, not a dollar figure. The $24 saving on the pricing page is measured against paying monthly ($179.40 a year), not against the renewal price. Hostinger's [KVM 1 plan card](https://www.hostinger.com/vps-hosting), checked January 1, 2027, says $155.76 today for 24 months, then $11.99 per month for another 24-month term.

| Horizon | TradingView paid invoices | VPS paid invoices | Total cash paid by that point | What it covers |
|---|---:|---:|---:|---|
| 12 months | $155.40 | $155.76 | **$311.16** | VPS is prepaid for 24 months |
| 24 months | $155.40 + 1 renewal | $155.76 | **$311.16 + 1 TradingView renewal** | First annual bill plus one renewal at the regular rate; original VPS term still active |
| 36 months | $155.40 + 2 renewals | $443.52 | **$598.92 + 2 TradingView renewals** | First annual bill plus two renewals; VPS renews for another 24 months at month 25 |

The 36-month cash figure includes a full 24-month VPS renewal invoice paid at month 25, so it prepays months 37-48. Of that VPS invoice, $143.88 is the 12-month share through month 36; the other half covers months 37-48. For the VPS alone, the cost attributable to the first 36 months is therefore $299.64, while **$443.52 is the VPS cash actually paid by month 36**; add TradingView's first payment and two renewals on top. This distinction matters because a one-year webhook project still requires the VPS 24-month commitment at the quoted price.

Linux is the chosen operating system, so there is no Windows license in this estimate. A domain is optional if you already have one; TLS certificates can be issued by Caddy at no charge. Tax can be added depending on location, and prices can change; confirm both renewal amounts and the payment period shown at checkout. For other server sizes, see the [VPS cost calculator](/tools/vps-cost-calculator/).

## Setup a receiver without holding up the alert

1. Enable 2FA in TradingView. Its [2FA guide](https://www.tradingview.com/support/solutions/43000572460-how-to-configure-2fa/?aff_id=1173587), checked Nov 29, recommends keeping backup codes safely.
2. Point a DNS A record such as `bot.example.com` to the VPS IPv4 address.
3. Put a reverse proxy on HTTPS port 443. [Caddy's reverse proxy quick start](https://caddyserver.com/docs/quick-starts/reverse-proxy) documents automatic certificate handling.
4. Receive the POST, validate it, write it to a durable queue or log, then return promptly. TradingView's three-second limit is for the response, not for your downstream broker work.
5. Send only the fields your receiver needs. TradingView says not to put passwords or login credentials in a webhook body. Treat a shared secret as an additional filter, not as proof that the request came from TradingView.
6. Check the alert's Webhook status and your server log after a test. Design for a missed or duplicate delivery: persist an event identifier or deduplication key and require separate safeguards before any order can be submitted.

For example, set the alert message to JSON that matches the receiver's expected keys:

```json
{"secret":"long-random-value","symbol":"{{ticker}}","price":"{{close}}","action":"notify"}
```

A minimal Flask receiver can acknowledge quickly and hand off later work. Keep the process supervised by systemd or another service manager and store secrets in environment configuration, not in source control.

```python
import os
import queue
import threading
from flask import Flask, request, abort

app = Flask(__name__)
jobs = queue.Queue()
SECRET = os.environ["HOOK_SECRET"]

@app.post("/hook")
def hook():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or data.get("secret") != SECRET:
        abort(403)
    jobs.put(data)
    return "", 204

def worker():
    while True:
        event = jobs.get()
        # Validate and route the event in your own downstream code.
        print("received", event.get("symbol"), event.get("action"))

threading.Thread(target=worker, daemon=True).start()
app.run(host="127.0.0.1", port=8000)
```

This in-memory queue is only a small example; it loses pending events on a process restart. Use a durable queue and idempotent handling for a real receiver. A TradingView alert does not itself place an order; the external service or code would do that. See [VPS options for trading bots](/posts/best-vps-for-crypto-trading-bots-2026/) if your server will also run heavier bot workloads.

## FAQ

### Does Essential include webhook alerts?

Essential lists 20 price alerts and 20 technical alerts, and TradingView's webhook setup uses the alert's Webhook URL action. A user asked this same Essential-plan question in [r/TradingView](https://www.reddit.com/r/TradingView/comments/1rz4bab/essential_plan_and_webhook/); verify the Webhook URL option appears in your account before relying on a subscription purchase.

### Can I run TradingView webhooks on the free plan?

The free Basic plan does not list webhook alert capacity. If you need outbound webhook alerts, budget for a paid plan and enable 2FA; the official setup instructions require 2FA.

### Why does my webhook say delivery failed?

Check that the URL is reachable on port 80 or 443, resolves to IPv4, responds in under three seconds, and returns a successful status. Compare TradingView's alert log with your receiver log to see whether the request arrived. The delivery and timeout rules are in the [official webhook guide](https://www.tradingview.com/support/solutions/43000529348-how-to-configure-webhook-alerts/?aff_id=1173587).

### Does the webhook execute a trade automatically?

No. It sends a POST message to your endpoint. Your receiver must validate the payload and call a broker or exchange API if you choose to build that connection. A user asking whether webhook alerts can automate trading raised this distinction in [r/TradingView](https://www.reddit.com/r/TradingView/comments/1vb13xk/automated_trading_through_webhook_or_other_ways/).

### Do I need a Windows VPS or a domain?

No for a Linux receiver. A domain is convenient for HTTPS but is not a TradingView requirement if you can provide a reachable HTTPS endpoint another way. Hostinger's quoted KVM 1 price is for a Linux VPS; Windows licensing is not included and is not needed here.

### What happens if TradingView or my server misses an alert?

TradingView says webhook delivery may occasionally fail and exposes a Webhook status in the alert log. Monitor that status and your server logs, and do not assume a request will be retried. Keep the receiver idempotent so duplicate messages cannot trigger duplicate actions.

## Sources checked Nov 29, 2026

- [TradingView webhook configuration and delivery limits](https://www.tradingview.com/support/solutions/43000529348-how-to-configure-webhook-alerts/?aff_id=1173587), official support.
- [TradingView plan pricing and alert limits](https://www.tradingview.com/pricing/?aff_id=1173587), official page (prices rechecked January 1, 2027).
- [TradingView renewal pricing policy](https://www.tradingview.com/support/solutions/43000473377-i-got-charged-without-receiving-a-second-year-discount/?aff_id=1173587), official support.
- [Hostinger VPS pricing and billing terms](https://www.hostinger.com/vps-hosting), official plan page (KVM 1 price and renewal checked January 1, 2027).
- User questions: [Essential and webhook access](https://www.reddit.com/r/TradingView/comments/1rz4bab/essential_plan_and_webhook/) and [automated trading via webhook](https://www.reddit.com/r/TradingView/comments/1vb13xk/automated_trading_through_webhook_or_other_ways/), Reddit. Used as examples of real user questions, not as product or pricing evidence.
