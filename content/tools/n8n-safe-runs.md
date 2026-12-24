---
title: "Free n8n Workflows: Key Expiry Alerts, No Duplicates on Retry, AI JSON Check"
date: 2026-12-22
lastmod: 2026-12-22
url: "/tools/n8n-safe-runs/"
draft: false
description: "Three free n8n workflows: a warning before API keys expire, no duplicate records when a webhook fires twice or you retry a run, and a check that repairs or catches broken AI JSON."
summary: "Three free n8n workflows for expiring keys, duplicate records on retry, and AI nodes that return almost-JSON. Tested on n8n 2.50.11."
ShowToc: false
ShowReadingTime: false
author: "Vincent Pham (Phạm Quang Tùng)"
---

Once n8n runs for clients, three problems come up again and again. A token expires and a workflow quietly starts failing. A webhook fires twice, or you retry a failed run, and the client gets two invoices. An AI node returns JSON wrapped in a code fence, and the next node breaks.

This free pack handles all three, with workflows you import into your own n8n.

**[Download n8n Safe Runs (zip, free, no signup)](/downloads/n8n-safe-runs.zip)**

Prefer GitHub? The same files, plus the test script, are at [github.com/Art-52Hz/n8n-safe-runs](https://github.com/Art-52Hz/n8n-safe-runs).

## What each workflow does

| Workflow | What you get |
|---|---|
| Key expiry and API check | You list keys with their expiry date and get one email 14, 7 and 1 day before, and once after. A second branch calls a cheap API URL with your credential each morning and tells you when the key is refused (401/403) or the API is down, then again when it works. |
| No duplicates on retry | A run key built from fields you choose, such as email and order ID. The same request arriving again is skipped. The key is saved only after your create steps succeed, so a run that failed can still be retried. |
| AI JSON check | Put it after any AI node. Code fences, extra sentences, trailing commas and curly quotes are repaired. Missing fields and wrong types go to a separate branch with a plain list and a ready follow-up message for the model. |

![The no-duplicates workflow in the n8n editor: webhook, check run key, your create step, mark as done](/images/tools/n8n-safe-runs/02-no-duplicates.webp)

## How we tested it

We ran all three on self-hosted n8n 2.50.11 on December 22, 2026, with a local test mailbox and a small fake API that returned 200, 401 or 500 when we told it to. Fifteen checks passed. Among them:

- A key 3 days from expiry, an expired key and a mistyped date each got one line in one email. A key 60 days out got none, and nothing was repeated on later runs.
- The API check reported the refused key, the broken API and an unreachable host in one email, and sent "works again" when the key was accepted.
- The same order sent twice, once with different capitals and a trailing space, was created once. An order whose create step failed was created on the retry.
- Of the sample AI replies, the fenced one with a trailing comma was repaired, `"price": "24.50"` was caught as the wrong type, and a reply cut off mid-JSON was caught as cut off.

This is the API check email from that test:

```text
- Bad key API: REJECTED - HTTP 401: the key or token was refused (expired, revoked or missing scope)
- Broken API: DOWN - HTTP 500: the service had an error
- Gone API: DOWN - no answer: connect ECONNREFUSED 127.0.0.1:1

You get one email per change, not one per day.
```

We have not tested it on n8n 3.x yet.

![The AI JSON check workflow with its true and false branches](/images/tools/n8n-safe-runs/03-ai-json.webp)

## Set it up

1. Import the three JSON files.
2. Edit the short CONFIG block at the top of each Code node.
3. Pick your SMTP credential in the email nodes, and the API's credential in **Call API**.
4. Replace the placeholder nodes (**Create the record**, **Sample AI replies**) with your own.
5. Publish. Reminders and run keys are kept only for published runs, not for test runs in the editor.

## What it cannot do

n8n does not show credential expiry dates, so you type them once. Two identical requests arriving in the same second can both get through before the first run finishes; for payments, also use the payment provider's own idempotency key. The AI check looks at field names and types, not at whether the answer is right.

## More free n8n workflows

[n8n Watchdog](/tools/n8n-watchdog/) emails you when a run fails, when a workflow goes silent, and sends a daily report. The two packs work well together. To see which of your workflows need them, paste one into the free [n8n workflow checker](/tools/n8n-workflow-checker/).

## Use n8n for client work?

Want someone to check one workflow for you? The [n8n workflow audit](/n8n-workflow-fix/) is $29 for a written list of fixes, or $59 with the corrected workflow tested on n8n 2.50.11, within 48 hours of payment.

Our [Freelancer Client Pack for n8n](/store/) covers the admin side: an enquiry form that scores leads, HTML quotes, and invoice reminders that go out on schedule. It costs $19 once, with a refund within 14 days if we can't get it working on your n8n.
