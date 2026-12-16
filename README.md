# MTF-YEAR2-TERM2

موقع مذاكرة لمواد الفرقة التانية، الترم التاني (علوم إدارية): لكل مادة فيديو، وكتاب كامل PDF، وملخص مقسم بالمحاضرات، وامتحان بالشرح.

## التشغيل

```
npm install
npx next build
node scripts/serve.mjs --open
```

أو دبل كليك على «شغل الموقع.bat» بعد أول build.

ملفات الـPDF بتتبني من `content/<id>` بالأمر `node scripts/pdf/build.mjs <id>`.
