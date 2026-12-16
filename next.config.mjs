import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/* تصدير ثابت: الموقع بيطلع ملفات جاهزة في out/ وبيشتغل من غير نت */
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: dirname(fileURLToPath(import.meta.url)) }
};
