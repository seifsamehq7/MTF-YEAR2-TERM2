/* عدد ومعدود: سؤال واحد، سؤالين، 3 أسئلة، 11 سؤال */
function count(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
}
export const questionsText = (n) => count(n, 'سؤال واحد', 'سؤالين', 'أسئلة', 'سؤال');
export const subjectsText = (n) => count(n, 'مادة واحدة', 'مادتين', 'مواد', 'مادة');
export const chaptersText = (n) => count(n, 'فصل واحد', 'فصلين', 'فصول', 'فصل');

/* بيقبل الأرقام العربي والإنجليزي والفواصل وعلامة % */
export function toNumber(text) {
  const t = String(text)
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/٫/g, '.')
    .replace(/[,،٬\s%]/g, '');
  return /^-?\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN;
}

export function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
