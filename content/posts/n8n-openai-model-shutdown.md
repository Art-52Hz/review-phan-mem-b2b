---
title: "n8n and the OpenAI Model Shutdown: Find gpt-4o and whisper-1"
date: 2026-12-16
lastmod: 2026-12-22
slug: "n8n-openai-model-shutdown"
draft: false
summary: "OpenAI retires gpt-4o, gpt-4.1, tts-1 and whisper-1 between January 6 and February 26, 2027. Here is a free n8n workflow that finds them, including two cases a text search misses."
description: "OpenAI shuts down gpt-4o, gpt-4.1, tts-1 and whisper-1 from January 2027. Free n8n scanner to find them, plus the hardcoded whisper-1 most searches miss."
keywords: ["n8n openai model deprecation", "n8n gpt-4o shutdown", "n8n whisper-1 transcribe", "find openai models in n8n workflows"]
categories: ["Freelancer Tools"]
tags: ["n8n", "automation", "openai"]
toc: true
---

**OpenAI shuts down `gpt-4o` and `gpt-4.1` in the API on January 14, 2027, and `whisper-1` on February 26. In n8n you can find most uses by searching your workflow JSON, but not all: in n8n 3.6.4 the Transcribe action has `whisper-1` written into the node's own code, so it never appears in your workflow.** Our free scanner flags that case too.

**[Download the scanner workflow (JSON, free, no signup)](/downloads/n8n-openai-model-scanner.json)**

## The dates

From [OpenAI's deprecations page](https://developers.openai.com/api/docs/deprecations), checked December 16, 2026:

| Shutdown | Models | Suggested replacement |
|---|---|---|
| January 6, 2027 | `tts-1`, `tts-1-hd`, `gpt-4o-mini-tts` | `gpt-realtime-2.1-mini` |
| January 14, 2027 | `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini` | `gpt-6-luna` |
| January 20, 2027 | `gpt-realtime`, `gpt-audio` | `gpt-realtime-2.1`, `gpt-audio-1.5` |
| February 26, 2027 | `whisper-1`, `gpt-4o-transcribe`, `gpt-4o-mini-transcribe` | `gpt-live-transcribe` or `gpt-transcribe` |

This is a shortened list. The official page also covers dated snapshots and smaller variants, and some models are already gone: `gpt-4.1-nano` was shut down on October 23, 2026.

## What a text search misses

We read the OpenAI node code inside the n8n 3.6.4 Docker image. Two audio actions are easy to overlook.

**Transcribe and Translate a Recording.** Both contain the line `const model = 'whisper-1'`. There is no model field to change and nothing in your workflow JSON mentions Whisper. The [transcribe file on n8n's main branch](https://github.com/n8n-io/n8n/blob/master/packages/%40n8n/nodes-langchain/nodes/vendors/OpenAi/v2/actions/audio/transcribe.operation.ts) still had the same line when we checked on December 16.

**Generate Audio.** This one has a model field, but its default is `tts-1` and the only other choice is `tts-1-hd`. Both stop on January 6. If the saved workflow has no model value, the node uses the default, and a search for `tts-1` finds nothing.

There is a third blind spot in any node: a model set by an expression such as `{{ $json.model }}`. The real name only exists while the workflow runs.

## Run the scanner

1. In n8n, create an API key under **Settings > n8n API**, then add an **n8n API** credential with it.
2. Import the JSON file and pick that credential in the **Get all workflows** node.
3. Click **Execute workflow**. It only reads your workflows and changes nothing.

We tested these nodes on n8n 3.6.4 with eight sample workflows, started by a schedule instead of by hand. It flagged the six it should and skipped the two that were fine, one of them already on `gpt-6-luna`. This is the output, trimmed:

```text
A dropdown        OpenAI Chat Model  gpt-4o
B http body       HTTP               whisper-1
C expression new  OpenAI Chat Model  model set by expression: check a recent run
D expression old  OpenAI Chat Model  model set by expression: check a recent run
F transcribe      Transcribe         whisper-1 is built into this action
G speech default  Speech             no model saved: the node default is tts-1
```

We ran the exact file from the download link again on December 22, 2026, on a fresh n8n 3.6.4 with the same eight workflows. It returned the same six rows:

![The scanner's Find retiring models step in the n8n 3.6.4 editor: 9 workflows in, 6 flagged rows out with workflow, node, model found and a note](/images/n8n-openai-scanner-output-2026-12-22.webp)

The first line was a `gpt-4o-mini` node. The scanner matches by family, so `gpt-4o` also covers the mini, transcribe and TTS versions.

If you prefer to build it yourself, use a Manual Trigger, an n8n node set to **Get many workflows**, and this Code node:

```js
const retiring = [
  'gpt-4o', 'gpt-4.1', 'tts-1', 'whisper-1',
  'gpt-realtime', 'gpt-audio',
];

const out = [];
for (const item of $input.all()) {
  const wf = item.json;
  // skip this scanner, or it reports its own list
  if (String(wf.id) === String($workflow.id)) continue;

  for (const node of wf.nodes || []) {
    const p = node.parameters || {};
    const text = JSON.stringify(p);
    const found = retiring.filter(m => text.includes(m));
    const notes = [];

    // model name comes from an expression, so it is not in the JSON
    if (/"model[^"]*":\s*(\{[^{}]*"value":\s*)?"=/.test(text)) {
      notes.push('model set by expression: check a recent run');
    }
    // n8n's OpenAI node, audio actions: the model is not in the JSON either
    if (node.type.endsWith('.openAi') && p.resource === 'audio') {
      if (['transcribe', 'translate'].includes(p.operation)) {
        notes.push('whisper-1 is built into this action');
      } else if (!p.model) {
        notes.push('no model saved: the node default is tts-1');
      }
    }
    if (found.length || notes.length) {
      out.push({ json: {
        workflow: wf.name,
        active: wf.active,
        node: node.name,
        found: found.join(', '),
        note: notes.join('; '),
      }});
    }
  }
}
return out.length ? out : [{ json: { result: 'no matches' } }];
```

## Fix what it finds

**Chat models.** Pick a current model in the node. Before you switch client work, replay some real past inputs and compare the results, because a new model can call tools or format answers differently.

**Models set by expression.** Open a recent execution and read the value the field received. Then follow it back to the Set node, sheet or webhook that supplied it.

**Transcribe and Translate.** You cannot change the model inside these actions. Watch the n8n release notes for an update, or replace the node with an HTTP Request node that sends the file to OpenAI's transcription endpoint with a model you choose. We have not tested the replacement models, so try one on your own audio first.

**Generate Audio.** Neither choice in the node survives January 6. This is the earliest deadline on the list, so start here if you produce voice files.

## Stop hunting for model names

Put the name in one place so the next shutdown is a single edit. n8n's [custom variables](https://docs.n8n.io/build/code-in-n8n/define-custom-variables) do this well, but the docs list them for paid plans only. On the free Community Edition, make one sub-workflow that calls the model and have every other workflow use it.

You will probably still miss one. A failed run only helps if someone sees it, so set an error workflow before January. Our free [n8n Watchdog](/tools/n8n-watchdog/) emails you the workflow, the failed step and a link to the run. It was tested on n8n 2.50.11 and not yet on 3.x.

## FAQ

**Will my n8n workflows break on January 14?** Only the steps that still call a retired model. OpenAI says retired models stop accepting API requests, so those steps will fail while the rest of n8n keeps running.

**Does this affect ChatGPT?** The dates above are for the API, which is what n8n uses.

**Does updating n8n fix it?** Not by itself. Workflows keep the model name they were saved with, and n8n 3.6.4 still had `whisper-1` in the audio actions.

**Do the Client Pack workflows use OpenAI?** No. Our [Freelancer Client Pack for n8n](/store/) makes no AI calls, so these dates do not affect it.
