import q01 from './cost-q/01.js';
import q02 from './cost-q/02.js';
import q03 from './cost-q/03.js';
import q04 from './cost-q/04.js';
import q05 from './cost-q/05.js';
import q06 from './cost-q/06.js';
import q07 from './cost-q/07.js';
import q08 from './cost-q/08.js';
import q09 from './cost-q/09.js';
import q10 from './cost-q/10.js';
import q11 from './cost-q/11.js';
import q12 from './cost-q/12.js';

/* المنهج مقسم 12 محاضرة بالموضوع. الشرح في content/cost، والـPDFs (الكامل والملخص وكل محاضرة لوحدها) من scripts/pdf/build.mjs cost */
const lec = (n) => `/pdf/cost-lec-${String(n).padStart(2, '0')}.pdf`;

export default {
  ready: true,
  intro: 'المنهج في 12 محاضرة مقسمة بالموضوع، من محاضرات د. محمود شاهين ود. صفيناز صالح وكتبهم والسكاشن، ومع كل قاعدة مثال بسيط من مصنع كراسي.',
  video: { playlist: 'PLrny1X7eB8fXxlpy4Y5T4lvSx7uiFkOun', channel: 'أيلا تيوب', length: '7 ساعات ونص' },
  lessons: [
    { id: 'MUpD9Ty2Dzs', title: 'المحاضرة الأولى', length: '43:23' },
    { id: 'wxi18tyVf4g', title: 'المحاضرة الثانية', length: '1:13:04' },
    { id: 'IaXDGfnDAEM', title: 'المحاضرة الثالثة', length: '40:41' },
    { id: 'q-kByUh7wKw', title: 'المحاضرة الرابعة', length: '29:28' },
    { id: 'Lc6RcgyzB9Y', title: 'المحاضرة الخامسة', length: '47:30' },
    { id: 'teewVggOgoY', title: 'المحاضرة السادسة', length: '45:50' },
    { id: 'OutbVPcMYHs', title: 'المحاضرة السابعة', length: '21:36' },
    { id: 'UCgjC_jJoA8', title: 'المحاضرة الثامنة', length: '23:03' },
    { id: 'XVjcJ0D9lSo', title: 'المراجعة النهائية مع حل أسئلة', length: '2:03:01' }
  ],
  files: {
    full: '/pdf/cost-full.pdf', fullNote: '120 صفحة PDF: المنهج كله، ومع كل قاعدة مثال بسيط',
    summary: '/pdf/cost-summary.pdf', summaryNote: '43 صفحة PDF: القوانين والمسائل. وكل محاضرة لوحدها تحت'
  },
  chapterLabel: 'المحاضرات',
  chapters: [
    { title: 'طبيعة محاسبة التكاليف', about: 'تعريفها وليه ظهرت، والفرق بينها وبين المالية، وأهدافها الخمسة ووظايفها.', pdf: lec(1) },
    { title: 'نظام التكاليف والمصطلحات الأساسية', about: 'مقومات النظام، والنفقة والتكلفة والمصروف والخسارة والأصل، وشروط التكلفة.', pdf: lec(2) },
    { title: 'تبويب التكاليف', about: 'حسب الطبيعة والوظيفة والعملية الإنتاجية ووحدة التكلفة والبعد الزمني.', pdf: lec(3) },
    { title: 'سلوك التكاليف وباقي التبويبات', about: 'المتغيرة والثابتة والمختلطة، والحد الأعلى والأدنى، والقرار والرقابة.', pdf: lec(4) },
    { title: 'مداخل القياس ونظرية التكاليف الكلية', about: 'التحميل الشامل والجزئي، وقائمة التكاليف وقائمة الدخل بالمسائل.', pdf: lec(5) },
    { title: 'النظريات الجزئية', about: 'المباشرة والمتغيرة والمستغلة، وجدول المقارنة بنفس الأرقام.', pdf: lec(6) },
    { title: 'المواد: الرقابة وتكلفة الشراء', about: 'الدورة المستندية، والخصومات ومصاريف الشراء، والتلف وسعر دخول المخزن.', pdf: lec(7) },
    { title: 'تسعير المنصرف ودفتر أستاذ المخازن', about: 'FIFO وLIFO والمتوسط المرجح، والمرتجعات والتلف والزيادة.', pdf: lec(8) },
    { title: 'الأجور (1): مكونات الأجر وتحليله', about: 'كشف الأجور، والمباشر وغير المباشر، ومعدل الأجر الشامل.', pdf: lec(9) },
    { title: 'الأجور (2): طرق الدفع والحوافز', about: 'الوقت والقطعة وإمرسون، وهالسي وروان، والوقت الضائع والمعدل المضخم.', pdf: lec(10) },
    { title: 'ت ص غ م (1): التخصيص والتوزيع', about: 'أسس التوزيع، والطرق الأربعة: الإجمالي والانفرادي والتنازلي والتبادلي.', pdf: lec(11) },
    { title: 'ت ص غ م (2): معدلات التحميل وABC', about: 'معدل التحميل بكل الأسس، والتكلفة على أساس النشاط.', pdf: lec(12) }
  ],
  questions: [q01, q02, q03, q04, q05, q06, q07, q08, q09, q10, q11, q12].flatMap((list, i) => list.map((q) => ({ ch: i + 1, ...q })))
};
