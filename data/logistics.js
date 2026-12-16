import q01 from './logistics-q/01.js';
import q02 from './logistics-q/02.js';
import q03 from './logistics-q/03.js';
import q04 from './logistics-q/04.js';
import q05 from './logistics-q/05.js';
import q06 from './logistics-q/06.js';
import q07 from './logistics-q/07.js';
import q08 from './logistics-q/08.js';
import q09 from './logistics-q/09.js';
import q10 from './logistics-q/10.js';
import q11 from './logistics-q/11.js';
import q12 from './logistics-q/12.js';
import q13 from './logistics-q/13.js';
import q14 from './logistics-q/14.js';

/* المنهج مقسم 14 محاضرة بالموضوع. الشرح في content/logistics، والـPDFs (الكامل والملخص وكل محاضرة لوحدها) من scripts/pdf/build.mjs logistics */
const lec = (n) => `/pdf/logistics-lec-${String(n).padStart(2, '0')}.pdf`;

export default {
  ready: true,
  intro: 'المنهج في 14 محاضرة مقسمة بالموضوع، من محاضرات د. حمادة سليمان وكتاب د. عمار فتحي موسى وأ.د. حسنين السيد طه، ومع كل قاعدة مثال بسيط من مصنع تيشيرتات في دمنهور.',
  video: { playlist: 'PLrny1X7eB8fU0UDCJ9Kb-LD1iAQW9Xc04', channel: 'أيلا تيوب', length: '5 ساعات وربع' },
  lessons: [
    { id: 'bQoPeP69u3w', title: 'المحاضرة الأولى', length: '45:32' },
    { id: 'oXMxV0JM5Lo', title: 'المحاضرة الثانية', length: '56:19' },
    { id: 'IK3-rxzXDYQ', title: 'المحاضرة الثالثة', length: '39:51' },
    { id: 'bqB_wA4hb40', title: 'المحاضرة الرابعة', length: '36:43' },
    { id: 'JJU_uzNL1z8', title: 'المحاضرة الخامسة', length: '52:09' },
    { id: '6pue3yhsuCo', title: 'المراجعة النهائية مع حل أسئلة', length: '1:24:51' }
  ],
  files: {
    full: '/pdf/logistics-full.pdf', fullNote: '89 صفحة PDF: المنهج كله، ومع كل قاعدة مثال بسيط',
    summary: '/pdf/logistics-summary.pdf', summaryNote: '37 صفحة PDF: التعريفات والقوايم والمقارنات. وكل محاضرة لوحدها تحت'
  },
  chapterLabel: 'المحاضرات',
  chapters: [
    { title: 'اللوجستيات وسلاسل الإمداد: المفاهيم الأساسية', about: 'التعريفين، والأنشطة التسعة، ومكونات السلسلة، وجدول الفرق بينهم.', pdf: lec(1) },
    { title: 'الظهور والأهمية والمنافع والقطاع الخدمي', about: 'الفاصل المكاني والزمني، والمنافع الأربعة، و5 أنشطة لوجستية في المستشفى.', pdf: lec(2) },
    { title: 'الركن الأول: المواصفات المناسبة', about: 'الفوائد، والملاءمة والتوافر والتكلفة، ومين المسئول عن تحديدها.', pdf: lec(3) },
    { title: 'الركن الثاني: الكمية المناسبة', about: 'مخاطر التقتير والإسراف، و11 عامل بيحددوا الكمية.', pdf: lec(4) },
    { title: 'الركن الثالث: السعر المناسب', about: 'امتى الأرخص صح وامتى الأعلى صح، و5 عوامل بتحرك السعر.', pdf: lec(5) },
    { title: 'الركن الرابع: الوقت المناسب وسياسات الشراء', about: 'الحاجة والقدرة والفرصة، و7 عوامل، و4 سياسات، والمقدم مقابل المضاربة.', pdf: lec(6) },
    { title: 'الركن الخامس: مصدر الشراء المناسب', about: 'مواصفات المورد، ومشكلات بيحلها، و6 سياسات بالمبررات والمخاطر.', pdf: lec(7) },
    { title: 'مراحل الأداء اللوجستي ونماذجه وأساليب الشراء', about: '6 مراحل، و8 نماذج FM-LOG، والمناقصات والممارسات والأمر المباشر.', pdf: lec(8) },
    { title: 'التفاوض: مفهومه وأطرافه وصفات المفاوض', about: 'القاعدة الذهبية، والجهات الداخلية والخارجية، والتفاوض مقابل المساومة.', pdf: lec(9) },
    { title: 'خطوات عملية التفاوض والأخطاء الشائعة', about: 'الخطوات الخمسة بأوصافها، و7 أخطاء ونتيجة كل واحد.', pdf: lec(10) },
    { title: 'استراتيجيات التفاوض ومعايير اختيارها', about: '10 استراتيجيات بالمفهوم والميزة والعيب، و8 معايير للاختيار.', pdf: lec(11) },
    { title: 'مراقبة المخزون', about: 'الأساليب ومعدل الدوران، والمخزون الراكد، والمؤشرات، ونقطة إعادة الطلب والكمية الاقتصادية.', pdf: lec(12) },
    { title: 'تخطيط خدمات النقل اللوجستية «من الكتاب»', about: 'الوسائل الخمسة ومقارنتها، والنقل متعدد الوسائط، ومستندات الشحن.', pdf: lec(13) },
    { title: 'اللوجستيات وسلاسل الإمداد الخضراء', about: 'التقليدية مقابل الخضراء، والضغوط والمعوقات، و5 أنشطة خضراء.', pdf: lec(14) }
  ],
  questions: [q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11, q12, q13, q14].flatMap((list, i) => list.map((q) => ({ ch: i + 1, ...q })))
};
