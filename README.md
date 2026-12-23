# MTF-YEAR2-TERM2

موقع مذاكرة لطلاب علوم إدارية: تختار الفرقة، بعدها الترم، بعدها المادة. لكل مادة فيديو، وكتاب كامل PDF، وملخص مقسم بالمحاضرات، وامتحان بالشرح. الجاهز دلوقتي: الفرقة التانية، الترم التاني.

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
