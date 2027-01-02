---
title: "Best VPS for n8n (2026): RAM Test and Real Cost"
date: 2026-10-30
lastmod: 2027-01-02
pricesChecked: 2026-12-29  # Hostinger, UltaHost (tab 2 nam), Kamatera, Hetzner doc lai 29/12; Contabo Cloud VPS 6 doc 31/12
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

**For daily production workflows, Hostinger KVM 2 (2 vCPU, 8 GB, $8.79/month equivalent, $210.96 for 24 months) is the safer start: our tests used 2 CPUs and stayed under 1 GB of memory, so the second core matters more than the 8 GB. KVM 1 (1 vCPU, 4 GB, $6.49/month equivalent, $155.76 for 24 months) has the memory for a light setup, but we did not test overlapping runs on one core. KVM 4 is for a database plus queue workers.** In [our test](#ram-test), n8n used about 387 MB at rest and peaked at 929 MB with 50 runs at once, so KVM 1's 4 GB is enough to start with light work. Payload size, Code nodes and overlapping runs matter more than how many workflows you have.

**[Compare Hostinger VPS plans](https://www.hostinger.com/vps-hosting)**

*Affiliate disclosure: purchase links may earn us a commission at no extra cost to you. [Read our disclosure](/affiliate-disclosure/).*

Prices rechecked on the official pages December 29, 2026; n8n docs checked December 24, 2026. The RAM figures come from [our own tests](#ram-test), with SQLite and [with PostgreSQL](#postgres-test).

{{< picks title="Which one should you pick?" checked="Dec 29, 2026" >}}
{{% pick rank="1" label="Best for daily production workflows" name="Hostinger KVM 2" price="$8.79/mo equivalent; $210.96 for 24 months" renew="$14.99/mo; $359.76 per 24 months" note="24-month term is paid upfront" %}}Choose this for a self-managed n8n instance with a local database and occasional overlapping jobs. It lists 2 vCPU and 8 GB RAM, while the smaller KVM 1 has one vCPU. **[Compare Hostinger VPS plans](https://www.hostinger.com/vps-hosting)**{{% /pick %}}
{{% pick label="Choose a lean first server" name="Hostinger KVM 1" price="$6.49/mo equivalent; $155.76 for 24 months" renew="$11.99/mo; $287.76 per 24 months" note="24-month term is paid upfront" %}}Pick this for one low-volume workflow that mostly calls external APIs and has little execution overlap. It lists 4 GB RAM but only one vCPU, so leave room for Linux and Docker. **[Start with Hostinger KVM 1](https://www.hostinger.com/vps-hosting)**{{% /pick %}}
{{% pick label="Choose more room for a local queue stack" name="Hostinger KVM 4" price="$12.99/mo equivalent; $311.76 for 24 months" renew="$28.99/mo; $695.76 per 24 months" note="24-month term is paid upfront" %}}Choose it when monitoring shows that n8n, PostgreSQL, Redis and worker containers need more room on one VPS. Queue mode separates work into workers, but one machine still shares its CPU, RAM and failure risk. **[Compare Hostinger VPS plans](https://www.hostinger.com/vps-hosting)**{{% /pick %}}
{{% pick label="Choose managed-server support" name="UltaHost VPS Professional" price="$15.87/mo equivalent; $380.89 for 24 months" renew="$15.87/mo for 2 years" note="2-year term; the page opens on the 3-year term ($13.23/mo, $476.29)" %}}Choose this only if you value a managed-server offer and confirm that its support covers your Docker and n8n tasks. It lists 3 CPU cores and 4 GB RAM. **[Compare UltaHost VPS plans](https://ultahost.com/#art52hz "affiliate")** (affiliate link){{% /pick %}}
{{< /picks >}}

## Size memory by workload, not workflow count

n8n does not publish a fixed RAM allowance per workflow. Its [memory troubleshooting guide](https://docs.n8n.io/hosting/scaling/memory-errors/), checked December 24, 2026, identifies large JSON or binary payloads, Code nodes, execution data loaded in the editor and simultaneous executions as sources of memory pressure. A small webhook workflow and a file-processing workflow do not use the same amount of memory.

| What you will run | Plan to evaluate | The decision |
|---|---|---|
| One low-volume automation using external APIs, little overlap | Hostinger KVM 1, 1 vCPU / 4 GB | Lowest first invoice of the KVM plans; watch memory and CPU before adding jobs |
| n8n plus PostgreSQL and daily business workflows | Hostinger KVM 2, 2 vCPU / 8 GB | More room for the database and overlapping work; no execution-count guarantee |
| Main process, PostgreSQL, Redis and one or more workers on the same VPS | Hostinger KVM 4, 4 vCPU / 16 GB | Consider when load monitoring justifies the extra allocation; services still share one host |
| You want server administration help and can accept a higher bill | UltaHost Professional, 3 cores / 4 GB | Ask support to confirm Docker and n8n coverage before ordering |

Treat those as shortlists, not minimums for every instance. Start with one representative workload, check host and container memory during the largest payload and overlapping runs, then adjust concurrency or batch size before paying for a larger VPS. Hostinger's own [n8n requirements guide](https://www.hostinger.com/tutorials/n8n-vps-requirements/) uses memory that stays above 75-80% as the sign to upgrade; our 50-run peak was 929 MB of a 4 GB limit. For a broader Docker resource checklist, see [Best Cheap VPS for Docker](/posts/best-vps-for-docker/); for app-by-app memory sizing, see [How Much VPS RAM Do You Need?](/posts/how-to-choose-vps-ram/).

## Our RAM test: n8n on a 4 GB limit (December 21, 2026) {#ram-test}

We ran n8n 3.6.4 in Docker with its default SQLite database, capped at 4 GB of memory and 2 CPUs. The test workflow took a webhook call, built 4,000 records in a Code node and sent back about 1 MB of JSON. We called it many times at once, did each step twice, and recorded the highest memory use.

| What ran | n8n memory | Result |
|---|---:|---|
| 1 minute after start | 735 MB | Still settling |
| 5 minutes after start, idle | 387 MB | |
| 10 runs at once | 489-576 MB peak | 10 of 10 finished, about 1 second |
| 25 runs at once | 661-722 MB peak | 25 of 25 finished, about 2 seconds |
| 50 runs at once | 852-929 MB peak | 50 of 50 finished, about 3 seconds |
| 20 seconds after the last run | 394 MB | Back to idle level |

What we took from it:

- **4 GB is enough to start.** Even with 50 runs at once, n8n stayed under 1 GB. Linux, a reverse proxy and any database you add need their own share.
- **Don't judge it in the first minute.** With SQLite, n8n used almost twice as much memory right after starting as it did five minutes later (in the PostgreSQL test below it was flat at about 400 MB).
- **Restarts are short.** After a container restart, webhooks answered again in 21 seconds. Calls that arrive during that gap fail unless the sender tries again.

*Limits: a mini PC with an Intel N100 processor, not a rented VPS; one small workflow; no PostgreSQL, file handling or AI steps. Large files and AI agents can use far more. A VPS will have a different CPU speed.*

## Second test: n8n with PostgreSQL, plus a backup and restore (December 29, 2026) {#postgres-test}

We repeated the test with n8n 3.6.8 on PostgreSQL 17 instead of SQLite, again capped at 4 GB and 2 CPUs, with every successful run saved to the database. The workflow was the same: a webhook call, 4,000 records built in a Code node, about 1.1 MB of JSON sent back.

| What ran | n8n memory | PostgreSQL memory |
|---|---:|---:|
| 1 minute after start | 400 MB | 86 MB |
| 5 minutes after start, idle | 401 MB | 87 MB |
| 10 runs at once | 515-536 MB peak | 90-107 MB |
| 25 runs at once | 612-659 MB peak | 94-112 MB |
| 50 runs at once | 723-740 MB peak | 105-122 MB |
| 20 seconds after the last run | 469 MB | 121 MB |

All 170 test runs finished (the database holds 171 because one more call checked the webhook after a restart). Together, n8n and PostgreSQL stayed under 900 MB. On paper that fits a 2 GB plan, but Linux, Docker, a reverse proxy and larger payloads need room too, so 4 GB is still the safer start (see the FAQ below).

Then we tested a backup. After 171 saved runs the database was 52 MB. `pg_dump -Fc` took 3.1 seconds and wrote a 23 MB file. Restoring it into a fresh PostgreSQL container took 9.3 seconds, and a new n8n container pointed at the restored database answered the webhook again 9 seconds after it started, with all 171 runs and the workflow in place.

**The backup alone is not enough.** When we started n8n on the restored database with a different `N8N_ENCRYPTION_KEY`, it refused to start at all and exited with an error saying a stored key could not be read with this encryption key. Keep the encryption key with every database backup, and test a restore before you need one.

*Limits: same N100 mini PC, not a rented VPS; one small workflow; memory peaks come from samples taken every second or two, so a very short spike could be missed. Execution history grows the database: about 0.3 MB per saved run here, because each run stored its 4,000 records. Pruning settings keep that in check (on SQLite, pruned space is only freed after a VACUUM, for example with `DB_SQLITE_VACUUM_ON_STARTUP=true`).*

## Queue mode changes the stack

Queue mode uses Redis to pass jobs from the main n8n process to workers. n8n's [queue-mode guide](https://docs.n8n.io/hosting/scaling/queue-mode/), checked December 24, 2026, documents Redis plus PostgreSQL, and its [production requirements](https://docs.n8n.io/deploy/host-n8n/install-options/production-requirements) say SQLite isn't supported in queue mode (checked December 31, 2026). These can run as containers on the same VPS, so Redis and PostgreSQL have no separate software license charge in this cost model; they still consume the VPS memory, CPU and disk. A separate managed database or Redis service would add a provider charge and is not included.

Queue mode works in Community Edition. n8n's [pricing page](https://n8n.io/pricing/) also lists "Queue mode for scaling" under the self-hosted Business plan (checked December 24, 2026), but you don't need Business just to run Redis and a worker; a [Community Edition queue-mode discussion](https://community.n8n.io/t/are-workers-available-in-community-edition/128169) explains the difference.

## The real bill through 12, 24 and 36 months

The totals below show cash invoices, not a monthly average multiplied by elapsed months. The provider cards offer 24-month terms paid upfront. At month 24, the renewal invoice pays for the next 24 months, so the month-36 column includes that full invoice and covers service through month 48.

| Plan | First 24-month invoice | Renewal at month 24 | Cash by month 12 | Cash by month 24 | Cash by month 36 |
|---|---:|---:|---:|---:|---:|
| Hostinger KVM 1, 1 vCPU / 4 GB | $155.76 ($6.49 x 24) | $287.76 ($11.99 x 24) | $155.76 | $155.76 | $443.52 |
| Hostinger KVM 2, 2 vCPU / 8 GB | $210.96 ($8.79 x 24) | $359.76 ($14.99 x 24) | $210.96 | $210.96 | $570.72 |
| Hostinger KVM 4, 4 vCPU / 16 GB | $311.76 ($12.99 x 24) | $695.76 ($28.99 x 24) | $311.76 | $311.76 | $1,007.52 |
| UltaHost Professional, 3 cores / 4 GB | $380.89 | $380.88 ($15.87 x 24) | $380.89 | $380.89 | $761.77 |

### What we do not like about these plans

- **The renewal jump is big.** At renewal KVM 1 goes from $6.49 to $11.99 a month (+85%), KVM 2 from $8.79 to $14.99 (+71%) and KVM 4 from $12.99 to $28.99 (+123%). Budget for the renewal price, not the first invoice.
- **You pay 24 months up front.** The low monthly figure only exists on that term. If you are not sure n8n will stick, the hourly option below costs more per month but less at the start.
- **KVM 1 has one vCPU.** Our 50-run burst fit in memory, but on one core bursts wait for each other.
- **Self-managed means you are the admin.** Updates, backups and a failed container at 3 a.m. are yours. UltaHost's managed offer costs more and you still need to confirm it covers Docker and n8n.

The price inputs come from [Hostinger's official VPS pricing](https://www.hostinger.com/vps-hosting) and [UltaHost's official VPS pricing](https://ultahost.com/vps-hosting#art52hz), checked December 24 and again December 29, 2026 (UltaHost on its 2-year tab; the page opens on the 3-year term, $13.23 a month, $476.29 upfront). UltaHost lists the same $15.87 monthly rate at renewal; the renewal total is our multiplication. Taxes are excluded. UltaHost says some locations add a monthly fee, shown next to each location at checkout.

**If you would rather not pay 24 months upfront:** Kamatera bills cloud servers monthly (prepaid) or hourly, and hourly servers are billed by the minute, with no long-term contract. Its [pricing page](https://www.kamatera.com/pricing/) starts at $4 a month for a Type A server (1 vCPU, 1 GB RAM, no guaranteed resources). A Type B (General Purpose) server with 2 vCPU is $25 a month with 2 GB and $39 with 4 GB (checked January 2, 2027). Twelve months of the 4 GB size come to $468 ($39 x 12) before any extra disk or traffic (20 GB of storage is included), so pick Kamatera for no upfront term, not for a lower total. In our test n8n alone peaked at 929 MB with 50 runs at once, so 1 GB leaves no room for Linux and Docker: price a 2 GB or 4 GB configuration before you order. Kamatera's 30-day free trial covers one server worth up to $100 (card required), so you can test the size first. [Price a Kamatera server](https://go.cloudwm.com/visit/?bta=37743&brand=kamatera "affiliate") (affiliate link).

**If you want the most RAM per dollar and can run Linux yourself:** Contabo's [Cloud VPS 6](https://contabo.com/en-us/vps/) lists 6 vCPU cores, 12 GB RAM and 200 GB SSD for $8.46 a month for the first 24 months, against a $9.95 list price, with no setup fee on the 24-month term (checked December 31, 2026; the page does not show the price after 24 months). That is far more memory than the 929 MB n8n used in our 50-run test, so PostgreSQL and a few workers fit beside it. It is an unmanaged server: updates, backups and Docker are your job. [Configure Contabo Cloud VPS 6](https://www.kqzyfj.com/click-101915678-17410641 "affiliate") (affiliate link).

For a qualifying personal or organizational deployment, n8n Community Edition costs $0. The n8n [license guidance](https://support.n8n.io/article/can-i-use-your-license-for-my-use-case), checked December 24, 2026, also allows client work when you build and edit workflows on your own instance and clients only receive outputs. If clients can build or configure workflows, n8n says a commercial license is required; its Enterprise pricing is quote-based, so that use case cannot be added to these totals from a public price. The cost table assumes Community Edition and Redis/PostgreSQL running on the VPS. Separate backups, a custom domain, paid API/model usage, taxes and managed add-on services are optional or workload-specific and are excluded.

**[Compare Hostinger VPS plans for n8n](https://www.hostinger.com/vps-hosting)**

Once n8n is running, the first useful thing for most freelancers is client admin: enquiries, quotes and invoice reminders. We built and tested three ready-to-import workflows for that, explained step by step in [n8n for freelancers: leads, quotes and invoice reminders](/posts/n8n-freelancer-client-workflows/).

## Self-hosting, n8n Cloud or Make?

Self-hosted Community Edition has no per-run fee: you pay for the VPS and your own time. To see which is cheaper at your volume, use the [n8n Cloud vs self-hosted cost calculator](/tools/n8n-cloud-vs-self-hosted-cost/), or read [Make vs n8n vs Zapier](/posts/make-vs-n8n-vs-zapier-freelancers/) for the bill at 1, 5 and 10 clients. If you'd rather not run a server at all, **[try Make Core](https://www.make.com/en/register?pc=aiprofreelancer "affiliate")**.

## How to set up n8n on a Hostinger VPS in 15 minutes

Hostinger also sells VM plans with n8n preinstalled on its [n8n hosting page](https://www.hostinger.com/vps/n8n-hosting). VM 1 and VM 2 cost less upfront than KVM 1 and KVM 2, starting at $119.76 for 24 months on n8n VM 1, checked December 28, 2026. VM 1 has the same RAM as KVM 1 with less disk; VM 2 has less RAM and disk than KVM 2: VM 2 has 6 GB, KVM 2 has 8 GB. For 8 GB, KVM 2 at $210.96 is cheaper than VM 3 at $239.76. Every price below is for a 24-month term paid upfront:

| Plan | vCPU / RAM / NVMe | Intro price | First invoice (24 months) | Renewal |
|---|---|---:|---:|---:|
| VM 1 | 1 / 4 GB / 40 GB | $4.99/mo | $119.76 | $9.99/mo |
| VM 2 | 2 / 6 GB / 80 GB | $6.99/mo | $167.76 | $12.99/mo |
| VM 3 | 3 / 8 GB / 120 GB | $9.99/mo | $239.76 | $15.99/mo |
| VM 4 | 4 / 10 GB / 160 GB | $11.99/mo | $287.76 | $18.99/mo |

VM 1 has the same 4 GB as our test above, but one vCPU instead of two, so expect bursts to take longer. Pick VM 2 for several clients or AI-agent workflows, and VM 3 or larger for a small queue-mode setup with one worker; our sizing table uses KVM 4 when PostgreSQL, Redis and several workers share the server.

1. **Choose the n8n template.** At checkout, pick the n8n template, or the "n8n with queue mode" template if you need workers.
2. **Create the owner account.** Open the n8n address shown in hPanel and set up the owner login straight away. Until you do, anyone who finds the URL can claim the instance.
3. **Point your own domain.** Add an A record from a subdomain such as `n8n.yourdomain.com` to the VPS IP, then follow Hostinger's guide to change the n8n domain so HTTPS and webhook URLs use it.
4. **Keep server settings out of workflows.** Store API keys for nodes in n8n's encrypted credentials, not in workflow fields. Keep n8n's data folder (`/home/node/.n8n`) on a Docker volume so its encryption key survives updates. If you move the key into `.env`, copy the existing key; never generate a new one, or n8n will not start and saved credentials become unreadable. Put server settings in the `.env` file next to n8n's `docker-compose.yml`, reference them as `${NAME}` in the compose file, then run `docker compose up -d`.
5. **Update monthly, after a snapshot, to a version you chose.** Pin the image to a version (for example `n8nio/n8n:3.6.8`, not `latest`), read the release notes, take a VPS snapshot, change the tag, then run `docker compose pull && docker compose up -d`. Webhooks stop answering while the container restarts (9-21 seconds in our tests), so calls fail unless the sender retries. Before a major version jump (for example 2.x to 3.x), read n8n's migration notes first.
6. **Back up the database and the key together.** A nightly database dump (`pg_dump -Fc`; for SQLite, stop the container or use `sqlite3 database.sqlite ".backup backup.sqlite"` rather than copying the live file), stored off the server together with `N8N_ENCRYPTION_KEY` and `.env`, plus a weekly snapshot. Snapshots stay with the provider and can be lost with the server, so they don't replace an off-server copy. Workflow JSON exports are useful but carry no credentials or history. In [our restore test](#postgres-test) the dump restored fine, and n8n refused to start with the wrong key.

Common mistakes:

- Running AI-agent workflows on 4 GB with no swap.
- Testing with the test webhook URL and forgetting to activate the workflow, so the production URL never fires.
- Sharing one set of credentials across several clients.

### Five settings to check in the first week {#first-week-settings}

Most "my workflow stopped" questions on a fresh VPS come from defaults, not from the server size. These are the five we check first, with the default values from n8n's documentation (read December 24, 2026):

| Setting | Default | What goes wrong if you leave it |
|---|---|---|
| `GENERIC_TIMEZONE` | `America/New_York` | Schedule nodes fire at the wrong local hour. Set it to your own zone, for example `Asia/Ho_Chi_Minh` or `Europe/London`. |
| `N8N_WEBHOOK_URL` (older name `WEBHOOK_URL`, deprecated from n8n 2.35.0) | none, built from host, protocol and port | Behind a reverse proxy the editor shows an internal address on port 5678, so the URL you paste into Stripe or a form tool never reaches n8n. Set it to `https://n8n.yourdomain.com/`. |
| `EXECUTIONS_DATA_PRUNE`, `EXECUTIONS_DATA_MAX_AGE`, `EXECUTIONS_DATA_PRUNE_MAX_COUNT` | `true`, 336 hours (14 days), 10,000 runs | Pruning is on by default. If an old guide told you to turn it off, the database keeps growing until the disk fills. If you need longer history for debugging, raise the age instead. |
| `NODES_EXCLUDE` | Execute Command and Local File Trigger are excluded | Imported workflows that use Execute Command fail with an unrecognized node error. A separate npm install of n8n 2.50.11 that we tested rejected it the same way. Replace the step with a Code or HTTP Request node, or set `NODES_EXCLUDE="[]"` only if you accept shell access from workflows. |
| `N8N_ENCRYPTION_KEY` | random key created on first launch, saved in `~/.n8n` | Lose it and n8n cannot decrypt your saved credentials; in [our restore test](#postgres-test), n8n 3.6.8 would not even start on a restored database with the wrong key. Copy it into your `.env` backup. In queue mode every worker needs the same key. |

Sources: n8n docs for [timezone](https://docs.n8n.io/hosting/configuration/environment-variables/timezone-localization/), [webhook URL behind a proxy](https://docs.n8n.io/hosting/configuration/configuration-examples/webhook-url/), [execution data](https://docs.n8n.io/hosting/scaling/execution-data/), [nodes](https://docs.n8n.io/hosting/configuration/environment-variables/nodes/) and the [encryption key](https://docs.n8n.io/hosting/configuration/configuration-examples/encryption-key/).

Before you import workflows from a template site or an old server, paste the JSON into the free [n8n Workflow Checker](/tools/n8n-workflow-checker/). It runs in your browser and flags nodes that n8n 2.x turns off, a missing error workflow and API keys typed into node fields. If a workflow still breaks after moving servers, the [fixed-price audit and fix](/n8n-workflow-fix/) is $29 for a written audit of one workflow, or $59 with the fixed JSON.

On your own server nobody tells you when a workflow fails at night. The free [n8n Watchdog](/tools/n8n-watchdog/) emails you when a run fails, when a workflow goes silent or gets switched off, and sends a daily report. On n8n 2.x, publish its error-alert workflow: in our test an unpublished one sent nothing.

**[See Hostinger n8n VPS plans](https://www.hostinger.com/vps/n8n-hosting)**

Once the server is up, import ready-made client workflows instead of building from scratch. The [Freelancer Client Pack for n8n](/store/) ($19 one-time) covers lead scoring, quotes and invoice reminders.

Already running AI steps? OpenAI retires `gpt-4o`, `gpt-4.1` and `whisper-1` from January 2027. Our free scanner [finds them in your n8n workflows](/posts/n8n-openai-model-shutdown/).

## What a new server usually lacks: 362 public templates checked (December 2026)

A fresh VPS runs whatever you import, so we checked what imported workflows tend to be missing. We ran our [workflow checker](/tools/n8n-workflow-checker/) over the 362 workflows in the public awesome-n8n-templates collection (December 22, 2026) and read a random sample of its warnings by hand: 19 of 20 were correct. Of the 220 templates that start on their own (schedule, webhook, form or app trigger):

| Missing | Templates |
|---|---:|
| No error workflow selected | 212 of 220 |
| Outside calls with no Retry On Fail | 175 of 220 |
| Can write or send twice if a run is retried | 105 of 220 |
| Webhook with no authentication | 70 of 75 with a webhook |

Most of the 212 is expected, because a template can't carry your own error-workflow ID. The part people miss is the next step: on n8n 2.x the error workflow itself has to be **published**, or it never runs. We reproduced that on 2.50.11 and 2.50.19. The [first-week settings](#first-week-settings) above cover the fix; the full method is in [our write-up on DEV.to](https://dev.to/aiprofreelancer/i-checked-362-public-n8n-templates-for-ways-they-fail-quietly-k53).

## Questions n8n users ask

These short answers address recurring public questions about 2 GB VPS failures, queue-mode costs and hosting the database beside n8n: [2 GB server install killed](https://www.reddit.com/r/n8n/comments/1u4k7ar/which_is_the_best_server_to_deploy_n8n_workflow_on/), [queue mode and extra costs](https://www.reddit.com/r/n8n/comments/1qkw9xz/do_i_need_to_pay_additional_costs_for_selfhosted/) and [n8n with Postgres on one VPS](https://www.reddit.com/r/n8n/comments/1jcvfxb).

### How much RAM does n8n use when idle?

In our tests, about 400 MB: 387 MB five minutes after start on SQLite, and 401 MB on PostgreSQL, with PostgreSQL itself using another 87 MB. In the first minute on SQLite it was 735 MB, so wait a few minutes before you read the number. n8n's [prerequisites for embedded (OEM) deployments](https://docs.n8n.io/deploy/host-n8n/deploy-as-an-oem-integration/prerequisites) give 320 MB to 2 GB as an illustrative example, not a requirement (checked December 31, 2026).

### Can n8n run on 1 GB RAM?

It can start, but we would not run real workflows on it. n8n alone idled near 400 MB and peaked at 929 MB with 50 runs at once in our test, which leaves almost nothing for Linux, Docker and a database on a 1 GB server. For one light workflow with few runs at the same time it may work; add swap and watch for the process being killed. 2 GB is the practical minimum and 4 GB the safer start. n8n's own [Docker Compose guide](https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose) asks for at least 4 GB and 2 vCPUs, but that stack also runs a sandbox for AI-generated code (checked December 31, 2026).

### Is 2 GB RAM enough for self-hosted n8n?

For n8n alone, usually: our 50-run peak was 929 MB. On a 2 GB server, Linux, Docker and any database share the remaining 1.1 GB or so, which gets tight once you add PostgreSQL or heavy Code nodes. One community post describes an install killed on a 2 GB server. Start at 4 GB if the workflows matter, then size up from observed peak usage rather than workflow count.

### Does queue mode require a paid n8n plan?

The documented queue setup uses Redis, PostgreSQL and worker processes; the software can run on the same VPS. Community Edition supports queue mode. n8n's Business plan adds separately licensed scaling and collaboration features, so check the feature list before treating Business as a required cost.

### Do I need PostgreSQL, or is SQLite enough?

n8n uses SQLite by default ([database docs](https://docs.n8n.io/deploy/host-n8n/configure-n8n/choose-n8ns-database), checked December 26, 2026), and our RAM test ran on SQLite: all 50 concurrent runs finished. Move to PostgreSQL before you turn on queue mode or add several users: n8n doesn't support SQLite in queue mode and recommends PostgreSQL for production ([production requirements](https://docs.n8n.io/deploy/host-n8n/install-options/production-requirements), checked December 31, 2026). PostgreSQL and Redis can run beside n8n as containers on the same VPS; they share its memory, CPU and disk.

### Why can memory run out when I have only a few workflows?

Workflow count misses the size and timing of each execution. Large binary or JSON data, Code nodes, editor history and concurrent runs can raise memory use. Reduce payloads or concurrency and check memory during a busy run before upgrading. In our test, peak memory went from 489-576 MB at 10 runs to 852-929 MB at 50. If bursts are the problem, `N8N_CONCURRENCY_PRODUCTION_LIMIT` caps production runs; it is disabled by default, and runs over the limit wait in a queue ([n8n docs](https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/control-concurrency), checked December 26, 2026).

### Can I use Community Edition for client automations?

Yes, when you operate the workflows and clients receive only their outputs. If clients can access n8n or configure workflow logic, the license guidance requires a commercial license. Confirm the exact arrangement with n8n before selling access.

### Is self-hosted n8n free?

The Community Edition software costs $0 for qualifying use, with no per-execution fee. You still pay for the VPS, plus any domain, backups and paid APIs your workflows call.

### What about Hetzner?

Many guides and AI answers name Hetzner Cloud's CX22 or CX23 as the cheapest VPS for n8n. On December 28, 2026, every shared plan on [hetzner.com/cloud](https://www.hetzner.com/cloud/) showed "currently unavailable". On December 29 only the Cost-Optimized line (CX23 to CX53) still carried that notice; the Regular Performance line showed none, so check its current price and stock in your region. The CX23 (2 vCPU, 4 GB) is listed at €5.99 a month before VAT. If a 4 GB plan is available in your region when you check, it covers the same light workload as [our RAM test](#ram-test). We have no affiliate link with Hetzner.

Not sure self-hosting beats n8n Cloud for your volume? Run the [n8n Cloud vs self-hosted cost calculator](/tools/n8n-cloud-vs-self-hosted-cost/). For a plan-only comparison, read [Hostinger KVM 1 vs KVM 2](/posts/hostinger-kvm1-vs-kvm2-2026/). Keep the decision tied to your largest payload, concurrency, renewal invoice and who will maintain backups.
