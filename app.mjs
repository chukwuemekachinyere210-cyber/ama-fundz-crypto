import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import staticAssets from './assets.mjs';
import { isIP } from 'node:net';
import { pages } from './content.mjs';
import { render } from './render.mjs';

const assets = new Map([
  ['/style.css', 'text/css; charset=utf-8'],
  ['/menu.js', 'text/javascript; charset=utf-8'],
  ['/market-chart.html', 'text/html; charset=utf-8'],
  ['/market-rates.html', 'text/html; charset=utf-8'],
  ['/widget.css', 'text/css; charset=utf-8'],
  ['/brand.svg', 'image/svg+xml'],
  ['/market.svg', 'image/svg+xml']
]);
const HTML = 'text/html; charset=utf-8';
const MAX_BODY = 16000;
const WINDOW = 10 * 60 * 1000;
const fields = { name: 100, email: 254, subject: 120, message: 3000 };
const mailbox = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
const controlCharacters = /[\x00-\x08\x0a-\x1f\x7f]/u;
const forbiddenAddressCharacters = /[\r\n]/u;

function respond(res, status, body, type = HTML) {
  res.writeHead(status, { 'Content-Type': type });
  res.end(res.req.method === 'HEAD' ? undefined : body);
}

function permitted(limits, address) {
  const now = Date.now();
  for (const [key, entry] of limits) {
    if (entry.until <= now) limits.delete(key);
  }
  if (!limits.has(address) && limits.size >= 2048) return false;
  const entry = limits.get(address) ?? { count: 0, until: now + WINDOW };
  if (entry.count >= 6) return false;
  entry.count++;
  limits.set(address, entry);
  return true;
}

async function readForm(req) {
  if (Number(req.headers['content-length']) > MAX_BODY) { req.resume(); return null; }
  const buffers = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.byteLength;
    if (bytes > MAX_BODY) { req.resume(); return null; }
    buffers.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(buffers).toString('utf8'));
}

export function createApp({ env = process.env, fetchEmail = fetch } = {}) {
  const origin = new URL(env.PUBLIC_ORIGIN || 'http://127.0.0.1:3000');
  if (!['http:', 'https:'].includes(origin.protocol) || origin.href !== origin.origin + '/') {
    throw new Error('PUBLIC_ORIGIN must be an HTTP(S) origin with no path.');
  }
  if (env.NODE_ENV === 'production' && origin.protocol !== 'https:') {
    throw new Error('Production PUBLIC_ORIGIN must use HTTPS.');
  }
  const { RESEND_API_KEY: apiKey, CONTACT_FROM: from, CONTACT_TO: to } = env;
  const enabled = Boolean(apiKey && mailbox.test(from ?? '') && mailbox.test(to ?? ''));
  const limits = new Map();
  const digests = new Map();

  async function contact(req, res) {
    const result = (status, notice) => respond(res, status, render('/contact', { enabled, notice }));
    if (!enabled) return result(503, 'Message delivery is pending configuration.');
    if (req.headers.origin !== origin.origin || (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
      return result(403, 'Open the contact page on the official site and try again.');
    }
    if (req.headers['content-type']?.split(';')[0].trim() !== 'application/x-www-form-urlencoded') {
      return result(415, 'Please submit the form from the contact page.');
    }

    const forwarded = req.headers['x-forwarded-for']?.split(',').at(-1)?.trim();
    const address = env.TRUST_PROXY === '1' && isIP(forwarded ?? '') ? forwarded : req.socket.remoteAddress ?? 'unknown';
    if (!permitted(limits, address)) {
      res.setHeader('Retry-After', '600');
      return result(429, 'Too many attempts. Please try again in ten minutes.');
    }
    const params = await readForm(req);
    if (!params) {
      res.setHeader('Connection', 'close');
      return result(413, 'The submission is too large. Shorten your message and try again.');
    }
    if (params.get('website')) return result(400, 'The form could not be accepted.');
    const values = {};
    for (const [key, max] of Object.entries(fields)) {
      const value = params.get(key)?.trim();
      const check = key === 'message' ? value?.replace(/[\r\n]/g, '') : value;
      if (params.getAll(key).length !== 1 || !value || value.length > max || controlCharacters.test(check)) {
        return result(422, 'Check all required fields and their character limits, then try again.');
      }
      values[key] = value;
    }
    if (!mailbox.test(values.email) || forbiddenAddressCharacters.test(values.email)) {
      return result(422, 'Enter a valid email address.');
    }

    const token = createHash('sha256').update(JSON.stringify(values)).digest('hex');
    const now = Date.now();
    for (const [key, expiry] of digests) {
      if (expiry <= now) digests.delete(key);
    }
    if (digests.has(token) || digests.size >= 2048) {
      return result(429, 'Please wait before sending this inquiry again.');
    }
    digests.set(token, now + WINDOW);

    try {
      const email = await fetchEmail('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(8000),
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': 'ama-contact/' + token },
        body: JSON.stringify({
          from, to: [to], reply_to: values.email,
          subject: 'AMA FUNDZ website inquiry',
          text: `Name: ${values.name}\nEmail: ${values.email}\nSubject: ${values.subject}\n\n${values.message}`
        })
      });
      await email.body?.cancel();
      if (!email.ok) throw new Error('Delivery unavailable');
      return result(200, 'Thank you. Your inquiry has been accepted for delivery.');
    } catch {
      digests.delete(token);
      return result(502, 'Message delivery was not confirmed. Please try again shortly.');
    }
  }

  return createServer({ requestTimeout: 15000, headersTimeout: 10000, maxHeaderSize: 8192 }, async (req, res) => {
    res.setHeader('Content-Security-Policy', "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; frame-src 'self'; form-action 'self'; img-src 'self'; style-src 'self'; script-src 'self'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cache-Control', 'no-store');
    if (origin.protocol === 'https:') res.setHeader('Strict-Transport-Security', 'max-age=31536000');

    try {
      const url = new URL(req.url, origin);
      const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : '/';
      if (path === '/contact' && req.method === 'POST') return await contact(req, res);
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', path === '/contact' ? 'GET, HEAD, POST' : 'GET, HEAD');
        return respond(res, 405, 'Method not allowed', 'text/plain; charset=utf-8');
      }
      if (path === '/healthz') return respond(res, 200, 'OK', 'text/plain; charset=utf-8');
      if (assets.has(path)) {
        if (path === '/market-chart.html' || path === '/market-rates.html') {
          res.setHeader('Content-Security-Policy', "default-src 'none'; base-uri 'none'; frame-ancestors 'self'; frame-src https://www.tradingview-widget.com https://s.tradingview.com; form-action 'none'; script-src https://s3.tradingview.com/external-embedding/; style-src 'self' 'unsafe-inline'");
          res.setHeader('X-Frame-Options', 'SAMEORIGIN');
        }
        const body = staticAssets[path];
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return respond(res, 200, body, assets.get(path));
      }
      if (path === '/robots.txt') return respond(res, 200, `User-agent: *\nAllow: /\nSitemap: ${origin.origin}/sitemap.xml\n`, 'text/plain; charset=utf-8');
      if (path === '/sitemap.xml') {
        const locations = Object.keys(pages).map((page) => '<url><loc>' + origin.origin + page + '</loc></url>').join('');
        return respond(res, 200, '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + locations + '</urlset>', 'application/xml; charset=utf-8');
      }
      if (!Object.hasOwn(pages, path)) return respond(res, 404, render('/404'));
      return respond(res, 200, render(path, { enabled }));
    } catch {
      if (!res.headersSent && !res.destroyed) respond(res, 500, 'The request could not be completed.', 'text/plain; charset=utf-8');
    }
  });
}



