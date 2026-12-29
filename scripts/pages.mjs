/* نسخة GitHub Pages: بيبني الموقع على لينك الريبو (/MTF-YEAR2-TERM2) ويحطه في .pages/، وده بيترفع على فرع gh-pages في نفس الريبو
   node scripts/pages.mjs          يجهز النسخة بس
   node scripts/pages.mjs push     يجهزها ويرفعها، واللينك: https://seifsamehq7.github.io/MTF-YEAR2-TERM2/ */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out'), PAGES = join(ROOT, '.pages');
const BASE = '/MTF-YEAR2-TERM2', REMOTE = `https://github.com/seifsamehq7${BASE}.git`, BRANCH = 'gh-pages';
const git = (...a) => execFileSync('git', a, { cwd: PAGES, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();

const build = (base) => execFileSync(process.execPath, [join(ROOT, 'node_modules/next/dist/bin/next'), 'build'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, NEXT_PUBLIC_BASE_PATH: base } });
build(BASE);
if (!existsSync(join(PAGES, '.git'))) {
  mkdirSync(PAGES, { recursive: true });
  git('init', '-q', '-b', BRANCH);
  git('remote', 'add', 'origin', REMOTE);
  // الفرع ده عام: الـ commits بتطلع بإيميل GitHub المخفي
  git('config', 'user.name', 'seifsamehq7');
  git('config', 'user.email', '266753618+seifsamehq7@users.noreply.github.com');
  git('config', 'core.autocrlf', 'false');
}
for (const f of readdirSync(PAGES)) if (f !== '.git') rmSync(join(PAGES, f), { recursive: true, force: true });
cpSync(OUT, PAGES, { recursive: true });
build(''); // out/ يرجع للنسخة العادية اللي بتشتغل على الجهاز وعلى Render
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
if (process.argv.includes('push')) { execFileSync('git', ['push', '-u', 'origin', BRANCH], { cwd: PAGES, stdio: 'inherit' }); console.log('pushed'); }
