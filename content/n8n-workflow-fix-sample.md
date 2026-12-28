---
robotsNoIndex: true  # 28/12/2026 an khoi Google (danh sach tools/gsc/danh-sach-giu-gop-an-2812.md); dao lai: xoa dong nay
title: "Sample n8n Workflow Audit: Website Leads to Google Sheets"
date: 2026-12-23
lastmod: 2026-12-24
url: "/n8n-workflow-fix/sample-report/"
draft: false
description: "A sample of the $29/$59 n8n workflow audit, run on a public lead-capture template: 7 problems, the fixes, and 5 test cases on n8n 2.50.11."
ShowToc: false
ShowReadingTime: false
ShowShareButtons: false
hidemeta: true
author: "Tung Pham"
---

**This is a sample, not a client order.** We ran our own audit + fix process on a public template from the [awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates) collection on GitHub, to show what you get. Section headings and test results are exactly as a client would receive them.
Reviewed December 23, 2026 on self-hosted n8n 2.50.11.

**What it should do:** a website form posts a lead to a webhook. The lead is saved to Google Sheets, you get a Telegram alert and the visitor gets a thank-you email from your Gmail.

**Summary:** it works on a clean test. In normal use it has two real risks. Anyone who finds the webhook URL can make your Gmail send email to any address. And the Telegram alert fails as soon as a visitor types a `*` or `_`. Five more issues are smaller. All seven are fixed in the corrected version, and all 5 test cases pass.

## Problems, most serious first

### 1. Your Gmail can be made to send email to any address (high)
**Where:** Nuovo lead dal sito (Webhook) → Email di cortesia al cliente (Gmail). Node names are in Italian, as in the original template.
**Why it matters:** the webhook has no authentication, and the email goes to whatever address was posted, without any check. A bot that finds the URL can send hundreds of "thank you" emails from your account to strangers. Google may then limit or suspend the account, and every bot submission also adds a row to your sheet.
**Fix:**
- Add a Code step after the Set node that rejects addresses that are not valid emails.
- Add a hidden honeypot field (`website`) to your form and drop any submission that fills it in.
- Ignore the same email and message if they arrive again within 10 minutes.
- Header authentication would also work if your form posts from a server. If it posts from the browser, the header value is visible in the page source, so it protects nothing.

### 2. The Telegram alert fails on ordinary messages (high)
**Where:** Avvisami su Telegram, Additional Fields > Parse Mode = Markdown.
**Why it matters:** the visitor's name and message are inserted into Markdown. A single `_` or `*`, as in `sito_web`, is unbalanced Markdown, and Telegram rejects the request with "can't parse entities". This is documented Telegram behaviour for the Markdown parse mode. We did not test it against a real bot. The run then fails after the row was saved, so you get no alert for that lead.
**Fix:** remove Parse Mode and send plain text. If you want bold labels, keep the labels in the template and escape the visitor's text first.

### 3. The visitor sees "success" even when nothing was saved (medium)
**Where:** Webhook, Respond = Immediately (the default).
**Why it matters:** the form gets a 200 before Google Sheets is called. If Sheets is down or the token expired, the lead is lost and the visitor believes it was sent.
**Fix:** set Respond to "Using 'Respond to Webhook' node". Answer 200 only after the row is saved, and answer 400 for an invalid email so the form can show an error.

### 4. A double click on the form creates two rows and two emails (medium)
**Where:** the whole chain. There is no duplicate check.
**Why it matters:** a double click or a browser retry runs the workflow twice.
**Fix:** use the same 10-minute check as in item 1. Store the key (email + message) in workflow static data, and store it only after the row is saved. That way a failed save does not block the visitor from sending again. n8n saves static data only when the run succeeds and only on the published workflow, not in test runs ([n8n docs](https://docs.n8n.io/code/cookbook/builtin/get-workflow-static-data/)).

### 5. One timeout from Google loses the lead (medium)
**Where:** Salva nel Registro Lead, Avvisami su Telegram, Email di cortesia al cliente.
**Fix:** open each node, then Settings > Retry On Fail: 3 tries, 3000 ms apart.

### 6. Nobody hears about a failed run (medium)
**Where:** Workflow settings > Error Workflow is empty.
**Fix:** create an error workflow and select it here. The free [n8n Watchdog](/tools/n8n-watchdog/) includes one. Publish it too: on n8n 2.x an unpublished error workflow never runs.

### 7. Small things
- `$now.format('dd/MM/yyyy HH:mm')` uses the server's time zone. Set the workflow's time zone in Settings if your server runs on UTC.
- The email address is now lower-cased and trimmed before it is saved, so "Maria@Example.com " and "maria@example.com" count as the same lead.

## What we tested (corrected version, n8n 2.50.11)
Google Sheets, Telegram and Gmail were replaced by a local test server. The retry settings were kept, so the logic and the retries are real.

| Test | Result |
|---|---|
| Valid lead, first Sheets call fails | Retried once. Saved, alert and email sent once, form got 200 |
| Name and message containing `*` and `_` | Sent as plain text |
| Same lead again within 10 minutes | Form got 200, nothing saved or sent |
| Invalid email | Form got 400, no email sent |
| Honeypot field filled | Form got 200, nothing saved or sent |

## What we could not test
- Your real sheet: column names must match Data, Nome, Email, Telefono, Messaggio, Stato.
- Your Gmail and Telegram credentials, and your bot's chat ID.
- Whether your form can add the hidden `website` field (one line of HTML).

**A client gets:** this report within 48 hours of payment, plus (on the $59 option) the corrected workflow JSON. For this public sample we publish only the report; the original template is in the collection linked above.

[Back to the n8n workflow audit](/n8n-workflow-fix/)
