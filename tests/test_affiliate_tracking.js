const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../static/js/affiliate-tracking.js'), 'utf8');
function click({dnt, marked = true, href = 'https://get.murf.ai/issued?sid=private', gtag = true, ratio = 0, article = 'example', inContent = true} = {}) {
  const listeners = [], events = [];
  const window = {location: {href: 'https://aiprofreelancer.com/posts/example/', hostname: 'aiprofreelancer.com'}};
  if (gtag) window.gtag = (...args) => events.push(args);
  const content = {getBoundingClientRect: () => ({top: -300, height: 900})};
  const link = {href, getAttribute: () => article, closest: () => inContent ? content : null,
                getBoundingClientRect: () => ({top: -300 + ratio * 900})};
  vm.runInNewContext(source, {window, navigator: {doNotTrack: dnt}, URL,
    document: {addEventListener: (_, callback) => listeners.push(callback)}});
  listeners.forEach(listener => listener({target: {closest: selector => marked && selector.includes('data-affiliate') ? link : null}}));
  return events;
}
for (const [ratio, position] of [[0,'top'],[0.3334,'middle'],[0.5,'middle'],[0.6667,'bottom'],[1,'bottom']]) {
  const events = click({ratio});
  assert.equal(events.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(events[0])), ['event', 'affiliate_click', {
    program: 'murf', article: 'example', position, transport_type: 'beacon'
  }]);
  assert.ok(!JSON.stringify(events).includes('private'));
}
for (const options of [{dnt:'1'},{dnt:'yes'},{marked:false},{gtag:false},{inContent:false},
  {article:'person@example.com'},{href:'https://unknown.example/'},{href:'https://aiprofreelancer.com/'},
  {href:'javascript:alert(1)'}]) assert.equal(click(options).length, 0);
for (const [host, program] of Object.entries({'mangools.com':'mangools','try.elevenlabs.io':'elevenlabs',
  'beautifulai.partnerlinks.io':'beautifulai','ultahost.com':'ultahost','www.hostinger.com':'hostinger',
  'systeme.io':'systeme','www.tradingview.com':'tradingview'})) {
  assert.equal(click({href:`https://${host}/issued`})[0][2].program,program);
}
console.log('Affiliate tracking: positions, host mapping, privacy, DNT, nested targets and exclusions passed');
{
  // 23/11/2026: Microsoft Ads UET nhan cung su kien affiliate_click (muc tieu chuyen doi)
  const listeners = [], uet = [];
  const window = {location: {href: 'https://aiprofreelancer.com/posts/example/', hostname: 'aiprofreelancer.com'},
    gtag: () => {}, uetq: {push: (...a) => uet.push(a)}};
  const content = {getBoundingClientRect: () => ({top: 0, height: 900})};
  const link = {href: 'https://get.murf.ai/x?sid=private', getAttribute: () => 'example', closest: () => content,
                getBoundingClientRect: () => ({top: 10})};
  vm.runInNewContext(source, {window, navigator: {}, URL, document: {addEventListener: (_, cb) => listeners.push(cb)}});
  listeners.forEach(l => l({target: {closest: sel => sel.includes('data-affiliate') ? link : null}}));
  assert.deepEqual(JSON.parse(JSON.stringify(uet)), [['event', 'affiliate_click', {event_category: 'murf', event_label: 'example'}]]);
  console.log('UET affiliate_click passed');
}
{
  // 01/12/2026: beacon may chu van gui khi GA4 bi adblock chan (khong co gtag); khong gui khi DNT
  const run = (gtag, dnt) => {
    const listeners = [], beacons = [];
    const window = {location: {href: 'https://aiprofreelancer.com/posts/example/', hostname: 'aiprofreelancer.com'}};
    if (gtag) window.gtag = () => {};
    const content = {getBoundingClientRect: () => ({top: 0, height: 900})};
    const link = {href: 'https://www.hostinger.com/vps?REFERRALCODE=X', getAttribute: () => 'example', closest: () => content,
                  getBoundingClientRect: () => ({top: 10})};
    vm.runInNewContext(source, {window, navigator: {doNotTrack: dnt, sendBeacon: u => beacons.push(u)}, URL,
      document: {addEventListener: (_, cb) => listeners.push(cb)}});
    listeners.forEach(l => l({target: {closest: sel => sel.includes('data-affiliate') ? link : null}}));
    return beacons;
  };
  assert.deepEqual(run(false), ['https://aipf-clicks.clickcounter.workers.dev/c?p=hostinger&a=example&pos=top']);
  assert.equal(run(true).length, 1);
  assert.equal(run(false, '1').length, 0);
  assert.ok(!run(false)[0].includes('REFERRALCODE'));
  console.log('Server-side click beacon passed');
}
