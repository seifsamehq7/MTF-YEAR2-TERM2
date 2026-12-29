# شرح منهج علوم إدارية في 7 أيام

موقع مذاكرة لطلاب علوم إدارية: تختار الفرقة، بعدها الترم، بعدها المادة. لكل مادة فيديو، وكتاب كامل PDF، وملخص مقسم بالمحاضرات، وامتحان بالشرح. الجاهز دلوقتي: الفرقة الأولى والفرقة التانية، الترم الأول.

## التشغيل

```
npm install
npx next build
node scripts/serve.mjs --open
```

أو دبل كليك على «شغل الموقع.bat» بعد أول build.

ملفات الـPDF بتتبني من `content/<id>` بالأمر `node scripts/pdf/build.mjs <id>`.

## إضافة مواد ترم جديد

زوّد المادة في `SUBJECTS` جوه `data/index.js` بـ`year` و`term` بتوعها، والواجهة هتظبط نفسها. الفرق والترمات في `data/library.js`، والحركة في `lib/stage.js` و`lib/papers.js` و`lib/tome.js`.

## النشر على GitHub Pages

```
node node_modules/next/dist/bin/next build
node scripts/pages.mjs push
```

بيرفع الموقع المبني بس على ريبو عام لوحده: https://seifsamehq7.github.io
