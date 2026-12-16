import q01 from './marketing-q/01.js';
import q02 from './marketing-q/02.js';
import q03 from './marketing-q/03.js';
import q04 from './marketing-q/04.js';
import q05 from './marketing-q/05.js';
import q06 from './marketing-q/06.js';
import q07 from './marketing-q/07.js';
import q08 from './marketing-q/08.js';
import q09 from './marketing-q/09.js';
import q10 from './marketing-q/10.js';
import q11 from './marketing-q/11.js';

/* الفصول بترتيب محاضرات الدكتور. الشرح نفسه في content/marketing، والـPDF بيطلع من scripts/pdf/build.mjs */
export default {
  ready: true,
  intro: 'المنهج بترتيب محاضرات الدكتور، ومعاه المطلوب من كتاب الوزارة.',
  video: { playlist: 'PLrny1X7eB8fWrGO1tU2rLGz1_RQTO6gd2', channel: 'أيلا تيوب', length: '5 ساعات' },
  lessons: [
    { id: 'ZXNl44j7T1Q', title: 'المحاضرة الأولى', length: '56:57' },
    { id: 'b5JVsqC6CVc', title: 'المحاضرة الثانية', length: '43:09' },
    { id: '3xxa-AwQiTA', title: 'المحاضرة الثالثة', length: '36:59' },
    { id: 'FEbxN_cDZpk', title: 'المحاضرة الرابعة', length: '35:25' },
    { id: 'CfmbQIDuEOo', title: 'المحاضرة الخامسة', length: '22:29' },
    { id: 'oZvEWdBfLIY', title: 'المحاضرة السادسة', length: '29:15' },
    { id: 'gm3fzHm4lzI', title: 'المراجعة النهائية مع حل أسئلة', length: '1:19:35' }
  ],
  files: {
    full: '/pdf/marketing-full.pdf', fullNote: '153 صفحة PDF: المنهج كله بشرح مبسط',
    summary: '/pdf/marketing-summary.pdf', summaryNote: '22 صفحة PDF: لليلة الامتحان'
  },
  chapters: [
    { title: 'مفاهيم أساسية في التسويق', about: 'يعني إيه تسويق، ومراحل تطوره، والفرق بينه وبين البيع، والمنافع والوظائف والمزيج.' },
    { title: 'دراسة وتحليل البيئة التسويقية', about: 'البيئة الداخلية والخارجية، وPESTEL وSWOT، ومداخل التعامل السبعة.' },
    { title: 'تجزئة السوق وتحديد الأسواق المستهدفة', about: 'أنواع الأسواق، وأسس التجزئة، ومعايير الشريحة الخمسة، واستراتيجيات الاستهداف الأربع.' },
    { title: 'سلوك المستهلك', about: 'مراحل قرار الشراء الخمسة، وإيه اللي بيأثر على كل مرحلة.' },
    { title: 'تخطيط المنتجات', about: 'المراحل التسع، ودورة حياة المنتج، والمزيج السلعي.' },
    { title: 'التسعير', about: 'الأساليب والاستراتيجيات، ومسائل التكلفة المضافة ونقطة التعادل والهدف الربحي.' },
    { title: 'قنوات التوزيع', about: 'المستويات والوسطاء، والتوزيع المكثف والانتقائي والحصري.' },
    { title: 'الترويج', about: 'أدوات المزيج الترويجي، والدفع والجذب، والخطة والميزانية.' },
    { title: 'نظم المعلومات التسويقية', about: 'البيانات والمعلومات والمعرفة، ومكونات النظام الأربعة، وبحوث التسويق.' },
    { title: 'التسويق الإلكتروني', about: 'الخصائص السبعة، والأهداف، والتحديات، ومعدل التحويل.' },
    { title: 'التسويق الأخضر', about: 'المبادئ والاستراتيجيات، والمستهلك الأخضر، والغسل الأخضر.' }
  ],
  questions: [q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11].flatMap((list, i) => list.map((q) => ({ ch: i + 1, ...q })))
};
