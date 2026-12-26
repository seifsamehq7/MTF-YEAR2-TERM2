/* الشرح في content/y1-english، والـPDF بيطلع من scripts/pdf/build.mjs y1-english */
const lec = (n) => `/pdf/y1-english-lec-${String(n).padStart(2, '0')}.pdf`;

export default {
  ready: true,
  intro: 'المحاضرات العشرة وبنك الأسئلة وملف الـ49 صفحة في 14 فصل: كلمات بنطقها ومعناها، وقواعد بجمل حقيقية، وإيميلات وتقارير جاهزة، مع يوسف في سنة أولى.',
  files: {
    full: '/pdf/y1-english-full.pdf', fullNote: '78 صفحة PDF: المنهج كله، ومع كل فكرة مثال بسيط',
    summary: '/pdf/y1-english-summary.pdf', summaryNote: '18 صفحة PDF: لآخر مراجعة قبل الامتحان. وكل فصل لوحده تحت'
  },
  chapterLabel: 'الفصول',
  chapterFile: 'ملف الفصل',
  chapters: [
    { title: 'الكتابة الأكاديمية', about: '4 خطوات من الفكرة للمقال.', pdf: lec(1) },
    { title: 'كلمات الحياة الجامعية', about: 'الناس، والدراسة، والتقييم.', pdf: lec(2) },
    { title: 'الحروف والمقاطع والأرقام', about: 'عد المقاطع، واقرا الرقم صح.', pdf: lec(3) },
    { title: 'الجملة البسيطة وقطعة المحاسبة', about: 'فاعل + فعل، والمفعول اختياري.', pdf: lec(4) },
    { title: 'المضارع البسيط', about: 'كله على حرف الـ s.', pdf: lec(5) },
    { title: 'مصطلحات إدارة الأعمال', about: '25 مصطلح في 4 مجموعات.', pdf: lec(6) },
    { title: 'مصطلحات الاقتصاد', about: '13 مصطلح بتعريفاتهم.', pdf: lec(7) },
    { title: 'مصطلحات المحاسبة', about: 'المحاسبة بالإنجليزي.', pdf: lec(8) },
    { title: 'القواعد الأساسية: الفعل والزمن', about: 'الفعل مع الفاعل، والزمن مع الوقت.', pdf: lec(9) },
    { title: 'تركيب الجمل وعلامات الترقيم', about: '4 أنواع جمل و8 علامات.', pdf: lec(10) },
    { title: 'الأخطاء الشائعة', about: 'Run-on، وModifiers، وHomophones.', pdf: lec(11) },
    { title: 'كتابة الإيميل الرسمي', about: '5 أجزاء، و5 قواعد، و3 أنواع.', pdf: lec(12) },
    { title: 'كتابة التقارير', about: '9 أجزاء بالترتيب.', pdf: lec(13) },
    { title: 'مفردات مهنية: قانون واقتصاد وسياسة وبيزنس', about: '23 كلمة في 4 مجالات.', pdf: lec(14) }
  ]
};
