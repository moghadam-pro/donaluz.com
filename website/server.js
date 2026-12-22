// donaluz — coming-soon landing server
// Zero dependencies. Node.js 18+ (tested for Node 24 LTS on CloudPanel).
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3022;
const HOST = process.env.HOST || '127.0.0.1'; // CloudPanel's nginx proxies to 127.0.0.1
const ROOT = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const SUBS_FILE = path.join(DATA_DIR, 'subscribers.jsonl');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

fs.mkdirSync(DATA_DIR, { recursive: true });

// --- tiny in-memory rate limiter for the subscribe endpoint -----------------
const hits = new Map(); // ip -> [timestamps]
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5; // max 5 requests / 10 minutes / IP
}
setInterval(() => hits.clear(), 60 * 60 * 1000).unref();

function clientIp(req) {
  return (
    req.headers['cf-connecting-ip'] ||
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket.remoteAddress ||
    'unknown'
  );
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(body);
}

function json(res, status, obj) {
  send(res, status, JSON.stringify(obj), { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
}

function readBody(req, limit = 4096) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

async function handleSubscribe(req, res) {
  if (limited(clientIp(req))) return json(res, 429, { ok: false, error: 'rate_limited' });
  let payload;
  try {
    payload = JSON.parse(await readBody(req));
  } catch {
    return json(res, 400, { ok: false, error: 'bad_request' });
  }
  if (payload.website) return json(res, 200, { ok: true }); // honeypot: silently accept bots
  const email = String(payload.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return json(res, 422, { ok: false, error: 'invalid_email' });

  const line = JSON.stringify({
    email,
    at: new Date().toISOString(),
    ip: clientIp(req),
    country: req.headers['cf-ipcountry'] || null,
    lang: String(payload.lang || '').slice(0, 8) || null,
  });
  await fsp.appendFile(SUBS_FILE, line + '\n', 'utf8');
  return json(res, 200, { ok: true });
}

async function serveStatic(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT)) return send(res, 403, 'Forbidden');

  let stat;
  try {
    stat = await fsp.stat(file);
    if (stat.isDirectory()) return serveStatic(req, res, rel.replace(/\/?$/, '/'));
  } catch {
    // unknown route → landing page (single-page fallback)
    return serveStatic(req, res, '/index.html');
  }

  const ext = path.extname(file).toLowerCase();
  const isHtml = ext === '.html';
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Last-Modified': stat.mtime.toUTCString(),
    'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=604800',
  };
  if (req.headers['if-modified-since'] && new Date(req.headers['if-modified-since']) >= new Date(stat.mtime.toUTCString())) {
    return send(res, 304, null, headers);
  }
  res.writeHead(200, { ...SECURITY_HEADERS, ...headers });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/healthz') return json(res, 200, { ok: true, uptime: process.uptime() });
    if (pathname === '/api/subscribe') {
      if (req.method !== 'POST') return json(res, 405, { ok: false });
      return await handleSubscribe(req, res);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method Not Allowed');
    return await serveStatic(req, res, pathname);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) json(res, 500, { ok: false });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`donaluz is live → http://${HOST}:${PORT}`);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
