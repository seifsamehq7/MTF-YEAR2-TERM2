/* صيغة كتابة بسيطة للفصول، بتتحول HTML للـPDF */
import { graph } from './graph.mjs';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const inline = (s) => esc(s)
  .replace(/\[\[(.+?)\]\]/g, '<bdi class="en" dir="ltr">$1</bdi>')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/==(.+?)==/g, '<mark>$1</mark>');
const split = (s, by) => s.split(by).map((x) => x.trim()).filter(Boolean);
const cell = (s) => { const p = split(s, ' ; ').map(inline); return p.length > 1 ? `<ul>${p.map((x) => `<li>${x}</li>`).join('')}</ul>` : p.join(''); };

const BOX = {
  def: 'تعريف', ex: 'مثال', easy: 'ببساطة', note: 'الدكتور والكتاب', trap: 'خد بالك', law: 'القانون', solve: 'مسألة محلولة', mine: 'مثال من عندي', mail: 'نموذج'
};

const PLC = () => `<figure class="fig"><svg viewBox="0 0 420 190" class="plc" role="img" aria-label="منحنى دورة حياة المنتج">
<path class="axis" d="M400 12V160H14"/><path class="sep" d="M306 24V160M212 24V160M110 24V160"/>
<path class="curve" d="M400 158C360 154 336 146 306 124 270 96 250 50 212 40 176 31 140 34 110 50 70 72 46 104 24 122"/>
<g class="lbl"><text x="353" y="180">التقديم</text><text x="259" y="180">النمو</text><text x="161" y="180">النضج</text><text x="62" y="180">التدهور</text></g>
<text class="ax" x="392" y="22" direction="rtl">المبيعات</text></svg></figure>`;

const FIG = {
  flow: (a) => { const t = split(a, '>'), n = t.length < 7 ? 3 : t.length < 9 ? 4 : 5, s = t.map((x, i) => `<span${(i + 1) % n ? '' : ' class="end"'}>${cell(x)}</span>`); return s.length > 5 ? `<div class="flow long" style="--n:${n}">${s.join('')}</div>` : `<div class="flow">${s.join('<i></i>')}</div>`; },
  pyramid: (a) => { const p = split(a, '|'); return `<div class="pyramid">${p.map((x, i) => `<div style="width:${38 + (62 / Math.max(1, p.length - 1)) * i}%">${inline(x)}</div>`).join('')}</div>`; },
  tree: (a) => { const [root, ...k] = split(a, '|'); return `<div class="tree"><div class="root">${inline(root)}</div><div class="kids">${k.map((x) => { const [t, ...r] = x.split(':'); return `<div><b>${inline(t.trim())}</b>${split(r.join(':'), '،').map((y) => `<span>${inline(y)}</span>`).join('')}</div>`; }).join('')}</div></div>`; },
  quad: (a) => `<div class="quad">${split(a, '|').map((x) => { const [t, ...r] = x.split(':'); return `<div><b>${inline(t.trim())}</b><p>${inline(r.join(':').trim())}</p></div>`; }).join('')}</div>`,
  plc: PLC,
  graph,
  graphs: (a) => { const g = a.split(' || '); return `<div class="pair n${g.length}" style="--n:${g.length}">${g.map((x) => graph(`${x} | w=${g.length > 2 ? 230 : 300} | h=${g.length > 2 ? 210 : 200}`)).join('')}</div>`; }
};

export function parse(src) {
  const meta = { sections: [], goals: [] }, out = [], L = src.replace(/\r/g, '').split('\n');
  let i = 0;
  const isBlock = (l) => /^(#|- |\+ |\d+\. |\||:::|!!|@|---)/.test(l);
  const block = (end) => {
    const o = [];
    while (i < L.length) {
      const l = L[i].trim();
      if (end && l === ':::') { i++; break; }
      if (!l) { i++; continue; }
      let m;
      if ((m = l.match(/^@(\w+):\s*(.*)$/))) { meta[m[1]] = m[1] === 'goals' ? split(m[2], '|') : m[2]; i++; }
      else if ((m = l.match(/^# (.+)$/))) { meta.title = m[1]; i++; }
      else if ((m = l.match(/^## (.+?)(\s*\{book\})?$/))) {
        const id = `${meta.id || 's'}-${meta.sections.length + 1}`;
        meta.sections.push({ id, title: m[1], book: !!m[2] }); i++;
        o.push(`<h2 id="${id}"><span>${inline(m[1])}</span>${m[2] ? '<em>من الكتاب</em>' : ''}</h2>`);
      }
      else if ((m = l.match(/^### (.+?)(\s*\{book\})?$/))) { i++; o.push(`<h3>${inline(m[1])}${m[2] ? ' <em>من الكتاب</em>' : ''}</h3>`); }
      else if ((m = l.match(/^:::(\w+)\s*(.*)$/))) {
        i++; const inner = block(true);
        o.push(`<aside class="box ${m[1]}"><strong>${BOX[m[1]]}${m[2] ? `<span>${inline(m[2])}</span>` : ''}</strong>${inner}</aside>`);
      }
      else if ((m = l.match(/^!!(\w+)\s*(.*)$/))) { i++; o.push(FIG[m[1]](m[2])); }
      else if (l.startsWith('|')) {
        const rows = []; while (i < L.length && L[i].trim().startsWith('|')) { rows.push(L[i].trim().replace(/^\||\|$/g, '').split('|').map((x) => cell(x.trim()))); i++; }
        const [h, ...b] = rows;
        o.push(`<table class="c${h.length}${b.length <= 7 && rows.flat().join('').replace(/<[^>]+>/g, '').length < 620 ? ' keep' : ''}"><thead><tr>${h.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${b.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      }
      else if (/^- /.test(l)) { const it = []; while (i < L.length && /^- /.test(L[i].trim())) it.push(L[i++].trim().slice(2)); o.push(`<ul>${it.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); }
      else if (/^\d+\. /.test(l)) {
        const start = parseInt(l, 10), it = []; while (i < L.length && /^\d+\. /.test(L[i].trim())) it.push(L[i++].trim().replace(/^\d+\. /, ''));
        o.push(`<ol style="counter-reset:n ${start - 1}">${it.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`);
      }
      else if (/^\+ /.test(l)) {
        const it = []; while (i < L.length && /^\+ /.test(L[i].trim())) it.push(L[i++].trim().slice(2).split('::').map((x) => x.trim()));
        o.push(`<dl>${it.map(([t, d]) => `<div><dt>${inline(t)}</dt><dd>${cell(d || '')}</dd></div>`).join('')}</dl>`);
      }
      else if (l === '---') { i++; o.push('<div class="brk"></div>'); }
      else { const p = []; while (i < L.length && L[i].trim() && !isBlock(L[i].trim())) p.push(L[i++].trim()); o.push(`<p>${inline(p.join(' '))}</p>`); }
    }
    return o.join('\n');
  };
  while (i < L.length) out.push(block(false));
  return { ...meta, html: out.join('\n') };
}
