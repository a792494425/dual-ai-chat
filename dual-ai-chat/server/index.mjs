import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleGenerateAiResponse } from './aiProxy.mjs';
import { resolveStaticFilePath, shouldServeSpaFallback } from './staticServing.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

const readPositiveInteger = (value, fallback) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const port = readPositiveInteger(process.env.PORT, 3000);
const maxBodyBytes = readPositiveInteger(process.env.PROXY_MAX_BODY_BYTES, 15 * 1024 * 1024);

const mimeTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.map', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.ttf', 'font/ttf'],
  ['.webp', 'image/webp'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
]);

const sendJson = (res, statusCode, body) => {
  if (res.destroyed || res.writableEnded) return;

  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
};

const createRequestAbortController = (req, res) => {
  const controller = new AbortController();
  const abortIfClientClosed = () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  };

  req.on('aborted', abortIfClientClosed);
  res.on('close', abortIfClientClosed);
  return controller;
};

const readJsonBody = (req) => {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;

    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      size += Buffer.byteLength(chunk);
      if (size > maxBodyBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
};

const serveStatic = async (req, res) => {
  const requestedPath = resolveStaticFilePath(distDir, req.url || '/');
  let filePath = requestedPath;

  try {
    const fileStat = await stat(filePath);
    if (fileStat.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
  } catch {
    if (shouldServeSpaFallback(req.url || '/')) {
      filePath = path.join(distDir, 'index.html');
    }
  }

  try {
    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      throw new Error('Not a file');
    }

    const ext = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': mimeTypes.get(ext) || 'application/octet-stream',
      'Cache-Control': filePath.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    createReadStream(filePath).pipe(res);
  } catch {
    if (shouldServeSpaFallback(req.url || '/')) {
      filePath = path.join(distDir, 'index.html');
      try {
        const fileStat = await stat(filePath);
        if (fileStat.isFile()) {
          const ext = path.extname(filePath);
          res.writeHead(200, {
            'Content-Type': mimeTypes.get(ext) || 'application/octet-stream',
            'Cache-Control': 'no-cache',
          });

          if (req.method === 'HEAD') {
            res.end();
            return;
          }

          createReadStream(filePath).pipe(res);
          return;
        }
      } catch {
        // fall through to 404
      }
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
};

const server = createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/ai/generate') {
    const abortController = createRequestAbortController(req, res);

    try {
      const requestBody = await readJsonBody(req);
      const result = await handleGenerateAiResponse(requestBody, {
        signal: abortController.signal,
      });
      sendJson(res, result.status, result.body);
    } catch (error) {
      const message = error instanceof Error && error.message === 'Request body too large'
        ? '请求体过大。'
        : '本地代理无法解析请求。';
      sendJson(res, 400, {
        text: message,
        durationMs: 0,
        error: 'Invalid proxy request',
      });
    }
    return;
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    await serveStatic(req, res);
    return;
  }

  res.writeHead(405, { Allow: 'GET, HEAD, POST' });
  res.end();
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Dual AI Chat Docker server listening on http://0.0.0.0:${port}`);
});
