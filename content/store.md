---
robotsNoIndex: true  # 28/12/2026 an khoi Google (danh sach tools/gsc/danh-sach-giu-gop-an-2812.md); dao lai: xoa dong nay
title: "n8n Workflows for Freelancers: Enquiries, Quotes, Late Invoices"
date: 2026-12-07
lastmod: 2026-12-25
url: "/store/"
draft: false
description: "Three tested n8n workflows that answer new enquiries, send quotes from a form and chase late invoices. $19 one-time, instant download."
summary: "Three ready-to-import n8n workflows for freelancers: lead intake and triage, HTML quotes, and invoice reminders."
ShowToc: false
ShowReadingTime: false
ShowShareButtons: true
hidemeta: true
---

A new enquiry, a quote to send, an invoice that is late. The **Freelancer Client Pack for n8n** handles all three inside your own n8n and sends the emails from your own address.

- **New enquiry:** scored hot, warm or cold from budget, brief and deadline, using budget levels you set. The client gets a reply that fits, and you get an alert with the reasons.
- **Quote:** you fill in a private form. The client gets an HTML quote with totals, a deposit and an expiry date.
- **Late invoice:** reminders go out 3 days before the due date, on the day, and 7 and 14 days late. Paid invoices are skipped.

Import three workflows, edit one settings block in each and switch them on. Setup takes about 15 minutes.

{{< video src="/video/client-pack-demo.mp4" poster="/images/store/client-pack-demo-poster.webp" title="Freelancer Client Pack for n8n: 46-second walkthrough" width="1080" height="1920" max="340px" >}}A 46-second walkthrough of the three workflows, using the same screenshots as below. AI voice.{{< /video >}}

{{< buy product="n8n-freelancer-pack" price="19" >}}

**In the zip:** three n8n workflow files (.json) to import, plus a README with the setup steps. Version 1.1 was tested end to end on self-hosted n8n 2.50.11 (December 15, 2026) and 3.6.4 (December 16, the Docker-only 3.x line), with real form submissions and a test mailbox.

### What you get

{{< store-cards >}}
{{< store-card tag="Workflow 1" title="Client intake + lead triage" >}}A hosted "Start a project" form for your website. Each enquiry is scored hot, warm or cold from budget, brief and deadline. The client gets a reply that fits (hot leads get your booking link) and you get an alert with the reasons.{{< /store-card >}}
{{< store-card tag="Workflow 2" title="Quote generator" >}}A private form for you. Type the line items, pick currency, tax and deposit, and the client receives a clean HTML quote with totals, deposit and an expiry date. You get a copy that flags any line it could not read.{{< /store-card >}}
{{< store-card tag="Workflow 3" title="Invoice reminders" >}}You keep an invoices table inside n8n, one row per invoice. Every morning the workflow reads it and sends a polite reminder 3 days before the due date, on the due date, and at 7 and 14 days late. Each reminder goes once; paid invoices are skipped.{{< /store-card >}}
{{< /store-cards >}}

![The client intake form from workflow 1, filled in with a sample enquiry](/images/store/n8n-client-intake-form.webp)

### Try the lead scoring before you buy

Change the numbers or the brief and see how workflow 1 would score the enquiry and what your client would get back.

{{< lead-preview >}}

![A quote email sent by workflow 2: line items, subtotal, total and a 50% deposit](/images/store/n8n-quote-email.webp)

### What your clients will read

These are the pack's own texts with sample details filled in. You can edit every word in the Code nodes.

**Reply to a warm lead**

> Hi Maya,
>
> Thanks for reaching out about your website project. I'll review your brief and reply within one business day with questions or a rough estimate. If it's easier to talk it through, you can book a short call here:
> https://cal.com/your-name
>
> Best,
> Alex

**Reply to a cold lead (budget below your minimum)**

> Hi Maya,
>
> Thanks for getting in touch about your website project. My projects usually start at USD 500. If that works for you, reply with a bit more about the scope and timeline and I'll get back to you with next steps.
>
> Best,
> Alex

**Invoice reminder, 14 days late (the firmest one)**

> Subject: Second reminder: invoice INV-014 (14 days overdue)
>
> Hi Maya,
>
> I'm following up again on invoice INV-014 for USD 1,200.00, due 2026-12-01 (14 days overdue). Please arrange payment this week or reply so we can agree on a date.
>
> Best regards,
> Alex Morgan

### What you need

- n8n. We tested the pack on self-hosted versions 2.50.11 and 3.6.4. It uses only built-in nodes, so it should also import on n8n Cloud, but we haven't run it there. Workflow 3 uses n8n Data tables, which both tested versions have.
- An SMTP email account: your domain mail, Zoho, Fastmail, or Gmail. Gmail needs an app password, which Google only offers when 2-Step Verification is on, and which may be missing on work or school accounts ([Google's help page](https://support.google.com/mail/answer/185833)). Not sure? Email us your provider before you buy.
- Step-by-step setup instructions are in the README inside the zip.

If you don't run n8n yet, our [VPS guide for self-hosted n8n](/posts/best-vps-for-n8n/) compares plans and monthly cost.

### Questions

**What happens after I pay?** Your download link appears on this page right after payment. It works up to 20 times for 60 days. Lost it? Use "Already paid? Get your link again" with your PayPal order ID and email. After 60 days, email us and we'll send a new one.

**Is this a subscription? Do I get updates?** No subscription. You pay once and keep the files. Version 1.0 buyers got 1.1 at no cost through "Already paid? Get your link again". What 1.1 fixed: if a mail server refuses one client's address, the invoice workflow still records the reminders it sent to everyone else, so nobody gets the same reminder twice.

**Do I need to know how to code? Can I change the emails?** No code needed. Your name, email, booking link, budget levels, payment note and reminder days sit in one CONFIG block at the top of each Code node, marked EDIT THESE. You change the values and leave the rest. The email text is in the same nodes if you want to reword it.

**Does it pull invoices from PayPal, Stripe or my accounting app?** No. Workflow 3 reads its own invoices table in n8n: you add one row per invoice and set the status to paid when the money arrives. You can connect your invoicing app to that table yourself, but the pack doesn't include that part.

**My projects start at $300. Will the scoring fit?** Yes, if you change two numbers. The defaults are 500 as your minimum and 2,000 for a hot lead, both in the CONFIG block of workflow 1.

**Is my client data sent anywhere?** The workflows store nothing outside your n8n and only send the emails you set up, through your own mail account.

**Why pay if I can build it myself?** You can, and [our article](/posts/n8n-freelancer-client-workflows/) explains every rule. The pack saves you writing and testing the Code nodes, including the parts that are easy to get wrong: each reminder goes out once even if n8n restarts, a few days offline doesn't send clients a pile of old reminders, and a quote with no valid lines is never sent.

**What if it doesn't work on my n8n?** Email contact@aiprofreelancer.com with your n8n version and the error. If we can't get it working, you get a full refund within 14 days.

**License:** one freelancer or one small business, on your own n8n instances. Please don't resell or share the files.

**Who made this?** Vincent Pham (Phạm Quang Tùng), who runs AI Pro Freelancer from Bắc Ninh, Vietnam. The site writes buying guides on the tools freelancers pay for, and this pack is the first thing we sell ourselves. Questions before you buy go straight to me at contact@aiprofreelancer.com.

Want to try our workflows first? [n8n Watchdog](/tools/n8n-watchdog/) and [n8n Safe Runs](/tools/n8n-safe-runs/) are free: error alerts, a heartbeat check, key expiry warnings, no duplicates on retry and an AI JSON check.

**Ready?** [Get the pack for $19](#checkout). One payment, and a full refund within 14 days if we can't get it working on your n8n.

Read how the pack works in detail: [Automate client enquiries, quotes and invoice reminders with n8n](/posts/n8n-freelancer-client-workflows/).
