import { series, out, css } from '../y1-shared.mjs';
export default {
  title: 'اللغة الإنجليزية (1)', lectures: true, unit: 'الفصل', cloth: '#9a4a62', spine: '#6c2f42', glow: '#f3bccb', series,
  out: out('لغة انجليزيه 1'),
  motif: '<path d="M24 104 L52 28 L80 104 M35 76 H69"/><path class="soft" d="M96 44 H176 M96 64 H160 M96 84 H172 M96 104 H140"/><circle class="dot" cx="52" cy="28" r="5"/>',
  aboutFull: 'المحاضرات العشرة وبنك الأسئلة وملف الـ49 صفحة في 14 فصل: كلمات بنطقها ومعناها، وقواعد بجمل حقيقية، وإيميلات وتقارير جاهزة، مع يوسف في سنة أولى.',
  aboutSummary: 'الكلمات والتعريفات والقواعد من الـ14 فصل في جداول، ومع كل فصل مثال وغلطة مشهورة، لآخر مراجعة قبل الامتحان.',
  howFull: '<b>ازاي تذاكر من الكتاب ده</b>ابدأ بالفصول من 1 لـ8، دي المحاضرات، و<em>بنك الأسئلة كله عليها</em> من فصل 2 لـ8. الفصول من 9 لـ14 من ملف «Professional English Skills». في جداول الكلمات غطي العمود العربي وقول المعنى. النطق مكتوب بالعربي للتقريب.',
  howSummary: '<b>قبل ما تبدأ</b>كل فصل هنا موجود كمان في ملف لوحده. لو وقتك قليل ابدأ بالفصول من 2 لـ8، بنك الأسئلة عليها.',
  css: (full) => css(full) + '.toc a{padding:.95mm 0}.en{color:inherit;font-size:1em;white-space:normal;font-weight:600}th .en{color:inherit}td,th,td li,.box.def p,.box.mail p{unicode-bidi:plaintext;text-align:start}th{text-align:center!important}.box.mail{direction:ltr;background:#fffaf1;border:.3mm solid #d9c7ab}.box.mail>strong{color:var(--cloth)}.box.mail>strong span{color:#2c221a}.box.mail p{line-height:1.6}.flow span{unicode-bidi:plaintext}.chapter>.box:has(table){display:inline-block;width:100%;box-sizing:border-box;vertical-align:top}' + (full ? '' : 'body{font-size:9.3pt;line-height:1.5}table{font-size:8.9pt;line-height:1.45}.chapter>*+*{margin-top:1.6mm}td{padding:.44mm 2.2mm}th{padding:.7mm 2.2mm}.box{padding:1.6mm 3.4mm 1.8mm}')
};
