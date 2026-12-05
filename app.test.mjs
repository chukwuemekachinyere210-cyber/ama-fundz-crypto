import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from './app.mjs';

async function start(t, options) {
  const server = createApp(options).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}

test('all nine pages, internal links, media and HTTP behavior', async (t) => {
  const base = await start(t, { env: {} });
  const routes = ['/', '/about', '/services', '/education', '/risk', '/faq', '/contact', '/privacy', '/terms'];
  const titles = new Set();
  const links = new Set();
  for (const route of routes) {
    const res = await fetch(base + route);
    const html = await res.text();
    assert.equal(res.status, 200, route);
    assert.equal([...html.matchAll(/<h1>/g)].length, 1, route);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) links.add(link);
    if (route === '/') assert.match(html, /Understanding Cryptocurrency\..*Navigating Digital Markets\./);
    if (route === '/contact') assert.match(html, /<fieldset disabled>/);
  }
  assert.equal(titles.size, routes.length);
  for (const route of routes) assert.ok(links.has(route), route);
  for (const link of links) assert.equal((await fetch(base + link)).status, 200, link);
  const head = await fetch(base + '/market.svg', { method: 'HEAD' });
  assert.equal(head.headers.get('content-type'), 'image/svg+xml');
  assert.equal(await head.text(), '');
  assert.equal((await fetch(base + '/missing')).status, 404);
  assert.equal((await fetch(base + '/contact', { method: 'POST' })).status, 503);
  assert.equal((await fetch(base + '/healthz')).status, 200);
  assert.equal((await fetch(base + '/sitemap.xml')).status, 200);
  assert.equal((await fetch(base + '/robots.txt')).status, 200);
});

const origin = 'https://ama.example';
const mailEnv = {
  RESEND_API_KEY: 'test-only', CONTACT_FROM: 'website@ama.example', CONTACT_TO: 'office@ama.example',
  PUBLIC_ORIGIN: origin, NODE_ENV: 'production'
};
const valid = { name: 'Test Visitor', email: 'visitor@example.org', subject: 'Education inquiry', message: 'Can you explain liquidity?' };
function post(base, values, requestOrigin = origin) {
  return fetch(base + '/contact', { method: 'POST', headers: { Origin: requestOrigin }, body: new URLSearchParams(values) });
}

test('contact validation, spam limits and plain-text provider handoff', async (t) => {
  const sent = [];
  const base = await start(t, { env: mailEnv, fetchEmail: async (url, request) => {
    sent.push({ url, ...request, body: JSON.parse(request.body) });
    return new Response('{}', { status: 200 });
  } });
  const contact = await fetch(base + '/contact');
  assert.match(contact.headers.get('content-security-policy'), /form-action 'self'/);
  assert.match(contact.headers.get('strict-transport-security'), /max-age=/);
  assert.doesNotMatch(await contact.text(), /fieldset disabled/);
  assert.equal((await post(base, valid, 'https://other.example')).status, 403);
  assert.equal((await post(base, { ...valid, email: 'bad' })).status, 422);
  assert.equal((await post(base, { ...valid, website: 'bot' })).status, 400);
  assert.equal((await post(base, { ...valid, message: 'x'.repeat(17000) })).status, 413);
  const message = '<b>example</b>\nCan you explain liquidity?';
  const success = await post(base, { ...valid, message });
  assert.equal(success.status, 200);
  assert.match(await success.text(), /accepted for delivery/);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, 'https://api.resend.com/emails');
  assert.equal(sent[0].body.reply_to, valid.email);
  assert.ok(sent[0].body.text.includes(message));
  assert.equal(sent[0].body.html, undefined);
  assert.equal((await post(base, { ...valid, message })).status, 429);
  assert.equal((await post(base, { ...valid, subject: '' })).status, 422);
  assert.equal((await post(base, { ...valid, message: 'Another inquiry' })).status, 429);
  assert.equal(sent.length, 1);
});

test('failed delivery can be retried with the same provider idempotency key', async (t) => {
  const keys = [];
  const base = await start(t, { env: mailEnv, fetchEmail: async (_url, request) => {
    keys.push(request.headers['Idempotency-Key']);
    return new Response('{}', { status: keys.length === 1 ? 503 : 200 });
  } });
  assert.equal((await post(base, valid)).status, 502);
  assert.equal((await post(base, valid)).status, 200);
  assert.equal(keys[0], keys[1]);
});
