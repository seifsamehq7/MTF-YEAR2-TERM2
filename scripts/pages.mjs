/* نسخة GitHub Pages: بياخد الموقع الجاهز (out/) ويحطه في .pages/، وده ريبو لوحده فيه الموقع المبني بس.
   node scripts/pages.mjs          يجهز النسخة ويعمل commit
   node scripts/pages.mjs push     يجهزها ويرفعها على https://seifsamehq7.github.io */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out'), PAGES = join(ROOT, '.pages');
const REMOTE = 'https://github.com/seifsamehq7/seifsamehq7.github.io.git';
const git = (...a) => execFileSync('git', a, { cwd: PAGES, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();

if (!existsSync(join(OUT, 'index.html'))) { console.error('out/ is missing: run next build first'); process.exit(1); }
if (!existsSync(join(PAGES, '.git'))) {
  mkdirSync(PAGES, { recursive: true });
  git('init', '-q', '-b', 'main');
  git('remote', 'add', 'origin', REMOTE);
  // الريبو ده عام: الـ commits بتطلع بإيميل GitHub المخفي، مش إيميلك
  git('config', 'user.name', 'seifsamehq7');
  git('config', 'user.email', '266753618+seifsamehq7@users.noreply.github.com');
  git('config', 'core.autocrlf', 'false');
}
for (const f of readdirSync(PAGES)) if (f !== '.git') rmSync(join(PAGES, f), { recursive: true, force: true });
cpSync(OUT, PAGES, { recursive: true });
writeFileSync(join(PAGES, '.nojekyll'), ''); // من غيره GitHub بيتجاهل فولدر _next

/* Next على Windows بيحط ملفات التحميل المسبق في فولدرات (__next.a/b.txt)، والمتصفح بيطلبها باسم واحد (__next.a.b.txt) */
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
let flat = 0;
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === '.git') continue;
    const d = join(dir, e.name);
    if (!e.name.startsWith('__next.')) { walk(d); continue; }
    for (const f of files(d)) { renameSync(f, join(dir, relative(dir, f).split(sep).join('.'))); flat++; }
    rmSync(d, { recursive: true });
  }
})(PAGES);

git('add', '-A');
const changed = git('status', '--porcelain');
if (changed) git('commit', '-q', '-m', 'Update the site');
console.log(`ready: ${readdirSync(PAGES).length - 1} items, ${flat} prefetch files renamed, ${changed ? 'new commit' : 'no change'}`);
if (process.argv.includes('push')) { execFileSync('git', ['push', '-u', 'origin', 'main'], { cwd: PAGES, stdio: 'inherit' }); console.log('pushed'); }
