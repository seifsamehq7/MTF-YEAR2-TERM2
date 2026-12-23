/* مجلد الفرقة: بيتسحب من الرف وكعبه ناحيتك، يلف يوريك الغلاف، ويتفتح على صفحتين (الترمين).
   ده مجسم مؤقت بينزل فوق الصفحتين الحقيقيتين بالظبط ويتشال. axis: y كتاب واقف على رف، x مجلد نايم في كومة (موبايل) */
const TIME = 1280, DEEP = 2200;
const SWING = 'cubic-bezier(.45,.05,.2,1)', GLIDE = 'cubic-bezier(.5,0,.15,1)';

function box(cls, parent, css) {
  const d = document.createElement('div');
  d.className = cls; parent.append(d);
  for (const k in css) d.style[k] = typeof css[k] === 'number' ? `${css[k]}px` : css[k];
  return d;
}

export function swingTome({ volume, spread, axis, closing }) {
  const from = volume.getBoundingClientRect(), r = spread.getBoundingClientRect();
  // لو الـfooter كان باين نصه، الصفحة بترجع لفوق مع الحركة: المجلد ينزل على مكان الصفحتين الأخير
  const to = { left: r.left, top: r.top + (closing ? 0 : scrollY), width: r.width, height: r.height };
  const [first, second] = [...spread.children].map((c) => c.firstElementChild);
  const book = axis === 'y', P = book ? to.width / 2 : to.width, H = book ? to.height : to.height / 2;
  const s = book ? from.height / H : from.width / P, T = (book ? from.width : from.height) / s;
  const R = book ? 'rotateY' : 'rotateX', hinge = book ? '100% 0' : '0 0', anims = [];

  const root = box(`tome-flight ax-${axis}`, document.body); root.setAttribute('aria-hidden', 'true'); root.inert = true;
  root.style.cssText = volume.parentElement.style.cssText;
  root.style.perspective = `${DEEP}px`;
  const tome = box('tome', root, { width: P, height: H, transformOrigin: hinge });
  box('t-face t-back', tome, { transform: `translateZ(${-T}px)` });
  const block = box('t-face t-block', tome); block.append(second.cloneNode(true));
  const under = box('t-shade', block);

  const spine = book
    ? box('t-spine', tome, { left: P, top: 0, width: T, height: H, transformOrigin: '0 50%', transform: 'rotateY(90deg)' })
    : box('t-spine', tome, { left: 0, top: -T, width: P, height: T, transformOrigin: '50% 100%', transform: 'rotateX(90deg)' });
  const face = volume.cloneNode(true); face.style.cssText += `;visibility:visible;width:${from.width}px;height:${from.height}px;transform-origin:0 0;transform:scale(${1 / s})`;
  spine.append(face);
  const dusk = box('t-shade', spine);

  const lid = box('t-lid', tome, { transformOrigin: hinge });
  const front = box('t-face t-front', lid, { transform: 'translateZ(1px)' });
  front.append(volume.parentElement.querySelector('.plate').cloneNode(true));
  const inner = box('t-face t-inner', lid, { transform: `${R}(180deg)` }); inner.append(first.cloneNode(true));
  const over = box('t-shade', inner);
  document.body.append(root);

  const at = (x, y, k, a) => `translate3d(${x}px,${y}px,0) scale3d(${k},${k},${k}) ${R}(${a}deg)`;
  const start = book ? at(from.left - P, from.top, s, -90) : at(from.left, from.bottom, s, -90);
  const end = book ? at(to.left, to.top, 1, 0) : at(to.left, to.top + H, 1, 0);
  // في نص الطريق المجلد مقفول وغلافه في وش المستخدم
  const mid = book ? at(to.left + P * .5, to.top, .97, -6) : at(to.left, to.top + H * .5, .97, -6);

  const opts = { duration: closing ? TIME * .92 : TIME, fill: 'both', direction: closing ? 'reverse' : 'normal' };
  const play = (el, frames) => anims.push(el.animate(frames, opts));
  play(tome, [{ transform: start, easing: GLIDE }, { transform: mid, offset: .48, easing: GLIDE }, { transform: end }]);
  play(lid, [{ transform: `${R}(0deg)` }, { transform: `${R}(0deg)`, offset: .36, easing: SWING }, { transform: `${R}(180deg)` }]);
  play(dusk, [{ opacity: 0 }, { opacity: .85, offset: .46 }, { opacity: .85 }]);
  play(under, [{ opacity: .9 }, { opacity: .9, offset: .4, easing: 'ease-out' }, { opacity: 0 }]);
  play(over, [{ opacity: .9 }, { opacity: .9, offset: .6, easing: 'ease-out' }, { opacity: 0 }]);

  return { ms: opts.duration, remove() { anims.forEach((a) => a.cancel()); root.remove(); } };
}
