import { series, out, css } from '../y1-shared.mjs';
export default {
  title: 'مبادئ المحاسبة المالية', lectures: true, unit: 'الفصل', cloth: '#4f6b2f', spine: '#32461c', glow: '#cfe3a8', series,
  out: out('مبادئ المحاسبه الماليه'),
  motif: '<path d="M30 22 H170 M100 22 V112"/><path class="soft" d="M44 42 H86 M44 60 H78 M44 78 H86 M114 42 H156 M122 60 H156 M114 78 H156"/><path d="M44 98 H86 M44 104 H86 M114 98 H156 M114 104 H156"/><circle class="dot" cx="100" cy="22" r="5"/>',
  aboutFull: 'من أول قيد لحد القوائم المالية والأصول الثابتة في 17 فصل، بتعريفات وأمثلة الدكاترة محلولة بالقيود، ومع كل فكرة خطوة من محل حلويات ندى بأرقام بسيطة.',
  aboutSummary: 'القواعد والقوانين وجداول القيود من الـ17 فصل، ومع كل فصل مثال من سطر، لآخر مراجعة قبل الامتحان.',
  howFull: '<b>ازاي تذاكر من الكتاب ده</b>القيد مكتوب في سطر واحد: عمود <em>«من ح/»</em> هو المدين وعمود <em>«إلى ح/»</em> هو الدائن. غطي العمودين وحل، وبعدها قارن. مسائل السكاشن و«الأسئلة العملية» محلولة جوه الفصول. مربع «الدكتور والكتاب» فيه الأرقام اللي محتاجة تصحيح في المصادر.',
  howSummary: '<b>قبل ما تبدأ</b>كل فصل هنا موجود كمان في ملف لوحده. لو فكرة مش واضحة، ارجع لنفس رقم الفصل في الكتاب الكامل.',
  css: (full) => css(full) + '.toc a{padding:.75mm 0}.chapter>.box:has(table){display:inline-block;width:100%;box-sizing:border-box;vertical-align:top}' + (full ? '' : 'body{font-size:9.2pt;line-height:1.5}table{font-size:8.9pt;line-height:1.45}h2{margin-top:3mm!important}.chapter>*+*{margin-top:1.5mm}td{padding:.62mm 2.2mm}th{padding:.8mm 2.2mm}.box{padding:1.5mm 3.4mm 1.7mm}.box.def p{font-size:9.4pt;line-height:1.55}.box.law p{font-size:9.9pt;line-height:1.5}')
};
