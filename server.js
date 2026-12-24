const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, 'docs');
const PORT = process.env.PORT || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

// Only files that exist in docs/ at startup are served, so a request can
// never reach anything outside that folder.
const files = new Map();
for (const entry of fs.readdirSync(ROOT, { recursive: true })) {
  const type = TYPES[path.extname(entry)];
  if (type) {
    const url = '/' + entry.split(path.sep).join('/');
    files.set(url, { type, body: fs.readFileSync(path.join(ROOT, entry)) });
  }
}
files.set('/', files.get('/index.html'));
files.set('/qr', files.get('/qr.html'));

http
  .createServer((req, res) => {
    const file = files.get(req.url.split('?')[0]);
    if (!file) {
      res.writeHead(302, { Location: '/' });
      return res.end();
    }
    res.writeHead(200, { 'Content-Type': file.type });
    res.end(file.body);
  })
  .listen(PORT, () => console.log(`Duck hunt running at http://localhost:${PORT}`));
