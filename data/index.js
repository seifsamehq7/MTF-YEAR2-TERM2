import marketing from './marketing';
import cost from './cost';
import logistics from './logistics';
import micro from './micro';
import analytics from './analytics';
import y1Economics from './y1-economics';
import y1Law from './y1-law';
import y1Psychology from './y1-psychology';
import y1Management from './y1-management';
import y1Accounting from './y1-accounting';
import y1English from './y1-english';

/* كل مادة: شكلها هنا، ومحتواها (فيديو، ملفات، فصول، أسئلة) في ملفها الخاص */
export const SUBJECTS = [
  { id: 'marketing', title: 'مبادئ التسويق',                  cloth: '#b94f39', spine: '#8c3827', glow: '#f0a58f', motif: 'reach',   year: 2, term: 1, ...marketing },
  { id: 'cost',      title: 'مبادئ محاسبة التكاليف',          cloth: '#3f6f5f', spine: '#2b5044', glow: '#9fd0bd', motif: 'layers',  year: 2, term: 1, ...cost },
  { id: 'logistics', title: 'إدارة اللوجستيات وسلاسل الإمداد', cloth: '#43608c', spine: '#2f4669', glow: '#a9c3ea', motif: 'route',   year: 2, term: 1, ...logistics },
  { id: 'micro',     title: 'مبادئ الاقتصاد الجزئي',          cloth: '#a06d20', spine: '#785013', glow: '#f2cd8a', motif: 'balance', year: 2, term: 1, ...micro },
  { id: 'analytics', title: 'تحليلات الأعمال',                cloth: '#774a6e', spine: '#573350', glow: '#dcb0d2', motif: 'trend',   year: 2, term: 1, ...analytics },
  { id: 'y1-economics', title: 'مبادئ الاقتصاد', cloth: '#9a5b2c', spine: '#74421c', glow: '#f3c79a', motif: 'y1-economics', year: 1, term: 1, ...y1Economics },
  { id: 'y1-law', title: 'مبادئ القانون', cloth: '#6b3140', spine: '#4d202d', glow: '#eab9c0', motif: 'y1-law', year: 1, term: 1, ...y1Law },
  { id: 'y1-psychology', title: 'مبادئ علم النفس', cloth: '#5b5590', spine: '#403b6b', glow: '#cfc9f5', motif: 'y1-psychology', year: 1, term: 1, ...y1Psychology },
  { id: 'y1-management', title: 'مبادئ إدارة الأعمال', cloth: '#2f6669', spine: '#1d484b', glow: '#a9e0dc', motif: 'y1-management', year: 1, term: 1, ...y1Management },
  { id: 'y1-accounting', title: 'مبادئ المحاسبة المالية', cloth: '#4f6b2f', spine: '#32461c', glow: '#cfe3a8', motif: 'y1-accounting', year: 1, term: 1, ...y1Accounting },
  { id: 'y1-english', title: 'اللغة الإنجليزية (1)', cloth: '#9a4a62', spine: '#6c2f42', glow: '#f3bccb', motif: 'y1-english', year: 1, term: 1, ...y1English }
];

export const getSubject = (id) => SUBJECTS.find((s) => s.id === id);
export const clothVars = (s) => ({ '--cloth': s.cloth, '--spine': s.spine, '--glow': s.glow });
export const hasExam = (s) => Boolean(s.questions?.length);
