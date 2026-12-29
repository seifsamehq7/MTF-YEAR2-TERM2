/* على GitHub Pages الموقع جوه فولدر باسم الريبو. Next بيظبط روابط الصفحات لوحده، والملفات (PDF وصور) بتعدي من هنا */
export const fileAt = (path) => (path ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${path}` : path);
