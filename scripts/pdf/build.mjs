/* node scripts/pdf/build.mjs marketing [full|summary]  →  public/pdf/<id>-*.pdf
   لو book.mjs فيه out: الملفات بتطلع في الفولدر ده بأسماء عربي، وunit بيغير كلمة «المحاضرة» */
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse, inline } from './markup.mjs';
import { contact } from '../../data/contact.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const [id = 'marketing', only] = process.argv.slice(2);
const cfg = (await import(pathToFileURL(join(ROOT, 'content', id, 'book.mjs')).href)).default;
const unit = cfg.unit || 'المحاضرة', LEC = 'ملخص كل فصل لوحده';
if (cfg.out) mkdirSync(join(cfg.out, LEC), { recursive: true });
const safe = (t) => t.replace(/«من الكتاب»/g, '').replace(/[:/\\?*"<>|]/g, ' -').replace(/\s+/g, ' ').trim();
const target = (kind, c) => !cfg.out ? join(ROOT, 'public/pdf', c ? `${id}-lec-${String(c.n).padStart(2, '0')}.pdf` : `${id}-${kind}.pdf`)
  : c ? join(cfg.out, LEC, `${String(c.n).padStart(2, '0')} - ${safe(c.title)}.pdf`) : join(cfg.out, `${safe(cfg.title)} - ${kind === 'full' ? 'الكتاب الكامل' : 'الملخص'}.pdf`);
const font = (f, w, sub) => `@font-face{font-family:'${f === 'alexandria' ? 'Alexandria' : 'IBM Plex Sans Arabic'}';font-weight:${w};src:url('${pathToFileURL(join(ROOT, `node_modules/@fontsource/${f}/files/${f}-${sub}-${w}-normal.woff2`)).href}') format('woff2');${sub === 'arabic' ? 'unicode-range:U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FEFF' : 'unicode-range:U+0000-00FF,U+2000-206F,U+2190-2193,U+2212,U+00D7'}}`;
const fonts = [300, 500, 600, 700].flatMap((w) => ['arabic', 'latin'].map((s) => font('alexandria', w, s)))
  .concat([400, 500, 600].flatMap((w) => ['arabic', 'latin'].map((s) => font('ibm-plex-sans-arabic', w, s)))).join('\n');
const css = readFileSync(join(ROOT, 'scripts/pdf/book.css'), 'utf8');
const motif = `<svg class="motif" viewBox="0 0 200 130">${cfg.motif}</svg>`;
const q = (s) => s.replace(/["\\]/g, '\\$&');

function load(kind) {
  const dir = join(ROOT, 'content', id);
  return readdirSync(dir).filter((f) => (kind === 'full' ? /^\d\d-.*\.md$/ : /^summary-\d\d.*\.md$/).test(f)).sort()
    .map((f, n) => ({ n: n + 1, ...parse(`@id: ${kind[0]}${n + 1}\n` + readFileSync(join(dir, f), 'utf8')) }));
}

function page(kind, ch, pages, lec) {
  const full = kind === 'full', title = lec ? `${unit} ${lec.n}` : full ? 'الكتاب الكامل' : 'ملخص ليلة الامتحان';
  const foot = `font:500 7.8pt 'IBM Plex Sans Arabic';color:${cfg.spine};white-space:nowrap`;
  const margins = (name, label) => `@page ${name}{@top-right{content:"${q(label)}";font:500 7.8pt Alexandria;color:${cfg.spine};padding-top:3mm}@top-left{content:"${q(cfg.title)}";font:400 7.8pt 'IBM Plex Sans Arabic';color:#6a5846;padding-top:3mm}@bottom-center{content:counter(page);font:500 8.6pt Alexandria;color:#6a5846}@bottom-right{content:"واتساب \u2066${contact.phone}\u2069";${foot}}@bottom-left{content:"إنستجرام وتيك توك \u2066${contact.user}\u2069";${foot}}}`;
  const body = ch.map((c) => `${full ? `<section class="dark open" id="c${c.n}"><div class="num">${c.n}</div><h1>${inline(c.title)}</h1><p class="src">${inline(c.source || '')}</p><p class="lead">${inline(c.lead || '')}</p><ol>${c.sections.map((s) => `<li><a href="#${s.id}">${inline(s.title)}</a></li>`).join('')}</ol></section>` : ''}
<section class="chapter" style="page:c${c.n};${full ? 'break-after:page' : c.n < ch.length ? 'break-after:page' : ''}">${full ? '' : `<h1 class="sum" id="c${c.n}"><i>${c.n}</i>${inline(c.title)}</h1>`}${c.html}</section>`).join('\n');
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${cfg.title}: ${title}</title><style>${fonts}
${css}
:root{--cloth:${cfg.cloth};--spine:${cfg.spine};--glow:${cfg.glow}}
${margins('plain', title)}
${ch.map((c) => margins(`c${c.n}`, `${c.n}. ${c.title}`)).join('\n')}
h1.sum{display:flex;gap:4mm;align-items:baseline;font-size:17pt;font-weight:700}h1.sum i{font-style:normal;font-weight:300;font-size:26pt;color:var(--cloth)}
${cfg.css ? cfg.css(full) : ''}
${full ? '' : 'h2{margin-top:3.1mm!important;font-size:12.6pt}h3{font-size:10.6pt;margin-top:2mm!important}body{font-size:9.8pt;line-height:1.7}.chapter>*+*{margin-top:2.2mm}td{padding:1.35mm 2.8mm}th{padding:1.6mm 2.8mm}'}
</style></head><body>
<section class="dark front"><p class="series">${lec ? cfg.title : cfg.series || 'شرح منهج علوم إدارية في 7 أيام'}</p><div class="vol"><h1>${lec ? title : cfg.title}</h1>${motif}<p>${lec ? inline(lec.title) : title}</p></div><p class="about">${lec ? inline(lec.lead || '') : full ? cfg.aboutFull : cfg.aboutSummary}</p><p class="contact"><a href="${contact.whatsapp}">واتساب <bdi dir="ltr">${contact.phone}</bdi></a><a href="${contact.instagram}">إنستجرام وتيك توك <bdi dir="ltr">${contact.user}</bdi></a></p></section>
${lec ? '' : `<section class="toc"><h1>الفهرس</h1>${ch.map((c) => `<a href="#c${c.n}"><i>${c.n}</i>${inline(c.title)}<s></s><u>${pages[`c${c.n}`] ?? ''}</u></a>`).join('')}<div class="how">${full ? cfg.howFull : cfg.howSummary}</div></section>`}
${body}</body></html>`;
}

/* أرقام الصفحات من وجهات الروابط جوه الـPDF نفسه */
function destinations(pdf) {
  const t = pdf.toString('latin1'), obj = {};
  for (const m of t.matchAll(/(\d+) 0 obj\s*([\s\S]*?)endobj/g)) obj[m[1]] = m[2];
  const order = [], walk = (n) => { const o = obj[n]; const k = o?.match(/\/Kids\s*\[([^\]]*)\]/); if (k) for (const x of k[1].matchAll(/(\d+) 0 R/g)) walk(x[1]); else order.push(n); };
  walk(Object.keys(obj).find((n) => /\/Type\s*\/Catalog/.test(obj[n])) && obj[Object.keys(obj).find((n) => /\/Type\s*\/Catalog/.test(obj[n]))].match(/\/Pages (\d+)/)[1]);
  const at = {}; for (const m of t.matchAll(/\/([\w-]+)\s*\[(\d+) 0 R\s*\/XYZ/g)) at[m[1]] = order.indexOf(m[2]) + 1;
  return { at, total: order.length };
}

const PORT = Number(process.env.PDF_PORT) || 9477, prof = mkdtempSync(join(tmpdir(), 'pdf-'));
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
let tab; for (let k = 0; k < 60 && !tab; k++) { try { tab = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!tab) await new Promise((r) => setTimeout(r, 200)); }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let mid = 0; const wait = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m); wait.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { wait.set(++mid, r); ws.send(JSON.stringify({ id: mid, method, params })); });
const tmp = join(prof, 'book.html');
const print = async (html) => {
  writeFileSync(tmp, html); await send('Page.enable'); await send('Page.navigate', { url: pathToFileURL(tmp).href });
  await new Promise((r) => setTimeout(r, 900));
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>1)', awaitPromise: true });
  const r = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, generateTaggedPDF: true, generateDocumentOutline: true });
  if (!r.result) throw new Error(JSON.stringify(r.error)); return Buffer.from(r.result.data, 'base64');
};
for (const kind of ['full', 'summary']) {
  if (only && only !== kind) continue;
  const ch = load(kind); if (!ch.length) continue;
  const { at } = destinations(await print(page(kind, ch, {})));
  const pdf = await print(page(kind, ch, at)), d = destinations(pdf);
  writeFileSync(target(kind), pdf);
  console.log(kind, d.total, 'pages', Math.round(pdf.length / 1024), 'KB', JSON.stringify(Object.fromEntries(ch.map((c) => [c.n, d.at[`c${c.n}`]]))));
  if (kind === 'summary' && cfg.lectures) {
    const sizes = [];
    for (const c of ch) {
      const one = await print(page(kind, [{ ...c, n: c.n }], {}, c));
      writeFileSync(target(kind, c), one); sizes.push(`${c.n}:${destinations(one).total}p`);
    }
    console.log('lectures', sizes.join(' '));
  }
}
await send('Browser.close').catch(() => {}); ws.close(); setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(0); }, 800);
