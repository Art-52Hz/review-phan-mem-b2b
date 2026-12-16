---
title: "n8n Cloud vs Self-Hosted Cost Calculator (2026)"
date: 2026-12-03
description: "Compare n8n Cloud Starter and Pro with self-hosted n8n on a Hostinger VPS over 12-36 months, including renewal and the hours you spend on upkeep."
keywords: ["n8n cloud vs self hosted", "n8n self hosted cost", "n8n cloud pricing", "n8n hosting cost calculator"]
---

Type your monthly workflow executions and the calculator picks the n8n Cloud plan you would need, then prices the same period on a self-hosted VPS, renewal included. Count your own maintenance time too: that is the cost self-hosting guides tend to leave out.

{{< n8n-cost >}}

## What the numbers say at common volumes

n8n Cloud charges by workflow executions, not by steps or users. Starter covers 2,500 executions a month for EUR 20 billed annually (EUR 24 monthly); Pro covers 10,000 for EUR 50 annually (EUR 60 monthly). At the ECB rate of 1.0856 on December 2, 2026, two years of Starter on annual billing is about $521, and two years of Pro is about $1,303.

Self-hosted n8n Community Edition has no licence fee, so the server is the bill. Hostinger KVM 1 is $155.76 for 24 months and KVM 2 is $215.76 for 24 months, both paid upfront. In the third year they renew at $11.99 and $14.99 a month, which is why the 36-month view costs more per month than the 24-month view.

The gap closes once you put a price on your time. One hour a month at $25 adds $600 over 24 months. With that, KVM 2 comes to about $816, still below Pro but above Starter. If you run fewer than 2,500 executions and do not enjoy server work, Starter is the honest answer. Past 10,000 executions there is no listed Cloud plan to compare: n8n shows Business as self-hosted only and Enterprise as contact sales.

## What the calculator leaves out

- **Taxes and currency fees.** Both bills are base prices; VAT depends on where you are.
- **Features.** Cloud Starter allows 5 concurrent executions and Pro up to 50. Community Edition has no plan cap, but it does not include Business features such as SSO, Git version control or multiple environments.
- **Server size.** There is no reliable executions-per-GB figure. Large payloads, Code nodes and overlapping runs decide how much RAM you need. Our [VPS guide for n8n](/posts/best-vps-for-n8n/) covers when to move from KVM 1 to KVM 2 or KVM 4.
- **Your upkeep.** Updates, backups, SSL and the occasional broken container are yours on a VPS. Set the hours field to what you actually expect, not zero.

## How we checked

Prices were read from [n8n's pricing page](https://n8n.io/pricing/) (annual and monthly toggles) and [Hostinger's VPS page](https://www.hostinger.com/vps-hosting) on December 16, 2026. The EUR/USD rate is the ECB reference rate for December 2, 2026; change it in the calculator if yours differs. For other providers and terms, use the [VPS cost calculator](/tools/vps-cost-calculator/).
