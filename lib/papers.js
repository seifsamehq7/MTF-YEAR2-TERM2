/* الورق نفسه: رسم بس. نفس الورقات بتتنقل بين الأشكال دي في الموقع كله:
   scatter متبعتر حوالين العنوان، years جوه المجلدات، page على صفحة الترم، books جوه كتب المواد، float ورق ترم لسه بيتجهز.
   مين يتحرك إمتى موجود في lib/stage.js */
const F = 1100;                       // بُعد الكاميرا
const ROWS = [-1, -.5, 0, .5, 1];     // نقط الانحناء بطول الورقة
const EDGE = 1.36;                    // الورقة جوه المجلد بتبان من حرفها

/* كل انتقال: من شكل لشكل، وتوقيت الورق والأغلفة وظهور العناصر الحقيقية (كله من 0 لـ1) */
export const EDGES = {
  hero:   { from: 'scatter', to: 'years', delay: [.10, .28], dur: .30, cover: [.50, .035, .20], on: [.76, .86], off: [.86, .93], arc: 'fall' },
  shelve: { from: 'page',    to: 'books', delay: [.02, .24], dur: .46, cover: [.40, .045, .28], on: [.80, .92], off: [.91, 1],  arc: 'leap' },
  deal:   { from: 'scatter', to: 'books', delay: [0, .22],   dur: .44, cover: [.36, .045, .28], on: [.78, .90], off: [.90, 1],  arc: 'fall' },
  loose:  { from: 'page',    to: 'float', delay: [0, .26],   dur: .72, arc: 'leap' }
};

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const smooth = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const inOut = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out = (t) => 1 - Math.pow(1 - t, 4);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function mountPapers(canvas) {
  const ctx = canvas.getContext('2d');
  const slots = { years: [], books: [], page: [] };
  const cloth = { years: [], books: [] };
  const light = { x: 0, y: 0 };
  let W = 0, H = 0, big = true, standing = true, sheets = [];

  function build() {
    const r = rng(20267), n = big ? 60 : 40;
    sheets = Array.from({ length: n }, (_, i) => {
      const a = r() * Math.PI * 2, rad = .62 + r() * .75, kind = r();
      return {
        i, sx: Math.cos(a) * rad, sy: Math.sin(a) * rad * .92 - .12, sz: -120 + r() * 760,
        rx: (r() - .5) * 2.2, ry: (r() - .5) * 2.2, rz: (r() - .5) * 2.6,
        jitter: (r() - .5) * .07, jx: (r() - .5) * 9, jy: (r() - .5) * 9,
        wait: r(), phase: r() * 6.28, speed: .25 + r() * .35,
        bend: (r() - .5) * .62, twist: (r() - .5) * .5,
        kind: kind > .84 ? 'graph' : kind > .68 ? 'table' : 'text',
        lines: Array.from({ length: 8 }, () => .45 + r() * .5)
      };
    });
  }

  /* ---------- أشكال الورق ---------- */
  const REST = { rx: 0, ry: 0, rz: 0, bend: 0, twist: 0, a: 1, dim: 1 };
  const seat = (s, list) => ({ slot: list[s.i % list.length], order: Math.floor(s.i / list.length), per: Math.ceil(sheets.length / list.length) });
  const POSES = {
    scatter(s, time) {
      const w = big ? Math.min(W * .115, 170) : Math.min(W * .24, 110), t = time * s.speed + s.phase;
      return {
        x: s.sx * W * .56 + Math.sin(t) * 14, y: s.sy * H * .6 + Math.cos(t * .8) * 16, z: s.sz,
        rx: s.rx + Math.sin(t) * .12, ry: s.ry + Math.cos(t * .9) * .12, rz: s.rz,
        bend: s.bend + Math.sin(t * 1.3) * .09, twist: s.twist + Math.cos(t) * .1, w, h: w * 1.38, a: 1, dim: 1
      };
    },
    float(s, time) {
      const o = POSES.scatter(s, time * 1.15), t = time * s.speed * .7 + s.phase;
      const seen = Math.min(H, innerHeight);              // الصفحة ممكن تكون أطول من الشاشة
      o.x = s.sx * W * .5 + Math.sin(t) * 30; o.y = seen / 2 - H / 2 + s.sy * seen * .56 + Math.cos(t * .8) * 26;
      o.dim = .62;                                        // خلفية هادية ورا الكلام
      return o;
    },
    page(s) {
      const p = slots.page[0];
      return { ...REST, x: p.x + s.jx, y: p.y + s.jy, z: -2 - s.i * .3, rz: s.jitter * .6, w: p.w * .88, h: p.h * .9, a: 0 };
    },
    books(s, time, tidy) {
      const { slot, order } = seat(s, slots.books);
      return { ...REST, x: slot.x + s.jx * (1 - tidy), y: slot.y + s.jy * (1 - tidy), z: -order * .9, rz: s.jitter * (1 - tidy), w: slot.w * .97, h: slot.h * .97 };
    },
    years(s) {
      const { slot, order, per } = seat(s, slots.years), at = per > 1 ? (order / (per - 1)) * 2 - 1 : 0;
      const deep = standing ? slot.h * .64 : slot.w * .6;
      const room = Math.max(0, (standing ? slot.w : slot.h) / 2 - (deep / 2) * Math.cos(EDGE) - 5);
      const o = { ...REST, x: slot.x, y: slot.y, z: (deep / 2) * Math.sin(EDGE) + 4 };
      return standing
        ? { ...o, x: slot.x + at * room, ry: EDGE, w: deep, h: slot.h * .94 }
        : { ...o, y: slot.y + at * room, rx: EDGE, w: slot.w * .95, h: deep };
    }
  };

  /* ---------- الرسم ---------- */
  function aim(o) {
    o.cz = Math.cos(o.rz); o.nz = Math.sin(o.rz); o.cx = Math.cos(o.rx); o.nx = Math.sin(o.rx); o.cy = Math.cos(o.ry); o.ny = Math.sin(o.ry);
  }
  function turn(o, x, y, z) {
    let t = x * o.cz - y * o.nz; y = x * o.nz + y * o.cz; x = t;
    t = y * o.cx - z * o.nx; z = y * o.nx + z * o.cx; y = t;
    t = x * o.cy + z * o.ny; z = -x * o.ny + z * o.cy; x = t;
    return [x, y, z];
  }
  function spot(o, u, v) {
    const z = o.bend * o.h * .5 * (v * v - .33) + o.twist * u * v * o.h * .2;
    const p = turn(o, u * o.w / 2, v * o.h / 2, z), k = F / Math.max(120, F + o.z + p[2]);
    return [W / 2 + (o.x + p[0]) * k, H / 2 + (o.y + p[1]) * k];
  }
  function trace(o, u0, v0, u1, v1) {
    const rows = o.bend || o.twist ? ROWS : [-1, 1];
    ctx.beginPath();
    rows.forEach((r, i) => { const p = spot(o, u0, mix(v0, v1, (r + 1) / 2)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    for (let i = rows.length - 1; i >= 0; i--) { const p = spot(o, u1, mix(v0, v1, (rows[i] + 1) / 2)); ctx.lineTo(p[0], p[1]); }
    ctx.closePath();
  }
  /* نور اللمبة على كل حتة في الورقة حسب ميلها وبعدها */
  function lit(o, v) {
    const lx = light.x * W * .5, ly = -H * .42 + light.y * H * .25;
    const d = Math.hypot((o.x - lx) / W, (o.y - ly) / H);
    const slope = 2 * o.bend * v, len = Math.hypot(slope, 1);
    const n = turn(o, 0, -slope / len, 1 / len);
    const face = Math.abs(n[0] * light.x * .5 + n[1] * .42 + n[2] * .9);
    return clamp((1.26 - d * .74) * (.3 + .76 * face) * (1 - clamp(o.z, 0, 900) / 1900) * o.dim, .12, 1);
  }
  const paper = (L) => `rgb(${Math.round(34 + 211 * L)},${Math.round(28 + 203 * L)},${Math.round(22 + 184 * L)})`;

  function shadow(o, dx, dy, a) {
    ctx.save(); ctx.translate(dx, dy); ctx.globalAlpha = a; ctx.fillStyle = '#0d0a07'; ctx.fill(); ctx.restore();
  }
  function stroke(o, ...pts) { pts.forEach(([u, v], i) => { const p = spot(o, u, v); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); }

  function drawSheet(o, s, still) {
    aim(o);
    trace(o, -1, -1, 1, 1);
    shadow(o, 7, 12, .26 * o.a * (1 - still * .6));
    const a = spot(o, 0, -1), b = spot(o, 0, 1), L = lit(o, 0);
    ctx.globalAlpha = o.a;
    if (Math.abs(o.bend) > .02 && Math.hypot(a[0] - b[0], a[1] - b[1]) > 4) {
      const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
      ROWS.forEach((v) => g.addColorStop((v + 1) / 2, paper(lit(o, v))));
      ctx.fillStyle = g;
    } else ctx.fillStyle = paper(mix(L, .86, still * .5));
    ctx.fill();
    if (o.cx * o.cy <= .08) return;                       // ضهر الورقة فاضي

    const ink = `rgba(58,44,32,${.44 * L})`, k = F / (F + o.z);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(.6, o.w * .012 * k);
    ctx.beginPath();
    const rows = s.kind === 'text' ? 8 : 3;
    for (let i = 0; i < rows; i++) { const v = -.74 + i * .205; stroke(o, [.78, v], [.78 - 1.56 * s.lines[i], v]); }
    if (s.kind === 'table') {
      for (let i = 0; i < 5; i++) stroke(o, [-.76, .02 + i * .18], [.76, .02 + i * .18]);
      for (let i = 0; i < 4; i++) stroke(o, [-.76 + i * .507, .02], [-.76 + i * .507, .74]);
    }
    if (s.kind === 'graph') {
      stroke(o, [-.68, .0], [-.68, .74], [.74, .74]);
      stroke(o, [-.56, .1], [-.3, .38], [.04, .55], [.62, .64]);
      stroke(o, [-.56, .66], [-.1, .5], [.28, .28], [.58, .06]);
    }
    ctx.stroke();
  }

  const shade = (c, L) => `rgb(${c.map((v) => Math.round(v * L)).join(',')})`;
  function drawBook(o, c) {
    aim(o); const L = mix(lit(o, 0), 1, .75);
    trace(o, -1, -1, 1, 1); shadow(o, 5, 14, .35);
    ctx.globalAlpha = 1; ctx.fillStyle = shade(c.cloth, L); ctx.fill();
    ctx.fillStyle = shade(c.spine, L); trace(o, .86, -1, 1, 1); ctx.fill();   // الكعب على اليمين زي الكتب العربي
  }
  function drawVolume(o, c) {
    aim(o); const L = mix(lit(o, 0), 1, .75);
    trace(o, -1, -1, 1, 1); shadow(o, 6, 10, .4);
    ctx.globalAlpha = 1; ctx.fillStyle = shade(c.cloth, L); ctx.fill();
    // نفس تدويرة الكعب اللي في globals.css (.volume)
    const a = standing ? spot(o, -1, 0) : spot(o, 0, -1), b = standing ? spot(o, 1, 0) : spot(o, 0, 1);
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, 'rgba(12,6,2,.5)'); g.addColorStop(.2, 'rgba(12,6,2,0)'); g.addColorStop(.46, 'rgba(255,236,206,.15)');
    g.addColorStop(.78, 'rgba(12,6,2,0)'); g.addColorStop(1, 'rgba(12,6,2,.55)');
    ctx.fillStyle = g; ctx.fill();
  }

  function draw(name, p, time) {
    ctx.clearRect(0, 0, W, H);
    const edge = EDGES[name], need = [edge.from, edge.to];
    if (need.some((k) => slots[k] && !slots[k].length)) return;
    const list = [], tidy = smooth(p, .5, .72), leap = edge.arc === 'leap';

    sheets.forEach((s) => {
      const t = clamp((p - mix(edge.delay[0], edge.delay[1], s.wait)) / edge.dur, 0, 1), e = inOut(t), hump = Math.sin(t * Math.PI);
      const a = POSES[edge.from](s, time, tidy), b = POSES[edge.to](s, time, tidy), o = {};
      for (const k in b) o[k] = mix(a[k], b[k], e);
      if (leap) {                                         // الورق بينط من الصفحة ناحيتك ويتقلب في الهوا
        const small = 1 - hump * .34; o.w *= small; o.h *= small;
        o.z -= hump * (40 + s.wait * 170); o.y += hump * (s.sy * .16 - .05) * Math.min(H, innerHeight); o.x += hump * s.sx * W * .08;
        o.rx += hump * s.rx * .8; o.ry += hump * s.ry * .8; o.rz += hump * s.rz * .5; o.bend += hump * s.bend;
        o.a = clamp(t * 9, 0, 1);
      } else o.y += hump * H * .10;
      if (o.a > .001) list.push({ z: o.z, o, s, still: edge.to === 'float' ? 0 : e });
    });

    if (edge.cover) cloth[edge.to].forEach((c, k) => {
      const slot = slots[edge.to][k]; if (!slot) return;
      const t = clamp((p - edge.cover[0] - k * edge.cover[1]) / edge.cover[2], 0, 1); if (t <= 0) return;
      const e = out(t), o = { ...REST, x: slot.x, y: slot.y, z: mix(-260, -24, e), w: slot.w, h: slot.h };
      if (edge.to === 'books') { o.y = mix(-H * .95, slot.y, e); o.rx = mix(1.1, 0, e); o.ry = mix(.5, 0, e); o.rz = mix(.28, 0, e); }
      else if (standing) { o.y = mix(H * .95, slot.y, e); o.rx = mix(-.9, 0, e); o.rz = mix(k % 2 ? .1 : -.1, 0, e); }
      else { o.x = mix((k % 2 ? -1 : 1) * W * 1.1, slot.x, e); o.rz = mix(k % 2 ? .16 : -.16, 0, e); }
      list.push({ z: o.z - 40, o, c, book: edge.to === 'books' });
    });

    list.sort((a, b) => b.z - a.z);
    list.forEach((i) => (i.s ? drawSheet(i.o, i.s, i.still) : i.book ? drawBook(i.o, i.c) : drawVolume(i.o, i.c)));
    ctx.globalAlpha = 1;
  }

  return {
    light, draw,
    clear: () => ctx.clearRect(0, 0, W, H),
    dress(kind, list) { cloth[kind] = list.map((s) => ({ cloth: rgb(s.cloth), spine: rgb(s.spine) })); },
    /* أماكن المجلدات والكتب هي نفس أماكن العناصر على الشاشة بالظبط */
    place(kind, els) {
      const c = canvas.getBoundingClientRect();
      slots[kind] = [...els].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - c.left + r.width / 2 - W / 2, y: r.top - c.top + r.height / 2 - H / 2, w: r.width, h: r.height };
      });
      if (kind === 'page' && !slots.page.length) slots.page = [{ x: 0, y: 0, w: 240, h: 330 }];
    },
    resize(isStanding) {
      const dpr = Math.min(devicePixelRatio || 1, 2), wasBig = big;
      W = canvas.clientWidth; H = canvas.clientHeight; standing = isStanding; big = W >= 760;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!sheets.length || wasBig !== big) build();
    }
  };
}
