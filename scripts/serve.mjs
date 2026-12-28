/* سيرفر محلي صغير: بيشغّل الموقع الجاهز (out/) على الجهاز ده بس، من غير نت */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'out');
const PORT = Number(process.env.PORT) || 3210;
// على الجهاز: محلي بس. على Render لازم يفتح لبره، وRender بيحط RENDER=true لوحده
const HOST = process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');
const URL_ = `http://localhost:${PORT}/`;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.pdf': 'application/pdf',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon'
};

function openBrowser() {
  if (process.argv.includes('--open')) spawn('cmd', ['/c', 'start', '', URL_], { stdio: 'ignore', detached: true }).unref();
}
if (!existsSync(join(ROOT, 'index.html'))) {
  console.error('out/ folder is missing. Run: npm run build');
  process.exit(1);
}

createServer((req, res) => {
  let path;
  try { path = decodeURIComponent(new URL(req.url, URL_).pathname); } catch { res.writeHead(400).end(); return; }
  let file = normalize(join(ROOT, path));
  if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  // Next على Windows بيصدّر ملفات التحميل المسبق في فولدرات، والمتصفح بيطلبها باسم واحد بنقط
  if (!existsSync(file) && /__next\..+\.txt$/.test(file)) {
    const at = file.lastIndexOf('__next.');
    const alt = file.slice(0, at) + '__next.' + file.slice(at + 7, -4).split('.').join(sep) + '.txt';
    if (existsSync(alt)) file = alt;
  }
  const found = existsSync(file);
  if (!found) file = join(ROOT, '404.html');
  res.writeHead(found ? 200 : 404, {
    'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
    'Content-Length': statSync(file).size,
    'Cache-Control': path.startsWith('/_next/static/') ? 'public, max-age=31536000, immutable' : 'no-cache'
  });
  if (req.method === 'HEAD') res.end(); else createReadStream(file).pipe(res);
})
  .on('error', (e) => {
    if (e.code === 'EADDRINUSE') { openBrowser(); console.log(`Already running: ${URL_}`); } else throw e;
  })
  .listen(PORT, HOST, () => { console.log(`Running: ${URL_}`); openBrowser(); });
