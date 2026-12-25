/* n8n workflow checker (aiprofreelancer.com). Runs only in your browser: the workflow you paste is never sent anywhere.
   checkWorkflow(obj) -> { name, stats, findings[] } so the same rules can be tested in Node. */
(function (root) {
  'use strict';

  var SAFE_RUNS = '/tools/n8n-safe-runs/';
  var WATCHDOG = '/tools/n8n-watchdog/';

  var TRIGGER_RE = /(Trigger|webhook)$/i;
  var LLM_ROOT = {
    '@n8n/n8n-nodes-langchain.chainLlm': 1, '@n8n/n8n-nodes-langchain.agent': 1,
    '@n8n/n8n-nodes-langchain.openAi': 1, 'n8n-nodes-base.openAi': 1,
    '@n8n/n8n-nodes-langchain.anthropic': 1, '@n8n/n8n-nodes-langchain.googleGemini': 1
  };
  // Nodes whose default operation (no "operation" set) creates or sends something.
  var SENDS_BY_DEFAULT = {
    telegram: 'sends a Telegram message', gmail: 'sends an email', emailSend: 'sends an email',
    slack: 'posts a Slack message', whatsApp: 'sends a WhatsApp message', discord: 'posts a Discord message',
    twilio: 'sends an SMS', microsoftTeams: 'posts a Teams message', sendGrid: 'sends an email', mailgun: 'sends an email'
  };
  var CREATE_OPS = {
    append: 'adds a row', create: 'creates a record', insert: 'inserts a row', send: 'sends a message',
    sendAndWait: 'sends a message', post: 'posts a message', upload: 'uploads a file', createFromText: 'creates a file',
    reply: 'sends a reply', push: 'pushes an item', sendPhoto: 'sends a photo', sendDocument: 'sends a file',
    sendAudio: 'sends audio', sendMessage: 'sends a message', createPage: 'creates a page', postMessage: 'posts a message'
  };
  var SAFE_WRITE_OPS = { upsert: 1, appendOrUpdate: 1, update: 1, createOrUpdate: 1 };

  var SECRET_PATTERNS = [
    [/sk-ant-[A-Za-z0-9_\-]{20,}/, 'Anthropic API key'],
    [/sk-(?:proj-)?[A-Za-z0-9_\-]{20,}/, 'OpenAI-style API key'],
    [/AIza[0-9A-Za-z_\-]{35}/, 'Google API key'],
    [/gh[pousr]_[A-Za-z0-9]{36}/, 'GitHub token'],
    [/xox[abpr]-[A-Za-z0-9\-]{10,}/, 'Slack token'],
    [/[sr]k_live_[A-Za-z0-9]{16,}/, 'Stripe live key'],
    [/AKIA[0-9A-Z]{16}/, 'AWS access key'],
    [/\b\d{8,10}:[A-Za-z0-9_\-]{35}\b/, 'Telegram bot token'],
    [/Bearer\s+[A-Za-z0-9._\-]{24,}/, 'Bearer token']
  ];
  var SECRET_NAME_RE = /(authorization|api[-_ ]?key|apikey|token|secret|password|passwd|x-api-key)/i;
  var PLACEHOLDER_RE = /(your|xxx|XXXX|<|>|example|placeholder|\*\*\*|replace|insert|\.\.\.|changeme|test)/i;
  var ENVNAME_RE = /(\$[A-Za-z_]+|\$\{|\b[A-Z0-9]+_[A-Z0-9_]+\b|\[[^\]]*\])/;  // $OPENAI_API_KEY, MY_TOKEN, [YOUR KEY]

  function short(t) { return t.split('.').pop(); }
  function mask(s) { s = String(s); return s.length <= 8 ? '••••' : s.slice(0, 6) + '…' + ' (' + s.length + ' characters)'; }
  function isExpr(v) { return typeof v === 'string' && (v.charAt(0) === '=' || v.indexOf('{{') >= 0); }
  function list(names, max) {
    max = max || 4;
    var u = names.filter(function (x, i) { return names.indexOf(x) === i; });
    return u.slice(0, max).map(function (n) { return '"' + n + '"'; }).join(', ') + (u.length > max ? ' and ' + (u.length - max) + ' more' : '');
  }

  function normalize(input) {
    if (typeof input === 'string') input = JSON.parse(input);
    if (Array.isArray(input)) input = input[0];
    if (input && input.data && input.data.nodes) input = input.data;
    if (input && input.workflow && input.workflow.nodes) input = input.workflow;
    if (!input || !Array.isArray(input.nodes)) throw new Error('No "nodes" list found. Paste a workflow exported from n8n (Download, or select all and copy).');
    return input;
  }

  // Walk every string inside a parameters object, remembering the key path.
  function walk(obj, path, cb) {
    if (obj == null) return;
    if (typeof obj === 'string') { cb(obj, path); return; }
    if (typeof obj !== 'object') return;
    if (Array.isArray(obj)) { obj.forEach(function (v, i) { walk(v, path.concat(i), cb); }); return; }
    Object.keys(obj).forEach(function (k) { walk(obj[k], path.concat(k), cb); });
  }

  function checkWorkflow(input) {
    var wf = normalize(input);
    var nodes = wf.nodes.filter(function (n) { return n && n.type; });
    var conns = wf.connections || {};
    var settings = wf.settings || {};
    var findings = [];
    var byName = {};
    nodes.forEach(function (n) { byName[n.name] = n; });
    var work = nodes.filter(function (n) { return n.type !== 'n8n-nodes-base.stickyNote'; });

    // Graph: main edges forward, plus every edge for orphan detection.
    var next = {}, prev = {}, touched = {}, errOut = {};
    Object.keys(conns).forEach(function (from) {
      var c = conns[from] || {};
      Object.keys(c).forEach(function (kind) {
        (c[kind] || []).forEach(function (outs, outIndex) {
          (outs || []).forEach(function (e) {
            if (!e || !e.node) return;
            touched[from] = touched[e.node] = 1;
            if (kind === 'main') {
              (next[from] = next[from] || []).push(e.node);
              (prev[e.node] = prev[e.node] || []).push(from);
              if (outIndex === 1) errOut[from] = 1;
            }
          });
        });
      });
    });
    function parserAttached(n) {
      // sub-nodes connect TO the root: look for any ai_outputParser edge pointing at n
      return Object.keys(conns).some(function (from) {
        var c = conns[from] && conns[from].ai_outputParser;
        return c && c.some(function (outs) { return (outs || []).some(function (e) { return e && e.node === n.name; }); });
      });
    }
    function downstream(name, depth) {
      var seen = {}, out = [], q = [[name, 0]];
      while (q.length) {
        var cur = q.shift();
        (next[cur[0]] || []).forEach(function (p) {
          if (!seen[p] && cur[1] < depth) { seen[p] = 1; out.push(p); q.push([p, cur[1] + 1]); }
        });
      }
      return out;
    }
    function upstream(name, depth) {
      var seen = {}, out = [], q = [[name, 0]];
      while (q.length) {
        var cur = q.shift();
        (prev[cur[0]] || []).forEach(function (p) {
          if (!seen[p] && cur[1] < depth) { seen[p] = 1; out.push(p); q.push([p, cur[1] + 1]); }
        });
      }
      return out;
    }

    var triggers = work.filter(function (n) { return TRIGGER_RE.test(short(n.type)) && !n.disabled; });
    var tTypes = triggers.map(function (n) { return short(n.type); });
    var isErrorWorkflow = tTypes.indexOf('errorTrigger') >= 0;
    var subOnly = triggers.length > 0 && triggers.every(function (n) { return /executeWorkflowTrigger/.test(n.type); });
    var manualOnly = triggers.length > 0 && triggers.every(function (n) { return /manualTrigger/.test(n.type); });
    var automatic = triggers.filter(function (n) { return !/(manualTrigger|executeWorkflowTrigger|errorTrigger|chatTrigger)/.test(n.type); });
    var hasSchedule = tTypes.some(function (t) { return /schedule|cron|interval/i.test(t); });

    function add(sev, id, title, why, fix, nodesHit, link) {
      findings.push({ severity: sev, id: id, title: title, why: why, fix: fix, nodes: nodesHit || [], link: link || null });
    }

    // 1. Hardcoded secrets
    var secrets = [];
    work.forEach(function (n) {
      walk(n.parameters || {}, [], function (s, path) {
        if (isExpr(s) && !/sk-|AIza|xox|gh[pousr]_|Bearer/.test(s)) return;
        for (var i = 0; i < SECRET_PATTERNS.length; i++) {
          var m = s.match(SECRET_PATTERNS[i][0]);
          if (m && !PLACEHOLDER_RE.test(m[0]) && !ENVNAME_RE.test(m[0])) { secrets.push({ node: n.name, what: SECRET_PATTERNS[i][1], sample: mask(m[0]) }); return; }
        }
      });
      // header/query pairs like {name: "Authorization", value: "abc..."}
      ['headerParameters', 'queryParameters', 'bodyParameters'].forEach(function (k) {
        var ps = n.parameters && n.parameters[k] && n.parameters[k].parameters;
        (ps || []).forEach(function (p) {
          if (p && SECRET_NAME_RE.test(p.name || '') && typeof p.value === 'string' && !isExpr(p.value) &&
              p.value.length >= 12 && !PLACEHOLDER_RE.test(p.value) && !ENVNAME_RE.test(p.value) &&
              !secrets.some(function (x) { return x.node === n.name; })) {
            secrets.push({ node: n.name, what: '"' + p.name + '" value typed into the node', sample: mask(p.value) });
          }
        });
      });
    });
    if (secrets.length) {
      add('high', 'hardcoded-secret', 'A key or token is typed straight into a node',
        'Anyone you share this JSON with, or who can open the workflow, can read it: ' +
        secrets.slice(0, 3).map(function (s) { return s.what + ' in "' + s.node + '" (' + s.sample + ')'; }).join('; ') +
        '. n8n credentials are stored encrypted; node parameters are not.',
        'Revoke that key at the provider and make a new one. Then store it as an n8n credential (for HTTP Request: Authentication > Generic credential type > Header Auth) instead of a header or URL value.',
        secrets.map(function (s) { return s.node; }));
    }

    // 2. Error workflow
    if (!isErrorWorkflow && triggers.some(function (n) { return !/(manualTrigger|executeWorkflowTrigger|errorTrigger)/.test(n.type); })) {
      add('high', 'no-error-workflow', 'No error workflow is set',
        'When a run fails, nobody is told. n8n only alerts you if Workflow settings > Error workflow points to a workflow that starts with an Error Trigger. (Workflows shared as templates usually lose this setting, so set it after you import one.)',
        'Create one error-alert workflow, publish it (on n8n 2.x an unpublished error workflow never runs), and select it in this workflow\'s settings. It fires for automatic runs only, not when you click Execute in the editor.',
        [], { href: WATCHDOG, text: 'Free error-alert workflow (n8n Watchdog)' });
    }

    // 3. Silent stop
    if (automatic.length && !isErrorWorkflow) {
      add(hasSchedule ? 'medium' : 'low', 'silent-stop', 'If this workflow stops running, no error fires',
        'An error workflow only fires when a run starts and then fails. If someone switches this workflow off, the server goes down, or ' +
        (hasSchedule ? 'the schedule stops firing' : 'the app stops sending events') + ', there is no run, so there is no alert.',
        'Add a heartbeat: a separate check that warns you when a workflow has not run for longer than expected.',
        automatic.map(function (n) { return n.name; }), { href: WATCHDOG, text: 'Free hourly heartbeat (n8n Watchdog)' });
    }

    // 4. Duplicates on retry
    var dedupe = work.some(function (n) {
      var p = n.parameters || {}, code = String(p.jsCode || p.functionCode || '');
      return (short(n.type) === 'removeDuplicates' && /PreviousExecutions/i.test(p.operation || '')) ||
        /getWorkflowStaticData|staticData/.test(code);
    });
    var writers = [];
    work.forEach(function (n) {
      var t = short(n.type), p = n.parameters || {}, op = p.operation;
      if (/Tool$/.test(t) || n.disabled) return;
      if (op && SAFE_WRITE_OPS[op]) return;
      var what = op ? CREATE_OPS[op] : SENDS_BY_DEFAULT[t];
      // default operation of another resource (Telegram file = download, Gmail label...) sends nothing
      if (!op && SENDS_BY_DEFAULT[t] && p.resource && p.resource !== 'message') what = null;
      // a later step that records the item as handled (update/upsert in a table) is a guard too
      var marks = downstream(n.name, 3).some(function (d) { var dp = (byName[d] && byName[d].parameters) || {}; return SAFE_WRITE_OPS[dp.operation]; });
      if (what && !marks) writers.push({ node: n.name, what: what });
    });
    if (writers.length && automatic.length && !dedupe) {
      var aT = automatic.map(function (n) { return short(n.type); });
      var againText = aT.some(function (t) { return /webhook|formTrigger/i.test(t); }) ? ', or the sender delivers the same webhook or form again' :
        aT.some(function (t) { return /schedule|cron|interval/i.test(t); }) && aT.length === aT.filter(function (t) { return /schedule|cron|interval/i.test(t); }).length ? ' from the executions list, or the next scheduled run picks up the same items' :
        ', or the app sends the same event again';
      var w0 = writers[0];
      var schedOnly = aT.every(function (t) { return /schedule|cron|interval/i.test(t); });
      add(schedOnly ? 'low' : 'medium', 'duplicate-on-retry', 'A retry or a repeated event can create duplicates',
        '"' + w0.node + '" ' + w0.what + (writers.length > 2 ? ', and ' + (writers.length - 1) + ' more steps also write or send' : writers.length === 2 ? ', and 1 more step also writes or sends' : '') +
        '. If a run fails after that step and you retry it' + againText + ', it happens twice. Nothing in this workflow remembers what it already handled.',
        'Before the first write, build a key from the fields that identify one real request (order ID, email + date) and stop if it was seen. Save the key only after the writes succeed, so a failed run can still be retried. Upsert or "append or update" operations avoid it for that step.',
        writers.map(function (x) { return x.node; }), { href: SAFE_RUNS, text: 'Free no-duplicates workflow (n8n Safe Runs #2)' });
    }

    // 5. AI output used as JSON without a check
    var aiHits = [];
    var llms = work.filter(function (n) { return LLM_ROOT[n.type]; });
    work.forEach(function (n) {
      var p = n.parameters || {};
      var code = String(p.jsCode || p.functionCode || '');
      var exprParse = false;
      walk(p, [], function (s) { if (isExpr(s) && /JSON\.parse\s*\(/.test(s)) exprParse = true; });
      var codeParse = /JSON\.parse\s*\(/.test(code) && !/\btry\s*\{/.test(code);
      if (!exprParse && !codeParse) return;
      var up = upstream(n.name, 4);
      var fromAi = up.some(function (u) { return byName[u] && LLM_ROOT[byName[u].type]; });
      if (fromAi) aiHits.push(n.name);
    });
    if (aiHits.length) {
      add('medium', 'ai-json-unchecked', 'AI output is used as JSON without a check',
        'Language models sometimes wrap JSON in ```code fences```, add a trailing comma, return a number as text, or leave a field out. Here ' +
        list(aiHits) + (aiHits.length > 1 ? ' read' : ' reads') + ' the AI reply as JSON with no fallback, so one bad reply stops the run or passes wrong data on.',
        'Parse inside try/catch, strip code fences, check that each required field exists and has the right type, and send unusable replies down a separate branch (or back to the model once). A Structured Output Parser on the AI node also helps.',
        aiHits, { href: SAFE_RUNS, text: 'Free AI JSON check workflow (n8n Safe Runs #3)' });
    }

    // A later step (up to 3 hops) that reads the error field means the error is handled on purpose.
    function errorChecked(name) {
      return downstream(name, 3).some(function (d) {
        var hit = false;
        walk((byName[d] || {}).parameters || {}, [], function (str) { if (/(\$json|\.json|payload|item|base)\??\.error\b|\$json\[['"]error['"]\]/.test(str)) hit = true; });
        return hit;
      });
    }

    // 0. Nodes that current n8n turns off by default (n8n 2.0+): the workflow cannot be published.
    var offIn2 = work.filter(function (n) { return n.type === 'n8n-nodes-base.executeCommand' || n.type === 'n8n-nodes-base.localFileTrigger'; }).map(function (n) { return n.name; });
    if (offIn2.length) {
      add('high', 'node-off-in-v2', 'Uses a node that n8n 2.x turns off by default',
        list(offIn2) + (offIn2.length > 1 ? ' use' : ' uses') + ' Execute Command or Local File Trigger. Since n8n 2.0 these are disabled by default, and n8n refuses to publish the workflow ("Unrecognized node type"). We confirmed this on n8n 2.50.11.',
        'Either allow the node on your server (NODES_EXCLUDE environment variable; the official Docker image also has no python3), or replace the step with a built-in node, for example Email Read (IMAP) or Read/Write Files from Disk.', offIn2);
    }

    // 6. Error output turned on but not connected / errors swallowed
    var deadErr = [], swallowed = [];
    work.forEach(function (n) {
      var mode = n.onError || (n.continueOnFail ? 'continueRegularOutput' : '');
      if (mode === 'continueErrorOutput' && !errOut[n.name]) deadErr.push(n.name);
      if (mode === 'continueRegularOutput' && !errorChecked(n.name)) swallowed.push(n.name);
    });
    if (deadErr.length) {
      add('medium', 'error-branch-unconnected', 'An error branch goes nowhere',
        list(deadErr) + (deadErr.length > 1 ? ' are' : ' is') + ' set to "Continue (using error output)", but nothing is connected to that output. A failure there ends quietly: no retry, no alert, and the run still shows as successful.',
        'Connect the error output to something that tells you (email, Slack) or logs the item, or switch the node back to "Stop workflow" so the error workflow fires.', deadErr);
    }
    if (swallowed.length) {
      add('low', 'errors-swallowed', 'Some steps ignore their own errors',
        list(swallowed) + (swallowed.length > 1 ? ' are' : ' is') + ' set to continue on error with the regular output, so the next steps receive an error item instead of data and the run is marked successful.',
        'Check that the next step can tell an error item from real data (an IF on the error field), or use the error output instead.', swallowed);
    }

    // 7. External calls without retry
    var noRetry = work.filter(function (n) {
      return (n.type === 'n8n-nodes-base.httpRequest' || LLM_ROOT[n.type]) && !n.retryOnFail && !n.disabled && n.onError !== 'continueErrorOutput';
    }).map(function (n) { return n.name; });
    if (noRetry.length) {
      add('medium', 'no-retry', 'Calls to outside services have no retry',
        list(noRetry) + (noRetry.length > 1 ? ' call other services.' : ' calls another service.') + ' A single timeout, rate limit (429) or 502 fails the whole run.',
        'In each node: Settings > Retry On Fail, 3 tries, 2,000-5,000 ms between tries. Combine it with duplicate protection if the call creates something.', noRetry);
    }

    // 8. HTTP without timeout
    var noTimeout = work.filter(function (n) {
      return n.type === 'n8n-nodes-base.httpRequest' && !n.disabled && !((n.parameters || {}).options || {}).timeout;
    }).map(function (n) { return n.name; });
    if (noTimeout.length) {
      add('low', 'no-timeout', 'HTTP requests have no timeout',
        list(noTimeout) + ' will wait as long as the other server keeps the connection open, which can hold up the run.',
        'HTTP Request > Options > Timeout, for example 30,000 ms, together with Retry On Fail.', noTimeout);
    }

    // 9. Open webhook
    var openHooks = work.filter(function (n) {
      return n.type === 'n8n-nodes-base.webhook' && !n.disabled && (!n.parameters || !n.parameters.authentication || n.parameters.authentication === 'none');
    }).map(function (n) { return n.name; });
    if (openHooks.length) {
      add('medium', 'open-webhook', 'The webhook accepts requests from anyone',
        list(openHooks) + (openHooks.length > 1 ? ' have' : ' has') + ' no authentication. Anyone who learns the URL can start this workflow with any data, as often as they like.',
        'Webhook > Authentication: Header Auth with a long random value that only the sending app knows. If it must be public (a website form), check the input before any write and add duplicate protection.', openHooks);
    }

    // 10. Credentials that can expire
    var creds = {};
    work.forEach(function (n) { Object.keys(n.credentials || {}).forEach(function (k) { creds[k] = 1; }); });
    var credList = Object.keys(creds);
    if (credList.length) {
      add('info', 'credentials-expire', 'n8n will not warn you before a key expires',
        'This workflow uses ' + credList.length + ' credential type' + (credList.length > 1 ? 's' : '') + ' (' + credList.slice(0, 5).join(', ') + (credList.length > 5 ? '…' : '') +
        '). API keys with an expiry date and revoked OAuth tokens only show up as failed runs (401 or 403) after the fact.',
        'Keep a list of keys with expiry dates and get a reminder 14, 7 and 1 day before, plus an alert the first time an API starts answering 401/403.',
        [], { href: SAFE_RUNS, text: 'Free key-expiry reminder (n8n Safe Runs #1)' });
    }

    // 11. Pinned data in the export
    var pinned = Object.keys(wf.pinData || {});
    if (pinned.length) {
      add('low', 'pinned-data', 'The export contains pinned test data',
        'Pinned data from ' + list(pinned) + ' is saved inside this JSON. If it came from a real run, it may hold customer names, emails or order details.',
        'Unpin the data in the editor (or delete the "pinData" block) before you share or publish the workflow.', pinned);
    }

    // 12. Disabled and unconnected nodes
    var disabled = work.filter(function (n) { return n.disabled; }).map(function (n) { return n.name; });
    var orphans = work.filter(function (n) { return !n.disabled && !touched[n.name] && !TRIGGER_RE.test(short(n.type)) && work.length > 1; }).map(function (n) { return n.name; });
    if (disabled.length || orphans.length) {
      add('low', 'leftovers', 'Leftover steps',
        (disabled.length ? list(disabled) + ' ' + (disabled.length > 1 ? 'are' : 'is') + ' disabled. ' : '') +
        (orphans.length ? list(orphans) + ' ' + (orphans.length > 1 ? 'are' : 'is') + ' not connected to anything and never runs.' : ''),
        'Delete them or reconnect them, so the next person (or you in three months) knows what actually runs.', disabled.concat(orphans));
    }

    var order = { high: 0, medium: 1, low: 2, info: 3 };
    findings.sort(function (a, b) { return order[a.severity] - order[b.severity]; });
    var count = { high: 0, medium: 0, low: 0, info: 0 };
    findings.forEach(function (f) { count[f.severity]++; });
    return {
      name: wf.name || 'Untitled workflow',
      stats: { nodes: work.length, triggers: tTypes, count: count, errorWorkflow: isErrorWorkflow, subWorkflow: subOnly, manualOnly: manualOnly },
      findings: findings
    };
  }

  root.n8nCheck = { checkWorkflow: checkWorkflow };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.n8nCheck;

  // ---------- page glue ----------
  if (typeof document === 'undefined') return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var LABEL = { high: 'Fix first', medium: 'Fix soon', low: 'Tidy up', info: 'Good to know' };
  // One line to the paid audit, only when there is at least one problem. The link carries nothing from the pasted workflow.
  function serviceLine() {
    return '<p class="wfc-next"><strong>Want these fixed for you?</strong> The <a href="/n8n-workflow-fix/" data-wfc-service="1">n8n workflow audit</a> is $29 for a written list of fixes, or $59 with the fixed workflow, tested. ' +
      'We confirm within one business day, deliver within 48 hours of payment, and you pay only after we confirm. ' +
      '<span class="wfc-next-note">Nothing you pasted here has left your browser. You choose what to email us, after removing keys and customer data.</span></p>';
  }
  function render(res) {
    var c = res.stats.count, h = [];
    h.push('<p class="wfc-sum"><strong>' + esc(res.name) + '</strong>: ' + res.stats.nodes + ' steps. ' +
      (c.high + c.medium + c.low === 0 ? 'No problems found by these checks.' :
        [c.high && c.high + ' to fix first', c.medium && c.medium + ' to fix soon', c.low && c.low + ' to tidy up'].filter(Boolean).join(', ') + '.') + '</p>');
    if (res.stats.errorWorkflow) h.push('<p class="wfc-sum">This is an error workflow (it starts with an Error Trigger), so the error-workflow and heartbeat checks are skipped.</p>');
    if (res.stats.subWorkflow) h.push('<p class="wfc-sum">This is a sub-workflow (called by another workflow). Its failures go to the parent, so set the error workflow there.</p>');
    if (res.stats.manualOnly) h.push('<p class="wfc-sum">It only starts manually, so checks about retries of automatic runs are skipped.</p>');
    res.findings.forEach(function (f) {
      h.push('<div class="wfc-card wfc-' + f.severity + '"><p class="wfc-sev">' + LABEL[f.severity] + '</p><h3>' + esc(f.title) + '</h3><p>' + esc(f.why) + '</p><p><strong>Fix:</strong> ' + esc(f.fix) + '</p>' +
        (f.link ? '<p><a href="' + f.link.href + '" data-wfc-link="' + f.id + '">' + esc(f.link.text) + ' &rarr;</a></p>' : '') + '</div>');
    });
    if (c.high + c.medium + c.low > 0) h.push(serviceLine());
    return h.join('');
  }
  function track(name, params) { try { if (window.gtag) window.gtag('event', name, params); } catch (e) {} }
  function init() {
    var ta = document.getElementById('wfc-input'), out = document.getElementById('wfc-result'), btn = document.getElementById('wfc-run'),
      file = document.getElementById('wfc-file'), sample = document.getElementById('wfc-sample');
    if (!ta || !out) return;
    var last = null; // counts of the last result, for the service-click event (numbers only)
    function run(source) {
      var txt = ta.value.trim();
      if (!txt) { out.innerHTML = '<p class="wfc-sum">Paste a workflow first.</p>'; return; }
      try {
        var res = checkWorkflow(txt);
        out.innerHTML = render(res);
        last = { high: res.stats.count.high, medium: res.stats.count.medium, low: res.stats.count.low, source: source };
        track('workflow_check_run', { high: res.stats.count.high, medium: res.stats.count.medium, low: res.stats.count.low, steps: res.stats.nodes });
      } catch (e) {
        last = null;
        out.innerHTML = '<p class="wfc-sum">Could not read that: ' + esc(e.message) + '</p>';
      }
      out.focus();
    }
    btn.addEventListener('click', function () { run('pasted'); });
    if (file) file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      var r = new FileReader(); r.onload = function () { ta.value = r.result; run('pasted'); }; r.readAsText(f);
    });
    if (sample) sample.addEventListener('click', function () { ta.value = JSON.stringify(SAMPLE, null, 1); run('example'); });
    out.addEventListener('click', function (e) {
      if (last && e.target.closest && e.target.closest('a[data-wfc-service]')) track('workflow_check_service_click', { high: last.high, medium: last.medium, low: last.low, source: last.source, transport_type: 'beacon' });
    });
    out.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-wfc-link]'); if (a) track('workflow_check_fix_click', { check: a.getAttribute('data-wfc-link') }); });
  }
  var SAMPLE = {
    name: 'Example: new order to sheet and Slack',
    nodes: [
      { name: 'New order', type: 'n8n-nodes-base.webhook', parameters: { path: 'order', httpMethod: 'POST' } },
      { name: 'Ask AI for summary', type: '@n8n/n8n-nodes-langchain.chainLlm', parameters: { text: '=Return JSON with "title" and "priority" for {{ $json.body.note }}' } },
      { name: 'Read AI reply', type: 'n8n-nodes-base.code', parameters: { jsCode: 'return [{ json: JSON.parse($json.text) }];' } },
      { name: 'Get customer', type: 'n8n-nodes-base.httpRequest', parameters: { url: 'https://api.example-crm.com/customers', headerParameters: { parameters: [{ name: 'Authorization', value: 'Bearer 9f8a7c6b5d4e3f2a1b0c9d8e7f6a5b4c' }] } } },
      { name: 'Add row', type: 'n8n-nodes-base.googleSheets', parameters: { operation: 'append' }, credentials: { googleSheetsOAuth2Api: { id: '1', name: 'Sheets' } } },
      { name: 'Tell the team', type: 'n8n-nodes-base.slack', parameters: { text: '=New order {{ $json.title }}' }, credentials: { slackApi: { id: '2', name: 'Slack' } } }
    ],
    connections: {
      'New order': { main: [[{ node: 'Ask AI for summary', type: 'main', index: 0 }]] },
      'Ask AI for summary': { main: [[{ node: 'Read AI reply', type: 'main', index: 0 }]] },
      'Read AI reply': { main: [[{ node: 'Get customer', type: 'main', index: 0 }]] },
      'Get customer': { main: [[{ node: 'Add row', type: 'main', index: 0 }]] },
      'Add row': { main: [[{ node: 'Tell the team', type: 'main', index: 0 }]] }
    },
    settings: { executionOrder: 'v1' }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
