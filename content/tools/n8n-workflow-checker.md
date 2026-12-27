---
title: "Free n8n Workflow Checker: Find Silent Failures and Duplicates"
date: 2026-12-23
lastmod: 2026-12-24
description: "Paste an n8n workflow and see what will break quietly: no error workflow, no retry, duplicates on retry, AI JSON read without a check, keys typed into nodes. Runs in your browser."
keywords: ["n8n workflow checker", "n8n workflow tester", "n8n workflow audit", "n8n error workflow not triggering", "n8n unrecognized node type", "n8n execute command not found", "n8n duplicate executions", "n8n parse json from ai", "n8n best practices"]
author: "Vincent Pham (Phạm Quang Tùng)"
---

Paste a workflow and the checker lists the things that tend to break quietly once it runs on its own: failures nobody hears about, retries that create a second row or send a second email, AI replies read as JSON without a check, and API keys typed straight into a node. Each result says why it matters and how to fix it.

{{< workflow-check >}}

The same checks run offline or in CI from the [GitHub repository](https://github.com/Art-52Hz/n8n-workflow-checker) (`node cli.js workflow.json`, MIT licence).

## What it checks

| Check | Why it matters | How it is detected |
|---|---|---|
| Key or token typed into a node | Node parameters are stored and exported as plain text; credentials are encrypted | Known key formats (OpenAI, Anthropic, Google, GitHub, Slack, Stripe, AWS, Telegram, Bearer tokens) and literal values in Authorization or API-key headers. Placeholders like `$OPENAI_API_KEY` or `YOUR_KEY` are ignored |
| No error workflow set | A failed automatic run tells nobody | `settings.errorWorkflow` is empty and the workflow starts on its own |
| Stops without an error | A workflow that is switched off, or whose trigger stops firing, produces no run, so no error | It has a schedule, webhook or app trigger |
| Duplicates on retry | Retrying a failed run, or receiving the same webhook twice, repeats every write before the failure | A step that adds, creates or sends, with no Remove Duplicates (previous executions) step and no saved run key |
| AI output read as JSON without a check | Models sometimes return code fences, trailing commas or missing fields | `JSON.parse` in a Code node (outside `try`) or in an expression, fed by an AI node |
| Error branch goes nowhere | "Continue (using error output)" with nothing connected hides the failure | `onError` set to the error output, and output 2 is empty |
| Steps ignore their own errors | The next step gets an error item and the run shows as a success | `onError` set to continue with the regular output, and no later step reads the `error` field |
| Node turned off in n8n 2.x | n8n refuses to publish the workflow ("Unrecognized node type") | Execute Command or Local File Trigger, disabled by default since n8n 2.0 (we confirmed it on 2.50.11) |
| No retry on outside calls | One 429 or 502 fails the run | HTTP Request and AI nodes without Retry On Fail |
| No HTTP timeout | A hung server holds up the run | HTTP Request without a timeout option |
| Open webhook | Anyone with the URL can start it | Webhook authentication set to None |
| Keys that can expire | n8n does not warn before an API key or token expires | Lists the credential types the workflow uses |
| Pinned test data | Real customer data can ship inside a shared JSON | A `pinData` block in the export |
| Leftover steps | Disabled or unconnected nodes confuse the next person | Disabled nodes, and nodes with no connections |

## What we found in 362 public templates

We ran the checker on 362 workflows from the [awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates) collection on GitHub (our copy, rescanned December 24, 2026 after fixing two false positives). Only 9 came out with nothing to fix. The common results:

| Result | Templates |
|---|---:|
| Outside calls with no retry | 301 |
| No error workflow set | 256 |
| Can stop without an error | 213 |
| HTTP requests with no timeout | 181 |
| Can create duplicates on retry | 105 |
| Open webhook | 70 |
| Pinned test data left in the export | 27 |
| Uses a node n8n 2.x turns off (Execute Command) | 6 |
| AI output read as JSON without a check | 7 |

Two caveats. Shared templates usually lose the error-workflow setting on export, so that number says more about how templates are shared than about how people run them. And templates are starting points: a missing retry matters once the workflow runs unattended for a client, not while you are trying it out.

We also ran it on our own free workflows and on our paid pack. It flagged real gaps there too, such as the error-workflow setting that does not survive export, and intake and quote forms that would email the client twice if the same form arrived twice. The next version of the pack ignores an identical submission for 10 minutes; we tested that on n8n 2.50.11 by sending each form twice.

## How to fix the most common results

- **No error workflow, or a workflow that stops without an error:** [n8n Watchdog](/tools/n8n-watchdog/) is free. It has an error-alert workflow you select in each workflow's settings, plus an hourly heartbeat for workflows that should have run but didn't.
- **Duplicates on retry, AI JSON, keys that expire:** [n8n Safe Runs](/tools/n8n-safe-runs/) is free. It has three workflows: a run key that is saved only after your writes succeed, a JSON check that repairs or rejects AI replies, and a reminder before an API key expires.
- **No retry or timeout:** open the node, then Settings > Retry On Fail (3 tries, 2-5 seconds apart). For HTTP Request also set Options > Timeout.

Both free packs were tested on self-hosted n8n 2.50.11 before we published them. Running n8n on your own server? [Our RAM test](/posts/best-vps-for-n8n/#ram-test) shows what it used idle and with 50 runs at once.

If you would rather have a person go through one workflow, the [n8n workflow audit](/n8n-workflow-fix/) is $29 for a written list of fixes, or $59 with the corrected workflow tested on n8n 2.50.11. You get it within 48 hours of payment, and you pay only after we confirm we can help.

## Common n8n errors and what they usually mean

**"Unrecognized node type: n8n-nodes-base.executeCommand" (or Execute Command missing from the node list).** n8n now excludes Execute Command and Local File Trigger by default: the `NODES_EXCLUDE` setting lists both unless you change it. A workflow that uses either one cannot be published. We hit exactly this error on n8n 2.50.11. The documented way back is `NODES_EXCLUDE="[]"` in your environment, then a full restart (on Docker, recreate the container, and give every queue-mode worker the same setting and image). In Docker the command runs inside the n8n container, so the program you call has to exist there. Often the better fix is to replace the step: a Code node for text and data work, HTTP Request for anything with an API. The checker flags both nodes as "Node turned off in n8n 2.x".

**Error workflow not triggering.** The usual causes, roughly in order:
1. You ran the workflow by hand. Manual test runs do not start the error workflow; only real runs from the trigger do.
2. The failing step is set to continue (On Error > Continue), so n8n records the run as a success. The checker reports this as "Steps ignore their own errors" or "Error branch goes nowhere".
3. The error workflow is not selected in this workflow's Settings, or it has no Error Trigger node. The checker reports "No error workflow set".
4. The error workflow itself is not published. On n8n 2.x an unpublished error workflow never runs, even though it is selected and has an Error Trigger. We tested this on n8n 2.50.11 on December 24, 2026: a planted failure from a real webhook run started the error workflow only after we published it. The [Error Trigger page](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger/) of the n8n docs says so since November 2026, but the general error-handling page does not mention it, and older forum answers still say publishing is not needed. The checker cannot see this, because it only reads the workflow you paste.
5. Nothing ran at all: the trigger stopped firing or the workflow was switched off. No run means no error. The checker reports "Stops without an error"; the heartbeat in [n8n Watchdog](/tools/n8n-watchdog/) catches it.

**Workflow not executing or not triggering.** Check that the workflow is active (published); "Workflow is not active and cannot be executed" means it is not. Webhooks have two URLs: the test URL only answers while you click "listen" in the editor, and the production URL only answers while the workflow is active. A Schedule Trigger uses the timezone in the workflow's Settings, which may not be yours.

**Parsing JSON from an AI node fails.** Models wrap JSON in code fences, add a trailing comma or drop a field, and `JSON.parse` throws. The checker flags `JSON.parse` fed by an AI node without a `try`. The JSON check in [n8n Safe Runs](/tools/n8n-safe-runs/) strips fences, repairs the common mistakes and sends anything it cannot read to a "needs review" branch.

**Duplicate rows or a second email after a retry.** Retrying a failed run repeats every step before the failure. The checker flags write and send steps with no guard. Save a run key only after the writes succeed (Safe Runs does this), or use Remove Duplicates set to previous executions.

## Limits

- It reads the JSON, not the running workflow. It cannot see what a Code node does at run time, what an API returns, or whether a credential is still valid.
- Duplicate detection looks for the usual guards (the Remove Duplicates node set to previous executions, or a run key kept in workflow static data). A later step that marks the item as handled (an update or upsert) also counts. A guard built another way, such as a database lookup before insert, will still be flagged, so read that result against your own setup.
- Results are a checklist, not a security audit.

If you build n8n workflows for clients, the [Freelancer Client Pack for n8n](/store/) ($19) has ready workflows for lead intake, quotes and invoice reminders. Run them through this checker too: it is how we found the gaps we are fixing in the next version. Questions or a check you would like added: [contact@aiprofreelancer.com](mailto:contact@aiprofreelancer.com).
