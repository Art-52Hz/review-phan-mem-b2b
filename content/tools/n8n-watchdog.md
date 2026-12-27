---
title: "Free n8n Error Alert Workflow (Email), Heartbeat and Daily Report"
date: 2026-12-15
lastmod: 2026-12-24
url: "/tools/n8n-watchdog/"
draft: false
description: "Free n8n workflows that email you when a run fails, warn when a workflow goes silent or gets switched off, and send a daily report. Plus why an error workflow stays silent."
summary: "Three free n8n workflows that email you when an automation fails, goes silent or gets switched off, plus a daily report."
ShowToc: false
ShowReadingTime: false
author: "Vincent Pham (Phạm Quang Tùng)"
---

An n8n workflow can stop in two ways. It can fail, which leaves an error you can catch. Or it can simply not run: someone switched it off, or a webhook stopped being called. The second kind leaves no error at all, so you hear about it from the client.

This free pack covers both, with three workflows you import into your own n8n. Tested on self-hosted n8n 2.50.11 on December 15, 2026.

**On n8n Cloud?** We have not tested it there. The heartbeat and the daily report need the n8n API, which is [not available on the free trial](https://docs.n8n.io/connect/n8n-api). An hourly heartbeat is also about 720 runs a month out of the [2,500 executions on Starter](https://n8n.io/pricing/), so a check every few hours is easier on that quota. Both checked December 23, 2026.

**[Download n8n Watchdog (zip, free, no signup: 3 workflows + README)](/downloads/n8n-watchdog.zip)**

Prefer GitHub? The same files are at [github.com/Art-52Hz/n8n-watchdog](https://github.com/Art-52Hz/n8n-watchdog), where you can also report a bug.

## What each workflow does

| Workflow | What you get |
|---|---|
| Error alert | An email with the workflow, the failed step, the error and a link to the run. Identical errors are muted for 30 minutes, so a broken loop sends one email. |
| Heartbeat | An hourly check for workflows that should have run and did not, or that are no longer published. Each problem is reported once, and again when it recovers. |
| Daily report | One morning email with ok and failed runs per workflow for the last 24 hours. |

This is the error alert email from our test on December 24, 2026 (a webhook workflow with a step that fails on purpose):

```text
Subject: [n8n] wdt-Order sync failed at "Charge customer"

Workflow: wdt-Order sync
Failed step: Charge customer
Error: Stripe API returned 401: invalid API key [line 1]
Run: http://localhost:5678/workflow/0cGCiBn9kCCagUQ4/executions/260
```

We sent the same failure a second time within a minute: no second email, as intended.

This is the heartbeat email from our test:

```text
NOT PUBLISHED
- wd-gone: no published workflow has this ID or name (switched off, deleted, or renamed if you listed it by name; list it by ID so a rename does not matter)

SILENT TOO LONG
- wd-quiet: no saved run, published or edited 0 h ago (limit 0.005 h)

Each problem is reported once, then again when it recovers.
```

In that test we broke a workflow on purpose, left another one idle with a tiny limit (0.005 h) so the warning fired at once, and checked the emails that arrived in a test mailbox. In real use, set something like 24 for a daily workflow. `wd-gone` was listed by name on purpose, to show the warning you get.

List the workflows you watch by ID (the end of the workflow's URL), not by name. A reader pointed out that a name-keyed list loses a workflow after a rename. Since December 23, 2026 the heartbeat keys limits by ID, keeps the name only for the email, and reports an ID that is no longer published under its last known name. We tested a rename and an unpublish on n8n 2.50.11. We have not tested it on n8n 3.x yet.

## Set it up

1. Create an SMTP credential in n8n. For the heartbeat and the report, also create an n8n API key under **Instance settings > n8n API** (called **Settings > n8n API** on some versions), then an n8n API credential that uses it.
2. Import the three JSON files and pick your credentials in the email and n8n nodes.
3. Edit the CONFIG block at the top of each Code node: your email address, and the workflows to watch with a limit in hours.
4. Publish all three. On n8n 2.x this matters for the error alert in particular: an unpublished error workflow never runs, even when other workflows point to it. Then open the settings of each workflow you care about and choose **Watchdog 1 - Error alert** as its error workflow.
5. Test it with a real trigger, not the Execute button: manual runs from the editor never start an error workflow. The quickest test is a small workflow with a Webhook node and a Code node containing `throw new Error('test')`. Publish it and call its production webhook URL.

Not sure which of your workflows still have no error workflow set? Paste a workflow's JSON into the free [n8n workflow checker](/tools/n8n-workflow-checker/): it runs in your browser and flags a missing error workflow, along with missing retries and steps that can send twice.

The README in the zip has the full steps and a two-minute test.

## Error alert not arriving? Check these

We reproduced the first three on self-hosted n8n 2.50.11 on December 24, 2026, with a test mailbox catching the emails:

| Situation | Email sent? |
|---|---|
| Error workflow selected but **not published** | No. Publish it and the next failure sends the email |
| Error workflow published, step fails | Yes, within seconds |
| The failing step is set to **On Error > Continue** | No. n8n records the run as a success, so there is nothing to report |
| You clicked **Execute workflow** in the editor | No. Manual runs never start the error workflow ([n8n docs](https://docs.n8n.io/flow-logic/error-handling/)) |
| The workflow never ran (switched off, trigger stopped firing) | No. There is no failed run. The heartbeat below covers this |

If the email still doesn't arrive, open the error workflow's own executions list. If it ran and the Send Email step failed, the problem is the SMTP credential, not the alert.

## What it cannot do

If n8n or the server itself is down, nothing inside n8n can warn you. The missing morning report is your sign, and a free external uptime check on your n8n URL closes that gap. The heartbeat also reads saved runs, so a workflow set not to save successful runs will look silent.

## Why a workflow stops with no error

n8n's error workflow only fires when a run starts and then fails. These are the common ways a workflow goes quiet without a run at all, and what catches each one.

| What happened | Error alert | Heartbeat |
|---|---|---|
| Someone switched the workflow off or deleted it (or renamed it, if you listed it by name) | No, there is no run | Yes, reported as not published |
| The trigger stopped receiving events, for example a form or app no longer calls the webhook | No, there is no run | Yes, once the workflow is silent longer than its limit |
| n8n or the server was stopped when a schedule was due | No | Yes, after n8n is back, if the gap is longer than the limit. If n8n stays down, the missing morning report is the sign |
| The run finished "successfully" but did nothing, for example a filter let 0 items through | No, the run succeeded | No, the run counts as a run. The daily report shows it as ok |
| A credential expired or an API rejected the key | Yes, the node fails with an error | No, a failed run still counts as a run. The daily report counts it as failed |

The two "no run" rows are the ones we reproduced in our test: the heartbeat email above came from a workflow we unpublished (`wd-gone`) and one we left idle (`wd-quiet`). To get a warning before a key expires instead of after, use the key check in [n8n Safe Runs](/tools/n8n-safe-runs/).

## Related free tools

- [n8n workflow checker](/tools/n8n-workflow-checker/): paste a workflow to see which ones still have no error workflow set, no retry, or can create duplicates.
- [n8n Safe Runs](/tools/n8n-safe-runs/): warns before API keys expire, stops duplicate records when a run is retried, and repairs or catches broken JSON from AI nodes.
- [OpenAI model scanner for n8n](/posts/n8n-openai-model-shutdown/): finds workflows that still call `gpt-4o`, `gpt-4.1`, `tts-1` or `whisper-1`, which OpenAI shuts down between January 6 and February 26, 2027.
- Alerts keep pointing at the same workflow and you can't see why? Send it for a fixed-price [n8n workflow audit](/n8n-workflow-fix/): $29 for the written fixes, $59 for the fixed workflow back, tested, within 48 hours of payment.
- Use n8n for client work? The [Freelancer Client Pack for n8n](/store/) ($19 once) scores enquiries, sends HTML quotes and chases unpaid invoices on schedule.

Still choosing where to run n8n? Compare [n8n Cloud and self-hosting costs](/tools/n8n-cloud-vs-self-hosted-cost/), or see how much RAM n8n used under load in [our VPS guide for n8n](/posts/best-vps-for-n8n/#ram-test).