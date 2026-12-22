// Same scoring rules as workflow 1 of the Freelancer Client Pack (src/intake_score.js).
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function run() {
    const budget = Number($('lp-budget').value || 0), min = Number($('lp-min').value || 0), hot = Number($('lp-hot').value || 0);
    const dv = $('lp-days').value, days = dv === '' ? null : Number(dv), brief = $('lp-brief').value.trim();
    const reasons = []; let score = 0;
    if (budget >= hot) { score += 3; reasons.push(`budget ${budget} >= ${hot}`); }
    else if (budget >= min) { score += 2; reasons.push(`budget ${budget} in range`); }
    else reasons.push(budget ? `budget ${budget} below ${min}` : 'no budget given');
    if (brief.split(/\s+/).filter(Boolean).length >= 40) { score += 2; reasons.push('detailed brief'); }
    else if (brief.length) { score += 1; reasons.push('short brief'); }
    if (days !== null && days < 7) { score -= 1; reasons.push(`rush: ${days} days to deadline`); }
    else if (days !== null) { score += 1; reasons.push(`${days} days to deadline`); }
    const tier = score >= 5 ? 'hot' : score >= 3 ? 'warm' : 'cold';
    const reply = {
      hot: 'Thanks for the details on your project - it sounds like a good fit. The quickest next step is a 20-minute call so I can ask a few questions and send you a fixed quote: [your booking link]',
      warm: "Thanks for reaching out about your project. I'll review your brief and reply within one business day with questions or a rough estimate. If it's easier to talk it through, you can book a short call here: [your booking link]",
      cold: `Thanks for getting in touch about your project. My projects usually start at USD ${min}. If that works for you, reply with a bit more about the scope and timeline and I'll get back to you with next steps.`,
    }[tier];
    $('lp-result').innerHTML = `<p><strong>${tier.toUpperCase()} lead</strong> (score ${score}): ${esc(reasons.join('; '))}</p>` +
      `<p>The client gets this reply within a minute:</p><blockquote>${esc(reply)}</blockquote>` +
      `<p>You get an alert: <code>[${tier.toUpperCase()} lead] ... - USD ${budget || '?'}</code>. A brief of 40+ words scores higher; try adding detail.</p>`;
  }
  let used = false;
  function track() { if (used) return; used = true; if (typeof window.gtag === 'function') window.gtag('event', 'lead_preview_use', { article_path: location.pathname }); }
  ['lp-budget', 'lp-days', 'lp-min', 'lp-hot', 'lp-brief'].forEach(id => $(id).addEventListener('input', () => { track(); run(); }));
  run();
})();
