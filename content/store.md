---
title: "Store: Freelancer Client Pack for n8n"
date: 2026-12-07
lastmod: 2026-12-16
url: "/store/"
draft: false
description: "Freelancer Client Pack for n8n: three tested workflows for client enquiries, quotes and late-invoice reminders. $19 one-time, instant download."
summary: "Three ready-to-import n8n workflows for freelancers: lead intake and triage, HTML quotes, and invoice reminders."
ShowToc: false
ShowReadingTime: false
ShowShareButtons: true
hidemeta: true
---

We write about the tools freelancers pay for. This is the first thing we sell ourselves: a small pack of n8n workflows that takes care of client admin, so you spend less time on enquiries, quotes and chasing invoices.

## Freelancer Client Pack for n8n

Three workflows you import into your own n8n, edit one settings block in each, and switch on. Version 1.1 was tested end to end on self-hosted n8n 3.6.4 (December 16, 2026) and 2.50.11 (December 15), with real form submissions and a test mailbox.

{{< buy product="n8n-freelancer-pack" price="19" >}}

**New in version 1.1:** if a mail server refuses one client's address, the invoice workflow still records the reminders it sent to everyone else, so nobody gets the same reminder twice. Bought version 1.0? Use "Already paid? Get your link again" above to download 1.1.

### What you get

{{< store-cards >}}
{{< store-card tag="Workflow 1" title="Client intake + lead triage" >}}A hosted "Start a project" form for your website. Each enquiry is scored hot, warm or cold from budget, brief and deadline. The client gets a reply that fits (hot leads get your booking link) and you get an alert with the reasons.{{< /store-card >}}
{{< store-card tag="Workflow 2" title="Quote generator" >}}A private form for you. Type the line items, pick currency, tax and deposit, and the client receives a clean HTML quote with totals, deposit and an expiry date. You get a copy that flags any line it could not read.{{< /store-card >}}
{{< store-card tag="Workflow 3" title="Invoice reminders" >}}Every morning it checks your invoices table and sends a polite reminder 3 days before the due date, on the due date, and at 7 and 14 days late. Each reminder goes once; paid invoices are skipped.{{< /store-card >}}
{{< /store-cards >}}

![The client intake form from workflow 1, filled in with a sample enquiry](/images/store/n8n-client-intake-form.webp)

![A quote email sent by workflow 2: line items, subtotal, total and a 50% deposit](/images/store/n8n-quote-email.webp)

### What you need

- n8n, self-hosted or n8n Cloud. Workflow 3 uses n8n Data tables, so use a recent version.
- An SMTP email account (Gmail with an app password, Zoho, Fastmail or your domain mail).
- About 15 minutes for setup. Step-by-step instructions are in the README inside the zip.

If you don't run n8n yet, our [VPS guide for self-hosted n8n](/posts/best-vps-for-n8n/) compares plans and monthly cost. A 2 GB server is enough for these three workflows.

### Questions

**Is this a subscription?** No. You pay once and keep the files, including v1 fixes.

**Can I change the emails and scoring?** Yes. Everything you would change sits in one CONFIG block at the top of each Code node: your name, booking link, minimum budget, payment note and reminder days.

**What if it doesn't work on my n8n?** Email contact@aiprofreelancer.com with your n8n version and the error. If we can't get it working, you get a full refund within 14 days.

**License:** one freelancer or one small business, on your own n8n instances. Please don't resell or share the files.

Want to try our workflows first? [n8n Watchdog](/tools/n8n-watchdog/) is free: error alerts, a heartbeat check and a daily report.

Read how the pack works in detail: [Automate client enquiries, quotes and invoice reminders with n8n](/posts/n8n-freelancer-client-workflows/).
