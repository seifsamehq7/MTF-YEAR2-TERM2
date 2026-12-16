import { shuffle } from './text';

/* الامتحان العادي 50 سؤال متوزعين على كل الفصول. ?all=1 كل الأسئلة، و?ch=3 أسئلة فصل واحد */
export const SIZE = 50;
const MAX = 24; // فصل عنده أسئلة كتير ما ياخدش نص الامتحان
export const examHref = (id, ch) => `/${id}/exam/${ch === 'all' ? '?all=1' : ch ? `?ch=${ch}` : ''}`;

export function readMode(s) {
  const p = new URLSearchParams(location.search), ch = Number(p.get('ch'));
  return p.get('all') ? 'all' : s.chapters[ch - 1] ? ch : '';
}

export function draw(s, mode) {
  if (mode === 'all') return s.questions;
  if (mode) return s.questions.filter((q) => q.ch === mode);
  // كل فصل بياخد نصيبه: مكان السؤال جوه فصله بيتحول لرقم من 0 لـ1 وبناخد الأقل
  return s.chapters.flatMap((_, i) => { const l = shuffle(s.questions.filter((q) => q.ch === i + 1)); const n = Math.min(l.length, MAX); return l.map((q, k) => [(k + Math.random()) / n, q]); })
    .sort((a, b) => a[0] - b[0]).slice(0, SIZE).map((x) => x[1]);
}

/* لو الصفحة اتقفلت في النص، الامتحان يكمل من نفس السؤال */
const key = (id, mode) => `seven-days-exam-${id}-${mode || 'mix'}`;
export function loadRun(s, id, mode) {
  try {
    const r = JSON.parse(localStorage.getItem(key(id, mode)));
    const known = new Set(s.questions.map((q) => q.q));
    return r?.log.length && r.list.every((q) => known.has(q.q)) ? r : null;
  } catch { return null; }
}
export function saveRun(id, mode, run) {
  try { if (run) localStorage.setItem(key(id, mode), JSON.stringify(run)); else localStorage.removeItem(key(id, mode)); } catch { /* التخزين مقفول: الامتحان يفضل شغال */ }
}
