import marketing from './marketing';
import cost from './cost';
import logistics from './logistics';
import micro from './micro';
import analytics from './analytics';

/* كل مادة: شكلها هنا، ومحتواها (فيديو، ملفات، فصول، أسئلة) في ملفها الخاص */
export const SUBJECTS = [
  { id: 'marketing', title: 'مبادئ التسويق',                  cloth: '#b94f39', spine: '#8c3827', glow: '#f0a58f', motif: 'reach',   year: 2, term: 2, ...marketing },
  { id: 'cost',      title: 'مبادئ محاسبة التكاليف',          cloth: '#3f6f5f', spine: '#2b5044', glow: '#9fd0bd', motif: 'layers',  year: 2, term: 2, ...cost },
  { id: 'logistics', title: 'إدارة اللوجستيات وسلاسل الإمداد', cloth: '#43608c', spine: '#2f4669', glow: '#a9c3ea', motif: 'route',   year: 2, term: 2, ...logistics },
  { id: 'micro',     title: 'مبادئ الاقتصاد الجزئي',          cloth: '#a06d20', spine: '#785013', glow: '#f2cd8a', motif: 'balance', year: 2, term: 2, ...micro },
  { id: 'analytics', title: 'تحليلات الأعمال',                cloth: '#774a6e', spine: '#573350', glow: '#dcb0d2', motif: 'trend',   year: 2, term: 2, ...analytics }
];

export const getSubject = (id) => SUBJECTS.find((s) => s.id === id);
export const clothVars = (s) => ({ '--cloth': s.cloth, '--spine': s.spine, '--glow': s.glow });
export const hasExam = (s) => Boolean(s.questions?.length);
