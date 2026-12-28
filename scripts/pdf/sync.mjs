/* node scripts/pdf/sync.mjs : بعد أي بناء للـPDF، يوحّد نسخة الموقع (public/pdf) ونسخة فولدر «تجاره» على سطح المكتب.
   سنة أولى بتطلع في «تجاره» وتتنسخ للموقع، وسنة تانية بتطلع في الموقع وتتنسخ لـ«تجاره» */
import { copyFileSync, existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url)), PUB = join(ROOT, 'public/pdf'), HOME = join(homedir(), 'Desktop', 'تجاره'), LEC = 'ملخص كل فصل لوحده';
const Y1 = { law: 'مبادئ قانون', economics: 'مبادئ اقتصاد', psychology: 'مبادئ علم النفس', management: 'مبادئ ادارة اعمال', accounting: 'مبادئ المحاسبه الماليه', english: 'لغة انجليزيه 1' };
const Y2 = { micro: 'مبادئ الاقتصاد الجزئي', analytics: 'تحليلات الأعمال', cost: 'مبادئ محاسبة التكاليف', marketing: 'مبادئ التسويق', logistics: 'إدارة اللوجستيات وسلاسل الإمداد' };
let n = 0; const missing = [];
const pair = (id, dir, toSite) => {
  const top = readdirSync(dir), lec = existsSync(join(dir, LEC)) ? readdirSync(join(dir, LEC)) : [];
  for (const f of readdirSync(PUB).filter((x) => x.startsWith(`${id}-`))) {
    const part = f.slice(id.length + 1, -4), nn = part.match(/^lec-(\d\d)$/)?.[1];
    const mate = nn ? lec.find((x) => x.startsWith(`${nn} - `)) : top.find((x) => x.endsWith(part === 'full' ? ' - الكتاب الكامل.pdf' : ' - الملخص.pdf'));
    if (!mate) { missing.push(f); continue; }
    const desk = nn ? join(dir, LEC, mate) : join(dir, mate), site = join(PUB, f);
    copyFileSync(...(toSite ? [desk, site] : [site, desk])); n++;
  }
};
for (const [id, d] of Object.entries(Y1)) pair(`y1-${id}`, join(HOME, 'فرقة اولي', 'ترم اول', d, "pdf's"), true);
for (const [id, d] of Object.entries(Y2)) pair(id, join(HOME, 'فرقة ثانيه', 'ترم اول', d, "pdf's"), false);
console.log('synced', n, 'missing', missing.length, missing.join(' '));
