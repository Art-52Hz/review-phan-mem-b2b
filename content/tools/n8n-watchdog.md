---
title: "Free n8n Error Alerts, Heartbeat and Daily Report Workflows"
date: 2026-12-15
lastmod: 2026-12-22
url: "/tools/n8n-watchdog/"
draft: false
description: "Three free n8n workflows: an email when a run fails, a warning when a workflow goes silent or gets switched off, and a daily report. No signup."
summary: "Three free n8n workflows that email you when an automation fails, goes silent or gets switched off, plus a daily report."
ShowToc: false
ShowReadingTime: false
---

An n8n workflow can stop in two ways. It can fail, which leaves an error you can catch. Or it can simply not run: someone switched it off, or a webhook stopped being called. The second kind leaves no error at all, so you hear about it from the client.

This free pack covers both, with three workflows you import into your own n8n.

**[Download n8n Watchdog (zip, free, no signup)](/downloads/n8n-watchdog.zip)**

Prefer GitHub? The same files are at [github.com/Art-52Hz/n8n-watchdog](https://github.com/Art-52Hz/n8n-watchdog), where you can also report a bug.

## What each workflow does

| Workflow | What you get |
|---|---|
| Error alert | An email with the workflow, the failed step, the error and a link to the run. Identical errors are muted for 30 minutes, so a broken loop sends one email. |
| Heartbeat | An hourly check for workflows that should have run and did not, or that are no longer published. Each problem is reported once, and again when it recovers. |
| Daily report | One morning email with ok and failed runs per workflow for the last 24 hours. |

This is the heartbeat email from our test:

```text
NOT PUBLISHED
- wd-gone: not published (switched off, renamed or deleted)

SILENT TOO LONG
- wd-quiet: no saved run, published or edited 0 h ago (limit 0.005 h)

Each problem is reported once, then again when it recovers.
```

We tested the pack on self-hosted n8n 2.50.11 on December 15, 2026. We broke a workflow on purpose, left another one idle, and checked the emails that arrived in a test mailbox. We have not tested it on n8n 3.x yet.

## Set it up

1. Create an SMTP credential in n8n. For the heartbeat and the report, also create an n8n API key and an n8n API credential.
2. Import the three JSON files and pick your credentials in the email and n8n nodes.
3. Edit the CONFIG block at the top of each Code node: your email address, and the workflows to watch with a limit in hours.
4. Publish all three. Then open the settings of each workflow you care about and choose **Watchdog 1 - Error alert** as its error workflow.

The README in the zip has the full steps and a two-minute test.

## What it cannot do

If n8n or the server itself is down, nothing inside n8n can warn you. The missing morning report is your sign, and a free external uptime check on your n8n URL closes that gap. The heartbeat also reads saved runs, so a workflow set not to save successful runs will look silent.

## Check for retiring OpenAI models

OpenAI shuts down `gpt-4o`, `gpt-4.1`, `tts-1` and `whisper-1` between January 6 and February 26, 2027. Watchdog tells you when a run fails, but it does not look for model names. Our free [OpenAI model scanner for n8n](/posts/n8n-openai-model-shutdown/) does.

## Expiring keys, duplicates and broken AI JSON

Watchdog tells you something broke. Our free [n8n Safe Runs](/tools/n8n-safe-runs/) pack prevents three common causes: it warns before API keys expire, stops duplicate records when a run is retried, and repairs or catches broken JSON from AI nodes.

## Use n8n for client work?

Our [Freelancer Client Pack for n8n](/store/) handles the admin side: an enquiry form that scores leads, HTML quotes, and invoice reminders that go out on schedule. It costs $19 once, with a refund within 14 days if we can't get it working on your n8n.

Still choosing where to run n8n? Compare [n8n Cloud and self-hosting costs](/tools/n8n-cloud-vs-self-hosted-cost/).