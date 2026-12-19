/**
 * LearnLite AI — Local Full-Stack Development Server (Frontend + /api/gemini)
 * Zero external dependencies. Serves static assets and mounts api/gemini.js on port 3000.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const MAX_BODY_BYTES = 128 * 1024;

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(ROOT, '.env'));

const apiGeminiHandler = require(path.join(ROOT, 'api', 'gemini.js'));
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const PUBLIC_FILES = new Set(['index.html', 'manifest.webmanifest', 'sw.js']);
const PUBLIC_DIRS = ['css/', 'js/'];

function isPublicPath(relPath) {
  const normalized = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (PUBLIC_FILES.has(normalized)) return true;
  return PUBLIC_DIRS.some((dir) => normalized.startsWith(dir));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function createVercelCompatibleResponse(res) {
  return {
    setHeader(name, value) {
      res.setHeader(name, value);
    },
    status(code) {
      res.statusCode = code;
      return this;
    },
    json(payload) {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(payload));
    }
  };
}

const server = http.createServer(async (req, res) => {
  const rawUrl = req.url || '/';
  const pathname = decodeURIComponent(rawUrl.split('?')[0]);

  if (pathname === '/api/gemini' || pathname === '/api/gemini/') {
    try {
      if (req.method === 'POST') {
        const rawBody = await readRequestBody(req);
        try {
          req.body = rawBody ? JSON.parse(rawBody) : {};
        } catch (_) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
          return;
        }
      }
      await apiGeminiHandler(req, createVercelCompatibleResponse(res));
    } catch (err) {
      res.statusCode = err.statusCode || 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
    }
    return;
  }

  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(ROOT, relPath);
  const rootPrefix = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;

  if (!resolved.startsWith(rootPrefix) || !isPublicPath(relPath) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    // SPA fallback to index.html for clean client routes, 404 for missing asset extensions
    if (path.extname(relPath)) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not found');
      return;
    }
    const indexFile = path.join(ROOT, 'index.html');
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES['.html']);
    fs.createReadStream(indexFile).pipe(res);
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  fs.createReadStream(resolved).pipe(res);
});

server.listen(PORT, () => {
  const hasKey = Boolean(
    process.env.GEMINI_API_KEY &&
    process.env.GEMINI_API_KEY.trim() &&
    !process.env.GEMINI_API_KEY.includes('your_gemini_api_key')
  );
  console.log(`LearnLite AI server running at http://localhost:${PORT}`);
  console.log(`Backend route: http://localhost:${PORT}/api/gemini (${hasKey ? 'Gemini API configured' : 'Demo Mode — set GEMINI_API_KEY in .env for live Gemini'})`);
});
