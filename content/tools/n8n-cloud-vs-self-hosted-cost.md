---
title: "n8n Cloud vs Self-Hosted Cost Calculator (2026)"
date: 2026-12-03
lastmod: 2027-01-02
description: "Compare n8n Cloud Starter and Pro with self-hosted n8n on a VPS over 12-36 months, plus our test of which runs use up your execution quota."
keywords: ["n8n cloud vs self hosted", "n8n self hosted cost", "n8n cloud pricing", "n8n hosting cost calculator", "n8n executions count"]
---

Type your monthly workflow executions and the calculator picks the n8n Cloud plan you would need, then prices the same period on a self-hosted VPS, renewal included. You can compare Hostinger, UltaHost (managed) and Kamatera (monthly, no contract) plans with 2 GB of RAM or more. Not sure how many executions you use? [See what counts](#what-counts) first: a schedule that finds nothing can use up a whole Starter plan.

{{< n8n-cost >}}

## What counts as an execution {#what-counts}

n8n Cloud charges per workflow run, not per step. The part that surprises people is which runs count, so we built each case on a test server (n8n 3.6.4, December 21, 2026), looked at the runs n8n recorded, and compared that with n8n's own rules.

| What happened | Runs in our executions list | Counts toward the Cloud quota? |
|---|---:|---|
| Webhook workflow finishes | 1 | Yes, 1 |
| Schedule fires and finds nothing to do | 1 each time (6 in about a minute, set to every 10 seconds) | Yes: "regardless of outcome" |
| A node fails, "Retry on Fail" set to 3 tries | 1 | Not counted if the run failed (see the note below) |
| Workflow fails and triggers an error workflow | 2 (the failed run and the error workflow) | The error workflow doesn't count |
| Workflow calls a sub-workflow | 2 (parent and sub-workflow) | Only the parent |
| You press retry in the executions list | 1 more | n8n's quota page doesn't say; plan for 1 |

![n8n executions list from our test, showing sub-workflow, error workflow and retried runs as separate rows](/images/n8n-executions-count-test-2026-12-21.webp)

Quota rules are from n8n's [Understand executions](https://docs.n8n.io/build/understand-workflows/understand-executions) page and its [Cloud FAQ](https://support.n8n.io/article/can-you-reset-my-executions), both checked December 21, 2026. We ran this on a self-hosted server, so we saw the runs themselves, not a Cloud bill.

**The two n8n pages don't fully agree on failed runs.** The Cloud FAQ says failed executions don't count. The docs say a schedule counts every time it fires, whatever the outcome. If a scheduled workflow fails a lot, check the usage number in your own Cloud account.

### The schedule trap

These are the runs one workflow uses in a 30-day month, even if it never finds anything:

| Schedule | Executions a month | Smallest Cloud plan |
|---|---:|---|
| Every hour | 720 | Starter (2,500) |
| Every 15 minutes | 2,880 | Pro (10,000) |
| Every 5 minutes | 8,640 | Pro, with 1,360 left |
| Every minute | 43,200 | No listed Cloud plan |

If the app has its own trigger in n8n, use it. n8n's docs say a polling trigger, such as Google Drive's, counts only when it finds new data. A webhook counts only when something arrives. On your own server none of this affects the bill.

## What the numbers say at common volumes

Two years on annual billing is $480 for Starter and $1,200 for Pro. A Hostinger KVM 2 for the same two years is $210.96. Pick 36 months in the calculator to see the higher VPS renewal rate. If you don't want to prepay two years, Kamatera's 2 GB plan (Type B, 2 vCPU) is $25 a month with no contract (checked January 2, 2027), which comes to $600 over 24 months: half of Pro, but more than Starter or the prepaid Hostinger plan. UltaHost's managed 2 GB plan is $9.78 a month on a two-year term ($234.69 upfront). Prices checked December 29, 2026.

The gap closes once you price your time. One hour a month at $25 adds $600 over 24 months, so KVM 2 comes to about $811: still below Pro but above Starter. If you run fewer than 2,500 executions and don't enjoy server work, Starter is the honest answer. Past 10,000 executions there is no listed Cloud plan to compare: n8n shows Business as self-hosted only and Enterprise as contact sales.

## What the calculator leaves out

- **Taxes and currency.** Both bills are base prices. n8n shows dollars to US visitors and can show the same numbers in euros elsewhere.
- **Features.** Cloud Starter allows 5 concurrent executions and Pro up to 50. Community Edition has no plan cap, but it does not include Business features such as SSO, Git version control or multiple environments.
- **Server size.** In our test, n8n on a 4 GB limit handled 50 webhook runs at once with a peak of 929 MB. See [the RAM test](/posts/best-vps-for-n8n/#ram-test) for the details and its limits.
- **Your upkeep.** Updates, backups, SSL and the occasional broken container are yours on a VPS. Set the hours field to what you actually expect, not zero.

For other providers and terms, use the [VPS cost calculator](/tools/vps-cost-calculator/).

## Once n8n is running

Whichever bill you pick, three jobs are worth automating early if you freelance: replying to new enquiries, sending quotes and chasing late invoices. Our [Freelancer Client Pack for n8n](/store/) ($19 once) has all three ready to import, tested on self-hosted n8n 2.50.11 and 3.6.4. The invoice workflow runs once a day and the other two run only when a form is sent, so the pack adds about 30 executions a month plus one per enquiry or quote. Want to catch failed or silent runs first? The [n8n Watchdog](/tools/n8n-watchdog/) is free.
