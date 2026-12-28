/* فيديوهات الشرح المرفوعة على Cloudflare R2. الملف ده بيطلع من Year1 Video/src/site.mjs
   الرابط العام للـ bucket جاي من Year1 Video/src/r2.json، وNEXT_PUBLIC_VIDEO_BASE بيغيّره لو اتحط (في Render أو في .env.local) */
const BASE = (process.env.NEXT_PUBLIC_VIDEO_BASE || 'https://pub-f46877e711234fa6b04eff6627df4e87.r2.dev').trim().replace(/\/+$/, '');

const VIDEOS = {
 "analytics": {
  "key": "y2-t1/analytics",
  "clips": [
   { title: "الحاجة والقيمة قبل التكنولوجيا", sec: 184 },
   { title: "فهم المشكلة وتحليل الفجوات", sec: 182 },
   { title: "تخطيط التحليل والحوكمة", sec: 185 },
   { title: "تطبيق، معهد عايز يتحول رقميًا", sec: 186 },
   { title: "إدارة المتطلبات", sec: 161 },
   { title: "الانتقال وتقييم الحل", sec: 168 },
   { title: "الذكاء الاصطناعي في التحليلات", sec: 196 },
   { title: "أساسيات الإكسل لتحليل البيانات", sec: 207 },
   { title: "دراسة حالة متكاملة", sec: 200 }
  ]
 },
 "cost": {
  "key": "y2-t1/cost",
  "clips": [
   { title: "طبيعة محاسبة التكاليف", sec: 183 },
   { title: "نظام التكاليف والمصطلحات", sec: 173 },
   { title: "تبويب التكاليف", sec: 184 },
   { title: "سلوك التكاليف", sec: 173 },
   { title: "مداخل القياس والنظرية الكلية", sec: 176 },
   { title: "النظريات الجزئية", sec: 179 },
   { title: "المواد، الرقابة وتكلفة الشراء", sec: 187 },
   { title: "تسعير المنصرف ودفتر الأستاذ", sec: 185 },
   { title: "الأجور، مكونات الأجر وتحليله", sec: 171 },
   { title: "طرق دفع الأجور والحوافز", sec: 194 },
   { title: "غير المباشرة، التخصيص والتوزيع", sec: 193 },
   { title: "معدلات التحميل وABC", sec: 194 }
  ]
 },
 "logistics": {
  "key": "y2-t1/logistics",
  "clips": [
   { title: "المفاهيم الأساسية", sec: 146 },
   { title: "الأهمية والمنافع والقطاع الخدمي", sec: 149 },
   { title: "الركن الأول، المواصفات المناسبة", sec: 155 },
   { title: "الركن الثاني، الكمية المناسبة", sec: 154 },
   { title: "الركن الثالث، السعر المناسب", sec: 150 },
   { title: "الركن الرابع، الوقت المناسب", sec: 151 },
   { title: "الركن الخامس، مصدر الشراء المناسب", sec: 165 },
   { title: "مراحل الأداء اللوجستي وأساليب الشراء", sec: 169 },
   { title: "التفاوض، المفهوم والأطراف والصفات", sec: 144 },
   { title: "خطوات التفاوض والأخطاء الشائعة", sec: 167 },
   { title: "استراتيجيات التفاوض", sec: 173 },
   { title: "مراقبة المخزون", sec: 173 },
   { title: "تخطيط خدمات النقل", sec: 149 },
   { title: "اللوجستيات الخضراء", sec: 175 }
  ]
 }
};

const nn = (i) => String(i + 1).padStart(2, '0');
export const clipsOf = (id) => (BASE && VIDEOS[id] ? VIDEOS[id].clips : null);
export const clipSrc = (id, i) => `${BASE}/videos/${VIDEOS[id].key}/${nn(i)}.mp4`;
export const clipPoster = (id, i) => `/img/clips/${id}/${nn(i)}.webp`;
