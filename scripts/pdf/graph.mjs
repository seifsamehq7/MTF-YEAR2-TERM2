/* رسم بياني اقتصادي من سطر واحد:
   !!graph X=0..6/1 الإنتاج الزراعي | Y=0..32 الإنتاج الصناعي | ~ المنحنى: 0,30 1,28 2,25 | . أ: 0,30 | .+ ن: 3,21 | - خط: 0,10 10,0 | > : 1,2 3,4 | " نص: 2,5
   ~ منحنى ناعم، - خط مستقيم (الرقم بعدهم 2 أو 3 = لون تاني أو متقطع)، . نقطة، .+ نقطة بخطوط للمحورين، > سهم، " كلام حر.
   الكلام يتحط عند آخر نقطة، أو عند label@x,y لو اتكتب كده. h=230 يغير الطول، وt=عنوان فوق الرسم. */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (s) => s.trim().split(/\s+/).filter(Boolean).map((p) => p.split(',').map(Number));

export function graph(src) {
  const parts = src.split(' | ').map((s) => s.trim()).filter(Boolean);
  const ax = { X: { a: 0, b: 10, step: 0, label: '' }, Y: { a: 0, b: 10, step: 0, label: '' } };
  let H = 190, W = 400, cap = ''; const items = [];
  for (const p of parts) {
    let m;
    if ((m = p.match(/^([XY])=(-?[\d.]+)\.\.(-?[\d.]+)(?:\/([\d.]+))?\s*(.*)$/))) ax[m[1]] = { a: +m[2], b: +m[3], step: +(m[4] || 0), label: m[5] };
    else if ((m = p.match(/^h=(\d+)$/))) H = +m[1];
    else if ((m = p.match(/^w=(\d+)$/))) W = +m[1];
    else if ((m = p.match(/^t=(.+)$/))) cap = m[1];
    else if ((m = p.match(/^(~|-|\.\+|\.|>|")(\d?)\s*([^:]*):\s*(.*)$/))) {
      let [, kind, style, label, rest] = m, at = null;
      const lm = label.match(/^(.*?)@(-?[\d.]+),(-?[\d.]+)$/); if (lm) { label = lm[1]; at = [+lm[2], +lm[3]]; }
      items.push({ kind, style: style || '1', label: label.trim(), pts: num(rest), at });
    }
  }
  const L = 30, R = W < 320 ? 30 : 74, T = cap ? 34 : 16, B = 28;
  const sx = (x) => L + ((x - ax.X.a) / (ax.X.b - ax.X.a)) * (W - L - R);
  const sy = (y) => T + (1 - (y - ax.Y.a) / (ax.Y.b - ax.Y.a)) * (H - T - B);
  const P = (q) => [sx(q[0]), sy(q[1])];
  const f = (n) => Math.round(n * 10) / 10;
  const smooth = (pts) => {
    const q = pts.map(P); if (q.length < 3) return `M${q.map((v) => v.map(f).join(' ')).join('L')}`;
    let d = `M${f(q[0][0])} ${f(q[0][1])}`;
    const inc = q.every((v, i) => !i || v[0] > q[i - 1][0]);
    if (inc) { /* منحنى ناعم من غير ما يطلع أو ينزل عن النقط (Fritsch–Carlson) */
      const n = q.length, dx = [], m = [], t = [];
      for (let i = 0; i < n - 1; i++) { dx[i] = q[i + 1][0] - q[i][0]; m[i] = (q[i + 1][1] - q[i][1]) / dx[i]; }
      t[0] = m[0]; t[n - 1] = m[n - 2];
      for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
      for (let i = 0; i < n - 1; i++) {
        const h = dx[i] / 3;
        d += `C${f(q[i][0] + h)} ${f(q[i][1] + t[i] * h)} ${f(q[i + 1][0] - h)} ${f(q[i + 1][1] - t[i + 1] * h)} ${f(q[i + 1][0])} ${f(q[i + 1][1])}`;
      }
      return d;
    }
    for (let i = 0; i < q.length - 1; i++) {
      const p0 = q[i - 1] || q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d;
  };
  const out = [];
  const x0 = sx(ax.X.a), y0 = sy(ax.Y.a);
  if (cap) out.push(`<text class="lb s1 at" x="${f((L + W - R) / 2)}" y="11">${esc(cap)}</text>`);
  out.push(`<path class="axis" d="M${f(x0)} ${T - 6}V${f(y0)}H${W - R + Math.min(R - 6, 34)}"/>`);
  out.push(`<text class="ax" x="${f(x0) + 6}" y="${T - 2}">${esc(ax.Y.label)}</text>`);
  out.push(`<text class="ax xl" x="${W - R + Math.min(R - 6, 34)}" y="${f(y0) + 22}">${esc(ax.X.label)}</text>`);
  out.push(`<text class="o" x="${f(x0) - 4}" y="${f(y0) + 12}">و</text>`);
  for (const k of ['X', 'Y']) {
    const { a, b, step } = ax[k]; if (!step) continue;
    for (let v = a + step; v <= b + 1e-9; v += step) {
      const t = Math.round(v * 100) / 100;
      out.push(k === 'X' ? `<text class="tk" x="${f(sx(v))}" y="${f(y0) + 11}">${t}</text><path class="tick" d="M${f(sx(v))} ${f(y0)}v3"/>`
        : `<text class="tk y" x="${f(x0) - 4}" y="${f(sy(v)) + 3}">${t}</text><path class="tick" d="M${f(x0)} ${f(sy(v))}h-3"/>`);
    }
  }
  for (const it of items) {
    const cls = `s${it.style}`, last = it.pts[it.pts.length - 1];
    const lab = (q, dx = 5, dy = -6, extra = '') => it.label ? `<text class="lb ${cls}${extra}" x="${f(sx(q[0]) + dx)}" y="${f(sy(q[1]) + dy)}">${esc(it.label)}</text>` : '';
    if (it.kind === '~' || it.kind === '-') {
      out.push(`<path class="cv ${cls}" d="${it.kind === '~' ? smooth(it.pts) : `M${it.pts.map(P).map((v) => v.map(f).join(' ')).join('L')}`}"/>`);
      out.push(lab(it.at || last, it.at ? 0 : 5, it.at ? 0 : -5, it.at ? ' at' : ''));
    } else if (it.kind === '.' || it.kind === '.+') {
      for (const q of it.pts) {
        const [x, y] = P(q);
        if (it.kind === '.+') out.push(`<path class="guide" d="M${f(x0)} ${f(y)}H${f(x)}V${f(y0)}"/>`);
        out.push(`<circle class="pt ${cls}" cx="${f(x)}" cy="${f(y)}" r="3.2"/>`);
      }
      out.push(lab(it.at || it.pts[0], it.at ? 0 : 5, it.at ? 0 : -6, it.at ? ' at' : ''));
    } else if (it.kind === '>') {
      const [[ax1, ay1], [bx, by]] = it.pts.map(P), ang = Math.atan2(by - ay1, bx - ax1), h = 7;
      const w1 = [bx - h * Math.cos(ang - 0.45), by - h * Math.sin(ang - 0.45)], w2 = [bx - h * Math.cos(ang + 0.45), by - h * Math.sin(ang + 0.45)];
      out.push(`<path class="arr" d="M${f(ax1)} ${f(ay1)}L${f(bx)} ${f(by)}M${w1.map(f).join(' ')}L${f(bx)} ${f(by)}L${w2.map(f).join(' ')}"/>`);
      if (it.label) out.push(`<text class="lb s3 at" x="${f((ax1 + bx) / 2)}" y="${f((ay1 + by) / 2) - 5}">${esc(it.label)}</text>`);
    } else if (it.kind === '"') {
      out.push(`<text class="lb at ${cls}" x="${f(sx(it.pts[0][0]))}" y="${f(sy(it.pts[0][1]))}">${esc(it.label)}</text>`);
    }
  }
  return `<figure class="fig"><svg viewBox="0 0 ${W} ${H}" class="gr" role="img" aria-label="${esc(ax.Y.label)} و${esc(ax.X.label)}">${out.join('')}</svg></figure>`;
}
