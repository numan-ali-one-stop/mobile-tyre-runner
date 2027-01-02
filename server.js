'use strict';

/*
 * Production web server for self-hosting (Docker behind Traefik).
 * No npm dependencies. Serves the static site with clean URLs (/areas/derbyshire
 * -> areas/derbyshire.html) and runs the callback form at POST /api/callback,
 * reusing api/callback.js.
 *
 * Only public site files are served; source files (_build, api, server.js,
 * README, .env ...) are never exposed.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const callback = require('./api/callback.js');

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

// Public files: every .html page plus these assets.
const PUBLIC_ROOT_FILES = new Set(['/styles.css', '/script.js', '/favicon.svg', '/apple-touch-icon.png', '/robots.txt', '/sitemap.xml', '/feed.xml']);
const PUBLIC_DIRS = ['/images/', '/fonts/'];
const PAGE_DIRS = ['/', '/services/', '/areas/', '/guides/'];

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

// Simple per-IP limit on form submissions: 5 per hour.
const RATE_MAX = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const hits = new Map();

function clientIp(req) {
  return String(req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] ||
    (req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket.remoteAddress || '').trim();
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > RATE_WINDOW_MS) hits.delete(k);
  return recent.length > RATE_MAX;
}

// Minimal Express-style helpers so api/callback.js runs unchanged.
function wrapResponse(res) {
  res.status = code => { res.statusCode = code; return res; };
  res.json = obj => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); return res; };
  res.send = text => { res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end(String(text)); return res; };
  res.redirect = (code, url) => { res.writeHead(code, { Location: url }); res.end(); return res; };
  return res;
}

function isPublic(urlPath) {
  if (PUBLIC_ROOT_FILES.has(urlPath)) return true;
  if (PUBLIC_DIRS.some(d => urlPath.startsWith(d))) return true;
  if (urlPath.endsWith('.html')) return PAGE_DIRS.includes(path.posix.dirname(urlPath) + (path.posix.dirname(urlPath) === '/' ? '' : '/'));
  return false;
}

function sendFile(res, file, status, method) {
  const ext = path.extname(file);
  const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream' };
  // Same cache rules as vercel.json (styles.css/script.js are linked with a ?v=<content hash>).
  headers['Cache-Control'] = ext === '.html' ? 'no-cache'
    : file.includes(`${path.sep}images${path.sep}`) ? 'public, max-age=2592000'
    : (ext === '.woff2' || ext === '.css' || ext === '.js') ? 'public, max-age=31536000, immutable'
    : 'public, max-age=3600';
  res.writeHead(status, headers);
  if (method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
}

function fileFor(urlPath) {
  const file = path.join(ROOT, urlPath);
  if (!file.startsWith(ROOT + path.sep)) return null; // path traversal guard
  try { return fs.statSync(file).isFile() ? file : null; } catch (e) { return null; }
}

const server = http.createServer(async (req, res) => {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);

  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }

  if (urlPath === '/healthz') { res.writeHead(200); return res.end('ok'); }

  if (urlPath === '/api/callback') {
    if (req.method === 'POST' && rateLimited(clientIp(req))) {
      return wrapResponse(res).status(429).json({ error: 'Too many requests.' });
    }
    try { return await callback(req, wrapResponse(res)); } catch (e) {
      console.error('callback crashed', e);
      if (!res.headersSent) return wrapResponse(res).status(500).json({ error: 'Something went wrong.' });
      return;
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }

  // Short links for customers (temporary 302). Keep in step with vercel.json and src/worker.js.
  const shortPath = urlPath.length > 1 ? urlPath.replace(/\/+$/, '') : urlPath;
  if (shortPath === '/review' || shortPath === '/reviews') return res.writeHead(302, { Location: 'https://g.page/r/CYRQVM-MCtgoEBM/review' }), res.end();

  // Canonical clean URLs: /index.html -> /, /contact.html -> /contact, /about/ -> /about
  if (urlPath === '/index.html' || urlPath === '/index') return res.writeHead(301, { Location: '/' }), res.end();
  if (urlPath.endsWith('.html')) return res.writeHead(301, { Location: urlPath.slice(0, -5) }), res.end();
  if (urlPath.length > 1 && urlPath.endsWith('/')) return res.writeHead(301, { Location: urlPath.replace(/\/+$/, '') }), res.end();

  const candidate = urlPath === '/' ? '/index.html' : (path.extname(urlPath) ? urlPath : urlPath + '.html');
  const file = isPublic(candidate) && candidate !== '/404.html' ? fileFor(candidate) : null;
  if (file) return sendFile(res, file, 200, req.method);

  return sendFile(res, path.join(ROOT, '404.html'), 404, req.method);
});

server.listen(PORT, () => console.log(`Mobile Tyre Runner listening on :${PORT}`));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
