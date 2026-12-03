import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const CMS_URL = (process.env.ESHOBE_CMS_URL || '').replace(/\/+$/, '');
const API_KEY = process.env.ESHOBE_API_KEY || '';
const REVALIDATE_SECRET = process.env.ESHOBE_REVALIDATE_SECRET || '';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const CMS_PROXY_PREFIXES = [
  '/api/site',
  '/api/pages',
  '/api/posts',
  '/api/products',
  '/api/categories',
  '/api/menus',
  '/api/store',
  '/api/checkout',
  '/api/payments/',
  '/api/media/file/',
];

const PUBLIC_COLLECTION_PREFIXES = [
  '/api/pages',
  '/api/posts',
  '/api/products',
  '/api/categories',
  '/api/menus',
];

function isCmsProxyPath(pathname) {
  return CMS_PROXY_PREFIXES.some((prefix) =>
    prefix.endsWith('/') ? pathname.startsWith(prefix) : pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isPublicCollectionPath(pathname) {
  return PUBLIC_COLLECTION_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

async function proxyToCms(req, res, urlObj) {
  if (!CMS_URL) {
    res.writeHead(503, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'ESHOBE_CMS_URL is not configured' }));
    return;
  }

  const targetUrl = new URL(`${urlObj.pathname}${urlObj.search}`, CMS_URL);

  // Per THEME_API.md §3: when using a site API key for public collection reads,
  // enforce published-only so drafts are never exposed to anonymous visitors.
  if (
    API_KEY &&
    req.method === 'GET' &&
    isPublicCollectionPath(urlObj.pathname) &&
    !targetUrl.searchParams.has('where[_status][equals]')
  ) {
    targetUrl.searchParams.set('where[_status][equals]', 'published');
  }

  const headers = new Headers();
  const accept = req.headers['accept'];
  if (accept) headers.set('accept', accept);
  const contentType = req.headers['content-type'];
  if (contentType) headers.set('content-type', contentType);
  const ifNoneMatch = req.headers['if-none-match'];
  if (ifNoneMatch) headers.set('if-none-match', ifNoneMatch);

  if (API_KEY && (req.method === 'GET' || req.method === 'HEAD')) {
    headers.set('authorization', `Bearer ${API_KEY}`);
  } else if (req.headers['host']) {
    headers.set('host', req.headers['host']);
  }

  const body =
    req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req);

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      redirect: 'manual',
    });

    const outHeaders = {};
    for (const [k, v] of upstream.headers.entries()) {
      const lower = k.toLowerCase();
      if (lower === 'transfer-encoding' || lower === 'connection' || lower === 'content-encoding') {
        continue;
      }
      outHeaders[k] = v;
    }

    res.writeHead(upstream.status, outHeaders);
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.end(buf);
  } catch (err) {
    res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'cms-upstream-error', message: err.message }));
  }
}

async function serveStatic(res, pathname) {
  const relPath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(__dirname, `.${relPath}`);
  if (!resolved.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const data = await fs.readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'content-type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const { pathname } = urlObj;

  if (pathname === '/api/health' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, theme: 'homepage-cloth', cmsConfigured: Boolean(CMS_URL) }));
    return;
  }

  if (pathname === '/api/revalidate' && req.method === 'POST') {
    if (REVALIDATE_SECRET) {
      const auth = req.headers['authorization'] || '';
      const headerSecret = req.headers['x-revalidate-secret'] || '';
      if (auth !== `Bearer ${REVALIDATE_SECRET}` && headerSecret !== REVALIDATE_SECRET) {
        res.writeHead(401, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'unauthorized' }));
        return;
      }
    }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ revalidated: true }));
    return;
  }

  if (isCmsProxyPath(pathname)) {
    await proxyToCms(req, res, urlObj);
    return;
  }

  await serveStatic(res, pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`homepage-cloth listening on http://${HOST}:${PORT}`);
});
