---
title: "Best VPS for Self-Hosted n8n (2026): RAM per Workflow, Queue Mode and Monthly Cost"
date: 2026-10-30
lastmod: 2026-11-30
slug: "best-vps-for-n8n"
summary: "Choose a VPS for n8n by memory, upfront payment, renewal and maintenance responsibility, with Hostinger and UltaHost compared."
draft: false
description: "Best VPS for self-hosted n8n: Hostinger KVM 1 vs KVM 2, UltaHost alternatives, RAM planning, monthly-equivalent prices and a practical workload check."
keywords: ["best vps for n8n", "n8n ram requirements", "n8n hosting cost", "self hosted n8n vps"]
categories: ["VPS Hosting", "Hosting Guide"]
tags: ["vps", "hostinger", "n8n", "automation"]
toc: true
cover:
  image: "/images/thumbs/best-vps-for-n8n.webp"
  alt: "Best VPS for Self-Hosted n8n: aiprofreelancer.com guide cover"
  relative: false
---

**For most self-hosters, Hostinger KVM 2 is the practical starting pick: it lists 2 vCPU and 8 GB RAM for $8.79/month equivalent, billed as $210.96 for 24 months. Choose KVM 1 for one light workflow, or KVM 4 when you will run a database and queue workers together.** There is no reliable RAM-per-workflow number: payload size, Code nodes and overlapping executions matter more than workflow count.

**[Compare Hostinger VPS plans](https://www.hostinger.com/refer?REFERRALCODE=ACFTUNGSAAEO "affiliate")**

*Affiliate disclosure: purchase links may earn us a commission at no extra cost to you. [Read our disclosure](/affiliate-disclosure/).*

Based on official provider prices and n8n documentation checked November 30, 2026. This is a sizing and cost comparison, not a performance test.

{{< picks title="Which one should you pick?" checked="Nov 30, 2026" >}}
{{% pick rank="1" label="Best for daily production workflows" name="Hostinger KVM 2" price="$8.79/mo equivalent; $210.96 for 24 months" renew="$14.99/mo; $359.76 per 24 months" note="24-month term is paid upfront" %}}Choose this for a self-managed n8n instance with a local database and occasional overlapping jobs. It lists 2 vCPU and 8 GB RAM, while the smaller KVM 1 has one vCPU. **[Compare Hostinger VPS plans](https://www.hostinger.com/refer?REFERRALCODE=ACFTUNGSAAEO "affiliate")**{{% /pick %}}
{{% pick label="Choose a lean first server" name="Hostinger KVM 1" price="$6.49/mo equivalent; $155.76 for 24 months" renew="$11.99/mo; $287.76 per 24 months" note="24-month term is paid upfront" %}}Pick this for one low-volume workflow that mostly calls external APIs and has little execution overlap. It lists 4 GB RAM but only one vCPU, so leave room for Linux and Docker. **[Start with Hostinger KVM 1](https://www.hostinger.com/refer?REFERRALCODE=ACFTUNGSAAEO "affiliate")**{{% /pick %}}
{{% pick label="Choose more room for a local queue stack" name="Hostinger KVM 4" price="$12.99/mo equivalent; $311.76 for 24 months" renew="$28.99/mo; $695.76 per 24 months" note="24-month term is paid upfront" %}}Choose it when monitoring shows that n8n, PostgreSQL, Redis and worker containers need more room on one VPS. Queue mode separates work into workers, but one machine still shares its CPU, RAM and failure risk. **[Compare Hostinger VPS plans](https://www.hostinger.com/refer?REFERRALCODE=ACFTUNGSAAEO "affiliate")**{{% /pick %}}
{{% pick label="Choose managed-server support" name="UltaHost VPS Professional" price="$15.87/mo equivalent; $380.88 for 24 months" renew="$15.87/mo; $380.88 per 24 months" note="The provider lists a 2-year term and managed server" %}}Choose this only if you value a managed-server offer and confirm that its support covers your Docker and n8n tasks. It lists 3 CPU cores and 4 GB RAM. **[Compare UltaHost VPS plans](https://ultahost.com/#art52hz "affiliate")**{{% /pick %}}
{{< /picks >}}

## Size memory by workload, not workflow count

n8n does not publish a fixed RAM allowance per workflow. Its [memory troubleshooting guide](https://docs.n8n.io/hosting/scaling/memory-errors/), checked November 30, 2026, identifies large JSON or binary payloads, Code nodes, execution data loaded in the editor and simultaneous executions as sources of memory pressure. A small webhook workflow and a file-processing workflow do not use the same amount of memory.

| What you will run | Plan to evaluate | The decision |
|---|---|---|
| One low-volume automation using external APIs, little overlap | Hostinger KVM 1, 1 vCPU / 4 GB | Lowest first invoice here; watch memory and CPU before adding jobs |
| n8n plus PostgreSQL and daily business workflows | Hostinger KVM 2, 2 vCPU / 8 GB | More room for the database and overlapping work; no execution-count guarantee |
| Main process, PostgreSQL, Redis and one or more workers on the same VPS | Hostinger KVM 4, 4 vCPU / 16 GB | Consider when load monitoring justifies the extra allocation; services still share one host |
| You want server administration help and can accept a higher bill | UltaHost Professional, 3 cores / 4 GB | Ask support to confirm Docker and n8n coverage before ordering |

Treat those as shortlists, not minimums for every instance. Start with one representative workload, check host and container memory during the largest payload and overlapping runs, then adjust concurrency or batch size before paying for a larger VPS. For a broader Docker resource checklist, see [Best Cheap VPS for Docker](/posts/best-vps-for-docker/); for app-by-app memory sizing, see [How Much VPS RAM Do You Need?](/posts/how-to-choose-vps-ram/).

## Queue mode changes the stack

Queue mode uses Redis to pass jobs from the main n8n process to workers. n8n's [queue-mode guide](https://docs.n8n.io/hosting/scaling/queue-mode/), checked November 30, 2026, says SQLite is not recommended in queue mode and documents Redis plus PostgreSQL. These can run as containers on the same VPS, so Redis and PostgreSQL have no separate software license charge in this cost model; they still consume the VPS memory, CPU and disk. A separate managed database or Redis service would add a provider charge and is not included.

Queue mode is available in Community Edition, while n8n lists Business features such as queue-mode scaling separately. The [official pricing page](https://n8n.io/pricing/), checked November 30, 2026, lists the self-hosted Business plan at EUR 667/month billed annually, with 40,000 workflow executions. Do not add this plan just to install Redis and a worker; price it if you specifically need Business features. A [Community Edition queue-mode discussion](https://community.n8n.io/t/are-workers-available-in-community-edition/128169) confirms the distinction between setting up queue mode and the licensed workers monitoring screen.

If the same server will also run business apps next to n8n, size them separately: see the [Odoo ERP VPS guide](/posts/best-vps-for-odoo-erp/) for an ERP with PostgreSQL, or the [Nextcloud VPS guide](/posts/best-vps-for-nextcloud/) for file sync, where storage, not RAM, usually sets the plan.

## The real bill through 12, 24 and 36 months

The totals below show cash invoices, not a monthly average multiplied by elapsed months. The provider cards offer 24-month terms paid upfront. At month 24, the renewal invoice pays for the next 24 months, so the month-36 column includes that full invoice and covers service through month 48.

| Plan | First 24-month invoice | Renewal at month 24 | Cash by month 12 | Cash by month 24 | Cash by month 36 |
|---|---:|---:|---:|---:|---:|
| Hostinger KVM 1, 1 vCPU / 4 GB | $155.76 ($6.49 x 24) | $287.76 ($11.99 x 24) | $155.76 | $155.76 | $443.52 |
| Hostinger KVM 2, 2 vCPU / 8 GB | $210.96 ($8.79 x 24) | $359.76 ($14.99 x 24) | $210.96 | $210.96 | $570.72 |
| Hostinger KVM 4, 4 vCPU / 16 GB | $311.76 ($12.99 x 24) | $695.76 ($28.99 x 24) | $311.76 | $311.76 | $1,007.52 |
| UltaHost Professional, 3 cores / 4 GB | $380.88 ($15.87 x 24) | $380.88 ($15.87 x 24) | $380.88 | $380.88 | $761.76 |

The price inputs come from [Hostinger's official VPS pricing](https://www.hostinger.com/vps-hosting?REFERRALCODE=ACFTUNGSAAEO) and [UltaHost's official VPS pricing](https://ultahost.com/vps-hosting#art52hz), checked November 30, 2026. UltaHost's pricing selector lists a 2-year term and shows the same monthly rate at renewal. Taxes and any checkout-only changes are excluded; confirm the final invoice before paying.

For a qualifying personal or organizational deployment, n8n Community Edition costs $0. The n8n [license guidance](https://support.n8n.io/article/can-i-use-your-license-for-my-use-case), checked November 30, 2026, also allows client work when you build and edit workflows on your own instance and clients only receive outputs. If clients can build or configure workflows, n8n says a commercial license is required; its Enterprise pricing is quote-based, so that use case cannot be added to these totals from a public price. The cost table assumes Community Edition and Redis/PostgreSQL running on the VPS. Separate backups, a custom domain, paid API/model usage, taxes and managed add-on services are optional or workload-specific and are excluded.

If you need n8n's self-hosted Business features, the current public price is EUR 667/month on annual billing, or EUR 8,004 per 12 months. That adds EUR 16,008 over 24 months or EUR 24,012 over 36 months, before tax. Keep this license cost separate from the USD VPS invoices above. A commercial license for a customer-facing product may need a sales quote, so confirm the required tier with n8n rather than treating Business as a universal license price.

**[Compare Hostinger VPS plans for n8n](https://www.hostinger.com/refer?REFERRALCODE=ACFTUNGSAAEO "affiliate")**

Once n8n is running, the first useful thing for most freelancers is client admin: enquiries, quotes and invoice reminders. We built and tested three ready-to-import workflows for that, explained step by step in [n8n for freelancers: leads, quotes and invoice reminders](/posts/n8n-freelancer-client-workflows/).

## Questions n8n users ask

These short answers address recurring public questions about 2 GB VPS failures, queue-mode costs and hosting the database beside n8n: [2 GB server install killed](https://www.reddit.com/r/n8n/comments/1u4k7ar/which_is_the_best_server_to_deploy_n8n_workflow_on/), [queue mode and extra costs](https://www.reddit.com/r/n8n/comments/1qkw9xz/do_i_need_to_pay_additional_costs_for_selfhosted/) and [n8n with Postgres on one VPS](https://www.reddit.com/r/n8n/comments/1jcvfxb).

### Is 2 GB RAM enough for self-hosted n8n?

It can run a small setup, but leaves less room for Linux, Docker and a database. One community post describes an install killed on a 2 GB server. Start at 4 GB if the workflows matter, then size up from observed peak usage rather than workflow count.

### Does queue mode require a paid n8n plan?

The documented queue setup uses Redis, PostgreSQL and worker processes; the software can run on the same VPS. Community Edition supports queue mode. n8n's Business plan adds separately licensed scaling and collaboration features, so check the feature list before treating Business as a required cost.

### Do Redis and PostgreSQL need separate servers?

No. For a small deployment they can run beside n8n as containers on one VPS, with no separate software license cost. They do use the same host resources. Separate servers make sense only when you need that isolation and have included their service fees in your budget.

### Why can memory run out when I have only a few workflows?

Workflow count misses the size and timing of each execution. Large binary or JSON data, Code nodes, editor history and concurrent runs can raise memory use. Reduce payloads or concurrency and check memory during a busy run before upgrading.

### Can I use Community Edition for client automations?

Yes, when you operate the workflows and clients receive only their outputs. If clients can access n8n or configure workflow logic, the license guidance requires a commercial license. Confirm the exact arrangement with n8n before selling access.

Not sure self-hosting beats n8n Cloud for your volume? Run the [n8n Cloud vs self-hosted cost calculator](/tools/n8n-cloud-vs-self-hosted-cost/). For a plan-only comparison, read [Hostinger KVM 1 vs KVM 2](/posts/hostinger-kvm1-vs-kvm2-2026/). Keep the decision tied to your largest payload, concurrency, renewal invoice and who will maintain backups.
