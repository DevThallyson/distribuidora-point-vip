'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const ASSETS_ROOT = path.resolve(ROOT, 'assets');
const THREE_BUILD_ROOT = path.resolve(ROOT, 'node_modules/three/build');
const THREE_JSM_ROOT = path.resolve(ROOT, 'node_modules/three/examples/jsm');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.ico': 'image/x-icon'
};

const ALLOWED_STATIC = new Set([
  'index.html',
  'privacidade.html',
  'cookies.html',
  'termos.html',
  'styles.css',
  'scene3d.js',
  'copao3d.js',
  'compliance.js',
  'app.js',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest'
]);

const ALLOWED_ASSET_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.glb']);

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

function resolveSafeFile(pathname) {
  const aliasMap = {
    '/': 'index.html',
    '/privacidade': 'privacidade.html',
    '/cookies': 'cookies.html',
    '/termos': 'termos.html'
  };

  const relName = aliasMap[pathname] || pathname.replace(/^\/+/, '');

  if (ALLOWED_STATIC.has(relName)) {
    const filePath = path.resolve(ROOT, relName);
    if (filePath.startsWith(ROOT + path.sep)) {
      return { filePath, cache: 'public, max-age=60, must-revalidate' };
    }
  }

  if (relName.startsWith('assets/')) {
    const sub = relName.slice('assets/'.length);
    const filePath = path.resolve(ASSETS_ROOT, sub);
    const ext = path.extname(filePath).toLowerCase();
    if (filePath.startsWith(ASSETS_ROOT + path.sep) && ALLOWED_ASSET_EXTS.has(ext)) {
      return { filePath, cache: 'public, max-age=604800' };
    }
  }

  if (relName.startsWith('vendor/three/jsm/')) {
    const sub = relName.slice('vendor/three/jsm/'.length);
    const filePath = path.resolve(THREE_JSM_ROOT, sub);
    if (filePath.startsWith(THREE_JSM_ROOT + path.sep) && filePath.endsWith('.js')) {
      return { filePath, cache: 'public, max-age=604800' };
    }
  } else if (relName.startsWith('vendor/three/')) {
    const sub = relName.slice('vendor/three/'.length);
    const filePath = path.resolve(THREE_BUILD_ROOT, sub);
    if (filePath.startsWith(THREE_BUILD_ROOT + path.sep) && filePath.endsWith('.js')) {
      return { filePath, cache: 'public, max-age=604800' };
    }
  }

  return null;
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

  const resolved = resolveSafeFile(pathname);
  if (!resolved) {
    sendHeaders(res, 404, 'text/html; charset=utf-8', 'no-store');
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>404 | Distribuidora Point Vip</title></head><body style="background:#0a0808;color:#faf7f5;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h1>Página não encontrada</h1><p><a href="/" style="color:#ff333d">Voltar para a Distribuidora Point Vip</a></p></div></body></html>');
    return;
  }

  fs.readFile(resolved.filePath, (err, data) => {
    if (err) {
      const code = err.code === 'ENOENT' ? 404 : 500;
      sendHeaders(res, code, 'text/plain; charset=utf-8', 'no-store');
      res.end(code === 404 ? 'Not Found' : 'Internal Server Error');
      return;
    }
    const ext = path.extname(resolved.filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    sendHeaders(res, 200, mime, resolved.cache);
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
