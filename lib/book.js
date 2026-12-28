/* حركة الكتاب: بيتسحب من الرف ويكبر ويتفتح على صفحة المادة، ولما ترجع يتقفل ويرجع مكانه.
   الورقة اللي جوه الكتاب وهو بيتحرك نسخة من صفحة المادة الحقيقية، فالمحتوى بيبان عليها من أول ما الغلاف يتفتح. */
const LIFT = 460, OPEN = 1000, CLOSE = 1050, LIMIT = 8000;
const OUT = 'cubic-bezier(.22,.8,.24,1)', BOTH = 'cubic-bezier(.6,0,.18,1)', SWING = 'cubic-bezier(.5,.05,.25,1)';
const DEPTH = 1400;               // نفس perspective بتاع .book

let here = null;                  // الصفحة المعروضة: { kind, id, el, fresh }
let busy = null;                  // الحركة الشغالة دلوقتي
let from = null;                  // الكتاب اللي اتفتح من الرف ومكان السكرول ساعتها

const root = () => document.documentElement;
const calm = () => root().classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const frame = () => Promise.race([new Promise((r) => requestAnimationFrame(r)), wait(80)]);
const at = (x, y, s) => `translate(${x}px,${y}px) scale(${s})`;
const toShelf = () => { try { sessionStorage.setItem('shelf', '1'); } catch { /* عادي */ } };

function div(cls, parent) {
  const d = document.createElement('div');
  d.className = cls; parent?.append(d);
  return d;
}
function tilt(cover) {
  const t = getComputedStyle(cover).transform;
  return t === 'none' ? 0 : (Math.acos(Math.min(1, Math.max(-1, new DOMMatrix(t).m11))) * 180) / Math.PI;
}

/* ---------- الكتاب الطاير ---------- */
function begin(want, vars) {
  const f = { want, anims: [], off: new AbortController(), top: 0, sheetH: 0 };
  f.land = new Promise((r) => { f.landed = r; });
  f.root = div('flight'); f.root.setAttribute('aria-hidden', 'true'); f.root.style.cssText = vars;
  f.veil = div('veil', f.root);
  f.fly = div('fly live', f.root); f.fly.inert = true;
  f.board = div('fly-board', f.fly);
  f.block = div('fly-block', f.fly);
  f.leaf = div('fly-leaf sub', f.fly);
  f.shade = div('fly-shade', f.leaf);
  f.hinge = div('fly-hinge', f.fly);
  f.front = div('fly-front', f.hinge);
  div('fly-inside', f.hinge);

  // السكرول واقف لحد ما الحركة تخلص، علشان الكتاب ينزل في مكانه بالظبط
  const o = { passive: false, signal: f.off.signal }, stop = (e) => e.preventDefault();
  f.root.addEventListener('wheel', stop, o); f.root.addEventListener('touchmove', stop, o);
  addEventListener('keydown', (e) => { if (!e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault(); }, o);

  document.body.append(f.root);
  root().classList.add('booking');
  busy = f;
  return f;
}
function end(f) {
  if (busy !== f) return;
  busy = null;
  f.off.abort();
  root().classList.remove('booking');
  if (f.link) f.link.style.visibility = '';
  f.anims.forEach((a) => a.cancel());
  f.root.remove();
}
function play(f, el, frames, duration, easing, delay = 0) {
  const a = el.animate(frames, { duration, easing, delay, fill: 'both' });
  f.anims.push(a);
  return a;
}
const settled = (list, ms) => Promise.race([Promise.all(list.map((a) => a.finished.catch(() => {}))), wait(ms + 900)]);

/* مقاسات الكتاب بوحدة الصفحة الحقيقية: الحجم 1 يعني الورقة قد صفحة المادة بالظبط */
function shape(f, bw, bh) {
  const { W, M } = f, full = W + M;
  f.s0 = bw / full; f.Hc = bh / f.s0;
  const page = f.Hc - 2 * M;
  f.tall = Math.max(page, innerHeight + 60);
  f.cut = f.tall - page;
  f.c = Math.min(Math.max(0, -f.top), Math.max(0, f.sheetH - f.tall));
  const px = (el, o) => { for (const k in o) el.style[k] = `${o[k]}px`; };
  px(f.fly, { width: full, height: f.Hc, perspective: DEPTH / f.s0 });
  px(f.board, { width: full, height: f.tall + 2 * M });
  px(f.block, { left: M, top: M, width: W, height: page });
  px(f.leaf, { left: M, top: M, width: W, height: f.tall });
  px(f.front, { width: bw, height: bh }); 
  // zoom بيرسم كلام الغلاف بحجمه الكبير من الأول، فيفضل واضح وهو بيقرب
  if (CSS.supports('zoom', '2')) f.front.style.zoom = 1 / f.s0; else f.front.style.transform = `scale(${1 / f.s0})`;
  if (f.ghost) f.ghost.style.marginTop = `${-f.c}px`;
  const r = 5 / f.s0;
  f.clip = {
    board: [`inset(0 0 ${f.cut}px 0 round ${r}px 0 0 ${r}px)`, 'inset(0 0 0px 0 round 8px 0 0 8px)'],
    leaf: [`inset(0 0 ${f.cut}px -30px)`, 'inset(0 0 0px -30px)']
  };
}
function sheetOf(f, el) {
  const r = el.getBoundingClientRect();
  f.W = r.width; f.left = r.left; f.top = r.top; f.sheetH = r.height;
  const ghost = el.cloneNode(true);
  ghost.querySelectorAll('iframe, video').forEach((i) => i.remove());
  f.leaf.prepend(ghost); f.ghost = ghost;
}
const margin = () => parseFloat(getComputedStyle(root()).getPropertyValue('--m')) || 0;
const pageAt = (f) => at(f.left - f.M, f.top + f.c - f.M, 1);

/* باقي الكتب بتبعد أو تقرب مع الكاميرا */
function shelfZoom(f, link, b, frames, ms, easing) {
  const books = link.closest('.books'), r = books.getBoundingClientRect();
  books.style.transformOrigin = `${b.left + b.width / 2 - r.left}px ${b.top + b.height / 2 - r.top}px`;
  play(f, books, { transform: frames.map((s) => `scale(${s})`) }, ms, easing);
}

/* ---------- الفتح ---------- */
export async function openBook(link, id, go) {
  if (busy) return;
  if (calm()) { go(); return; }
  const cover = link.querySelector('.cover'), angle = tilt(cover), b = link.getBoundingClientRect();
  from = { id, y: scrollY };

  const f = begin('page', link.style.cssText);
  // عرض صفحة المادة قبل ما تتحمل: عنصر فاضي بنفس الكلاسات
  const probe = div('wrap sub probe', f.root), sheet = div('sheet', div('openbook', probe));
  f.M = margin(); f.W = sheet.getBoundingClientRect().width; probe.remove();
  shape(f, b.width, b.height);
  f.front.append(cover.cloneNode(true));
  f.link = link; link.style.visibility = 'hidden';

  const full = f.W + f.M, s = Math.min(innerHeight * .8 / f.Hc, innerWidth * .66 / full);
  const mid = at((innerWidth - full * s) / 2, (innerHeight - f.Hc * s) / 2, s), ajar = Math.max(angle, 12);
  f.board.style.clipPath = f.clip.board[0]; f.leaf.style.clipPath = f.clip.leaf[0];
  shelfZoom(f, link, b, [1, 1.14], LIFT, OUT);
  const veil = play(f, f.veil, { opacity: [0, 1] }, LIFT * .65, 'ease-out');
  play(f, f.fly, { transform: [at(b.left, b.top, f.s0), mid] }, LIFT, OUT);
  play(f, f.hinge, { transform: [`rotateY(${angle}deg)`, `rotateY(${ajar}deg)`] }, LIFT, OUT);
  const high = wait(LIFT * .8);
  await settled([veil], LIFT);
  if (busy !== f) return;
  go();
  const [page] = await Promise.all([Promise.race([f.land, wait(LIMIT)]), high]);
  if (busy !== f) return;
  if (!page) { end(f); return; }

  scrollTo({ top: 0, behavior: 'instant' });
  await frame();
  if (busy !== f) return;
  const m = new DOMMatrix(getComputedStyle(f.fly).transform), open = tilt(f.hinge);   // نكمّل من مكانه دلوقتي من غير وقفة
  sheetOf(f, page.el);
  shape(f, b.width, b.height);

  play(f, f.veil, { opacity: [1, 0] }, OPEN * .4, 'ease-in');
  play(f, f.leaf, { opacity: [0, 1] }, 160, 'ease-out');
  play(f, f.shade, { opacity: [1, 0] }, OPEN * .8, 'ease-in-out');
  play(f, f.leaf, { clipPath: f.clip.leaf }, OPEN * .6, BOTH, OPEN * .4);
  play(f, f.board, { clipPath: f.clip.board }, OPEN * .6, BOTH, OPEN * .4);
  await settled([
    play(f, f.hinge, { transform: [`rotateY(${open}deg)`, 'rotateY(180deg)'] }, OPEN * .9, SWING),
    play(f, f.fly, { transform: [at(m.e, m.f, m.a), pageAt(f)] }, OPEN, BOTH)
  ], OPEN);
  end(f);
}

/* ---------- القفل ---------- */
export function closeBook(go) {
  if (busy) return;
  if (here?.kind !== 'page') { toShelf(); go?.(); return; }
  // جايين من الرف على طول: نرجع خطوة في المتصفح بدل ما نزوّد صفحة جديدة، وpopstate بيكمّل
  if (go && here.fresh) { history.back(); return; }
  shut(go);
}
async function shut(go) {
  const { id, el } = here;
  toShelf();
  if (calm()) { go?.(); return; }

  const f = begin('shelf', el.closest('.sub').style.cssText);
  f.M = margin();
  sheetOf(f, el);
  shape(f, 100, 146);
  f.fly.style.transform = pageAt(f);
  f.hinge.style.transform = 'rotateY(180deg)';
  const bar = el.closest('.sub').querySelector('.bar');
  if (bar) {
    const r = bar.getBoundingClientRect(), copy = bar.cloneNode(true);
    copy.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0`;
    f.root.insertBefore(copy, f.fly); copy.inert = true;
    play(f, copy, { opacity: [1, 0] }, 260, 'ease-out');
  }

  go?.();
  const shelf = await Promise.race([f.land, wait(LIMIT)]);
  if (busy !== f) return;
  const link = shelf?.el.querySelector(`[data-book="${id}"]`);
  if (!link) { end(f); return; }
  await frame(); await frame();                        // المتصفح بيرجّع السكرول القديم لوحده الأول
  if (busy !== f) return;
  const seen = () => { const r = link.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; };
  if (!seen() && from?.id === id) scrollTo({ top: from.y, behavior: 'instant' });
  if (!seen()) link.scrollIntoView({ block: 'center', behavior: 'instant' });

  const b = link.getBoundingClientRect();
  shape(f, b.width, b.height);
  f.front.append(link.querySelector('.cover').cloneNode(true));
  f.link = link; link.style.visibility = 'hidden';

  shelfZoom(f, link, b, [1.22, 1], CLOSE, BOTH);
  play(f, f.veil, { opacity: [1, 0] }, CLOSE * .5, 'ease-in-out', CLOSE * .3);
  play(f, f.shade, { opacity: [0, 1] }, CLOSE * .7, 'ease-in-out');
  play(f, f.leaf, { clipPath: [...f.clip.leaf].reverse() }, CLOSE * .5, BOTH);
  play(f, f.board, { clipPath: [...f.clip.board].reverse() }, CLOSE * .5, BOTH);
  await settled([
    play(f, f.hinge, { transform: ['rotateY(180deg)', 'rotateY(0deg)'] }, CLOSE * .88, SWING, CLOSE * .12),
    play(f, f.fly, { transform: [pageAt(f), at(b.left, b.top, f.s0)] }, CLOSE, BOTH)
  ], CLOSE);
  if (busy !== f) return;
  end(f);
  link.focus({ preventScroll: true });
  dispatchEvent(new Event('resize'));                  // المشهد يقيس أماكن الكتب من غير التكبير
}

/* ---------- الصفحات بتقول إنها ظهرت ---------- */
export function arrived(kind, el, id) {
  const me = here = { kind, id, el, fresh: busy?.want === kind };
  if (busy?.want === kind) busy.landed(me);
  return () => { if (here === me) here = null; };
}

/* زرار الرجوع بتاع المتصفح أو التليفون يقفل الكتاب برضه */
if (typeof window !== 'undefined') {
  addEventListener('popstate', () => {
    if (busy) { end(busy); return; }
    if (here?.kind === 'page' && /^\/year\/\d+\/term\/\d+\/?$/.test(location.pathname)) shut();
  });
}
