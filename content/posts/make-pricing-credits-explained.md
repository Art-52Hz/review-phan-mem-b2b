---
title: "Make Pricing: How Many Credits a Freelancer Really Uses"
date: 2026-12-18T20:00:00+07:00
lastmod: 2026-12-18
slug: "make-pricing-credits-explained"
draft: false
description: "Make pricing in plain numbers: Free, Core, Pro and Teams costs, how credits are counted, and four freelancer workflows that use about 500 credits a month."
keywords: ["make pricing", "make.com pricing", "make credits", "make free plan limits", "make core vs pro"]
categories: ["Freelancer Tools"]
tags: ["make", "automation", "pricing", "freelancing"]
toc: true
cover:
  image: "/images/thumbs/make-pricing-credits-explained.webp"
  alt: "Make pricing and credits explained: aiprofreelancer.com guide cover"
  relative: false
---

**Four common freelancer automations use about 500 credits a month in the example below. That fits Make's Free plan, which gives 1,000. What pushes you to Core is the limit of two active scenarios, not the credits. Core costs $12 a month on yearly billing, or $16 month to month, for US visitors.**

**[Try Make Free](https://www.make.com/en/register?pc=aiprofreelancer "affiliate")** or read on for the numbers (prices checked December 17, 2026).

*Disclosure: the Make sign-up links are affiliate links. We may earn a commission at no extra cost to you. [Read our disclosure](/affiliate-disclosure/).*

## What Make costs

| Credits per month | Billing | Core | Pro | Teams |
|---|---|---|---|---|
| 10,000 | Yearly, per month | $12 | $21 | $38 |
| 10,000 | Monthly | $16 | $28 | $51 |
| 20,000 | Yearly, per month | $21 | $38 | $69 |
| 20,000 | Monthly | $28 | $51 | $94 |

These are the prices a US visitor saw on [Make's pricing page](https://www.make.com/en/pricing) on December 17, 2026, before tax. Make shows different prices by region. From Vietnam, Core was $9 a month on yearly billing on December 18.

The Free plan costs nothing and gives you 1,000 credits a month. It allows two active scenarios, and scheduled runs must be at least 15 minutes apart. Core removes the scenario limit and can run every minute.

## How Make counts credits

Make updated its [credit rules](https://help.make.com/how-features-use-credits) on December 16, 2026. Older guides, and many AI answers, may still describe something else. We read the page on December 18:

- **Triggers** use 1 credit per run, and only when they return new data. An empty check is free.
- **Search modules** use 1 credit every time they run, even if they return several rows.
- **Action modules** (send, create, update) use 1 credit for each item they process.
- **Filters, routers and error handlers** are free.
- **Make Code** uses 2 credits per second of run time.
- **AI modules** vary. Some charge a flat credit per operation, others add credits for token use.

## Four freelancer workflows, counted

The volumes are assumptions. Replace them with your own.

| Workflow | How it adds up | Credits a month |
|---|---|---|
| New lead from a form: look up the contact, save it, send a reply, post to Slack | 60 leads x 5 modules | 300 |
| Invoice reminders: one search each morning, then email the client and update the row | 30 searches + 60 invoices x 2 | 150 |
| New blog post: write a caption with AI, post to LinkedIn and Facebook | 8 posts x 4 modules | 32 |
| Monthly report for 5 clients: one list search, then 4 modules per client | 1 + 5 x 4 | 21 |
| **Total** | | **503** |

The AI steps are counted at 1 credit each, which applies when the module charges a fixed rate. With your own API key, you also pay the AI provider for tokens.

So the credits fit on Free, with about half left for testing. The four scenarios do not, because Free runs only two at a time.

## The setting that can burn 43,200 credits

Triggers no longer charge for empty checks, but search modules still charge for every run. If a scenario starts with a search on a timer, you pay even when it finds nothing.

| The search runs every | Credits in 30 days, before any work is done |
|---|---|
| 1 minute | 43,200 |
| 15 minutes | 2,880 |
| 1 hour | 720 |
| 1 day | 30 |

One search a minute costs more than the 20,000-credit tier includes. To avoid that, start the scenario with a "Watch" trigger or a webhook when the app has one. If it must be a search, run it as rarely as the job allows. An invoice check needs one run a day.

## Free, Core or Pro?

- **Stay on Free** while you run one or two scenarios and a 15-minute delay is fine.
- **Choose Core** when you need a third scenario or faster checks. This is enough for most solo freelancers.
- **Choose Pro** if you run client work and need priority execution or full-text search in the logs.
- **Pick 20,000 credits** only after a real month shows you need them.

**[Create a Make account](https://www.make.com/en/register?pc=aiprofreelancer "affiliate")**. New accounts opened through our link get one month of Core with 10,000 credits free, according to Make's affiliate dashboard on December 17, 2026.

## What happens when credits run out

Your scenarios stop until you add credits. Incoming webhooks wait in a queue, up to your storage limit, and run once the scenarios resume. You can upgrade, buy extra credits in bundles of 1,000 or 10,000, or turn on automatic purchases.

Extra credits cost [25% more](https://help.make.com/adjustments-to-plans-and-pricing) than the ones in your plan. If you top up every month, compare that with the next tier. Unused credits expire at the end of the term.

## Work out your own number

1. Count the events a month for each workflow, such as leads, invoices or posts.
2. Multiply by the number of modules that run for each event. Skip filters and routers.
3. Add one credit for every scheduled search, whether or not it finds anything.
4. Add some room for testing, then compare the total with 1,000 and 10,000.

Long workflows are where Make gets expensive, because every extra step adds credits. Our [Make vs n8n vs Zapier comparison](/posts/make-vs-n8n-vs-zapier-freelancers/) shows the bill for 1, 5 and 10 clients. If you would rather run your own server, start with the [best VPS for n8n](/posts/best-vps-for-n8n/) and the [n8n Cloud vs self-hosted calculator](/tools/n8n-cloud-vs-self-hosted-cost/).

## FAQ

### Does a Make trigger use credits when there is no new data?

No. Make's help page, checked December 18, 2026, says trigger modules use 1 credit per run only when they return new data. Search modules are different and always use 1 credit per run.

### Is Make's Free plan enough for a freelancer?

For one or two light workflows, yes. Our four example workflows used 503 of the 1,000 credits, but Free runs only two active scenarios at a time.

### Should I pay monthly or yearly?

Core at 10,000 credits is $16 month to month or $144 a year ($12 x 12) at US prices checked December 17, 2026. Nine months of monthly billing also costs $144, so yearly billing pays off if you keep Make longer than that.
