// Static server with CORS headers, used only to hand a local image to a browser page: node tools/serve-cors.mjs <root> <port>
import http from 'http'; import fs from 'fs'; import path from 'path';
const [root, port] = [process.argv[2] || '.', Number(process.argv[3] || 8101)];
http.createServer((q, s) => {
  const h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Private-Network': 'true', 'Access-Control-Allow-Headers': '*' };
  if (q.method === 'OPTIONS') { s.writeHead(204, h); return s.end(); }
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404, h); return s.end('nf'); }
  s.writeHead(200, { ...h, 'Content-Type': f.endsWith('.png') ? 'image/png' : 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
}).listen(port, '127.0.0.1', () => console.log('cors server', port));
