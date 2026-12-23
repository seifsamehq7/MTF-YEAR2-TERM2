import { SUBJECTS } from './index';

/* المكتبة: فرقة ← ترم ← مواد. لإضافة مواد ترم جديد: زوّد المادة في SUBJECTS بـ year وterm بتوعها، والواجهة هتتظبط لوحدها */
export const YEARS = [
  { n: 1, name: 'الأولى',  cloth: '#7d3834', spine: '#5a2623', glow: '#ecc9a4' },
  { n: 2, name: 'التانية', cloth: '#386050', spine: '#26453a', glow: '#e6d3a3' },
  { n: 3, name: 'التالتة', cloth: '#3a4f78', spine: '#283857', glow: '#dccfae' },
  { n: 4, name: 'الرابعة', cloth: '#73502d', spine: '#54391e', glow: '#f0d3a0' }
];
export const TERMS = [
  { n: 1, name: 'الأول' },
  { n: 2, name: 'التاني' }
];

export const getYear = (n) => YEARS.find((y) => y.n === n);
export const yearTitle = (n) => `الفرقة ${getYear(n).name}`;
export const termTitle = (n) => `الترم ${TERMS.find((t) => t.n === n).name}`;
export const subjectsIn = (year, term) => SUBJECTS.filter((s) => s.year === year && (!term || s.term === term));

/* عنوان كل خطوة، والعكس. المكان محفوظ في اللينك نفسه، فزرار الرجوع والمشاركة بيشتغلوا لوحدهم */
export const placeHref = ({ year, term } = {}) => (!year ? '/' : !term ? `/year/${year}/` : `/year/${year}/term/${term}/`);
export const shelfHref = (id) => placeHref(SUBJECTS.find((s) => s.id === id));
export function readPlace(path) {
  const m = /^\/year\/(\d+)(?:\/term\/(\d+))?\/?$/.exec(path || '');
  return { year: m ? Number(m[1]) : null, term: m?.[2] ? Number(m[2]) : null };
}
export const stepOf = (p) => (p.term ? 'subjects' : p.year ? 'terms' : 'years');
