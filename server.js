'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const ALLOWED_STATIC = new Set([
  'index.html',
  'privacidade.html',
  'cookies.html',
  'termos.html',
  'styles.css',
  'scene3d.js',
  'compliance.js',
  'app.js',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest'
]);

function sendHeaders(res, status, contentType, cacheControl) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendHeaders(res, 405, 'text/plain; charset=utf-8', 'no-store');
    res.end('Method Not Allowed');
    return;
  }

  let pathname = '/';
  try {
    const parsed = new URL(req.url || '/', 'http://localhost');
    pathname = decodeURIComponent(parsed.pathname);
  } catch (_) {
    sendHeaders(res, 400, 'text/plain; charset=utf-8', 'no-store');
    res.end('Bad Request');
    return;
  }

  // Clean route aliases for legal pages
  const aliasMap = {
    '/': 'index.html',
    '/privacidade': 'privacidade.html',
    '/cookies': 'cookies.html',
    '/termos': 'termos.html'
  };

  const relName = aliasMap[pathname] || pathname.replace(/^\/+/, '');
  if (!ALLOWED_STATIC.has(relName)) {
    sendHeaders(res, 404, 'text/html; charset=utf-8', 'no-store');
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>404 | Distribuidora Point Vip</title></head><body style="background:#0c0a08;color:#f4ede2;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h1>Página não encontrada</h1><p><a href="/" style="color:#eebe65">Voltar para a Distribuidora Point Vip</a></p></div></body></html>');
    return;
  }

  const filePath = path.resolve(ROOT, relName);
  if (!filePath.startsWith(ROOT + path.sep)) {
    sendHeaders(res, 403, 'text/plain; charset=utf-8', 'no-store');
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendHeaders(res, 500, 'text/plain; charset=utf-8', 'no-store');
      res.end('Internal Server Error');
      return;
    }
    const ext = path.extname(relName).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const cache = ext === '.html' ? 'public, max-age=300' : 'public, max-age=86400';
    sendHeaders(res, 200, mime, cache);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Distribuidora Point Vip server running at http://localhost:${PORT}`);
});
