// Serves the Nukkad site for tests, with the real supabase-js <script>
// swapped for support/mock-supabase.js (a fake in-memory backend).
// Nothing here ever talks to the real database.
//
//   node server.js            → http://127.0.0.1:8770
//   PORT=9000 node server.js  → another port
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MOCK = path.join(__dirname, 'support', 'mock-supabase.js');
const PORT = Number(process.env.PORT) || 8770;
const SUPABASE_TAG = /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js[^"]*"[^>]*><\/script>/;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.jpg': 'image/jpeg',
};

function send(res, status, body, type) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);

  if (urlPath === '/' || urlPath === '/index.html') {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    if (!SUPABASE_TAG.test(html)) {
      // Refuse to serve: the page would talk to the real backend
      return send(res, 500, 'supabase <script> tag not found in index.html', 'text/plain');
    }
    return send(res, 200, html.replace(SUPABASE_TAG, '<script src="/__mock/mock-supabase.js"></script>'), TYPES['.html']);
  }
  if (urlPath === '/__mock/mock-supabase.js') {
    return send(res, 200, fs.readFileSync(MOCK), TYPES['.js']);
  }

  const file = path.join(ROOT, urlPath);
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, 'forbidden', 'text/plain');
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'not found', 'text/plain');
    send(res, 200, data, TYPES[path.extname(file)] || 'application/octet-stream');
  });
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Nukkad test server (fake backend): http://127.0.0.1:${PORT}`);
});
