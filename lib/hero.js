/* مشهد البداية: ورق ملازم متبعتر بيتجمع مع السكرول لحد ما يبقى خمس كتب */
export function mountHero(els, SUBJECTS, startAtShelf) {
  var journey = els.journey, stage = els.stage, canvas = els.canvas;
  var opening = els.opening, caption = els.caption, shelf = els.shelf;
  var off = new AbortController(), dead = false;
  var ctx = canvas.getContext('2d');

  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var wide = matchMedia('(min-width: 1000px) and (min-height: 600px)');

  var F = 1100;                 // بُعد الكاميرا
  var W = 0, H = 0;
  var sheets = [], covers = [], slots = [];
  var target = 0, shown = 0, raf = null, last = 0, onScreen = true;
  var light = { x: 0, y: 0, tx: 0, ty: 0 };

  function rng(seed) {
    var s = seed >>> 0;
    return function () { return (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
  }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (p, a, b) { var t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var easeInOut = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 4); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }

  /* أماكن الكتب النهائية هي نفس أماكن الكروت على الشاشة بالظبط */
  function measureSlots() {
    slots = [];
    if (wide.matches) {
      var st = stage.getBoundingClientRect();
      shelf.querySelectorAll('.book').forEach(function (el) {
        var r = el.getBoundingClientRect();
        slots.push({
          x: r.left - st.left + r.width / 2 - W / 2,
          y: r.top - st.top + r.height / 2 - H / 2,
          w: r.width, h: r.height
        });
      });
    } else {
      var bw = Math.min(W * .155, 92), gap = bw * .18;
      for (var i = 0; i < 5; i++) {
        slots.push({ x: (2 - i) * (bw + gap), y: 0, w: bw, h: bw * 1.42 });
      }
    }
  }

  function build() {
    var r = rng(20267);
    var per = wide.matches ? 13 : 8;
    sheets = []; covers = [];
    SUBJECTS.forEach(function (s, k) {
      for (var j = 0; j < per; j++) {
        // نقطة البداية: حوالين العنوان، مش فوقه
        var a = r() * Math.PI * 2;
        var rad = .62 + r() * .75;
        sheets.push({
          slot: k, order: j,
          sx: Math.cos(a) * rad, sy: Math.sin(a) * rad * .92 - .12, sz: -120 + r() * 760,
          rx: (r() - .5) * 2.2, ry: (r() - .5) * 2.2, rz: (r() - .5) * 2.6,
          jitter: (r() - .5) * .07, jx: (r() - .5) * 9, jy: (r() - .5) * 9,
          delay: .10 + (j / per) * .20 + r() * .08,
          phase: r() * 6.28, speed: .25 + r() * .35,
          lines: Array.from({ length: 8 }, function () { return .45 + r() * .5; }),
          head: r() > .6
        });
      }
      covers.push({ slot: k, color: hex(s.cloth), spine: hex(s.spine), delay: .50 + k * .035 });
    });
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measureSlots();
  }

  function corner(o, u, v) {
    var x = u * o.w / 2, y = v * o.h / 2, z = 0, t;
    var c = Math.cos(o.rz), s = Math.sin(o.rz);
    t = x * c - y * s; y = x * s + y * c; x = t;
    c = Math.cos(o.rx); s = Math.sin(o.rx);
    t = y * c - z * s; z = y * s + z * c; y = t;
    c = Math.cos(o.ry); s = Math.sin(o.ry);
    t = x * c + z * s; z = -x * s + z * c; x = t;
    var k = F / Math.max(120, F + o.z + z);
    return [W / 2 + (o.x + x) * k, H / 2 + (o.y + y) * k];
  }

  function quad(o, u0, v0, u1, v1) {
    var a = corner(o, u0, v0), b = corner(o, u1, v0), c = corner(o, u1, v1), d = corner(o, u0, v1);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
    ctx.closePath();
  }

  function lit(o) {
    // إضاءة المبة: بتقل كل ما الورقة تبعد أو تميل
    var lx = light.x * W * .5, ly = -H * .42 + light.y * H * .25;
    var d = Math.hypot((o.x - lx) / W, (o.y - ly) / H);
    var tilt = Math.abs(Math.cos(o.rx) * Math.cos(o.ry));
    return clamp((1.12 - d * .78) * (.42 + .58 * tilt) * (1 - clamp(o.z, 0, 900) / 1900), .12, 1);
  }

  function drawSheet(o, s, settled) {
    var L = mix(lit(o), .86, settled * .5);
    ctx.globalAlpha = .28 * (1 - settled * .6);
    ctx.fillStyle = '#0d0a07';
    var sh = { x: o.x + 7, y: o.y + 12, z: o.z + 8, rx: o.rx, ry: o.ry, rz: o.rz, w: o.w, h: o.h };
    quad(sh, -1, -1, 1, 1); ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgb(' + Math.round(34 + 211 * L) + ',' + Math.round(28 + 203 * L) + ',' + Math.round(22 + 184 * L) + ')';
    quad(o, -1, -1, 1, 1); ctx.fill();

    if (settled > .92 && s.order < 3) return;      // ورق تحت، مش باين
    ctx.strokeStyle = 'rgba(58,44,32,' + (.42 * L) + ')';
    var k = F / (F + o.z);
    ctx.lineWidth = Math.max(.6, o.w * .012 * k);
    ctx.beginPath();
    for (var i = 0; i < s.lines.length; i++) {
      var v = -.74 + i * .205;
      var a = corner(o, .78, v), b = corner(o, .78 - 1.56 * s.lines[i], v);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
  }

  function drawCover(o, c) {
    var L = mix(lit(o), 1, .75);
    var f = function (rgb) { return 'rgb(' + rgb.map(function (v) { return Math.round(v * L); }).join(',') + ')'; };
    ctx.globalAlpha = .35; ctx.fillStyle = '#0d0a07';
    quad({ x: o.x + 5, y: o.y + 14, z: o.z + 6, rx: o.rx, ry: o.ry, rz: o.rz, w: o.w, h: o.h }, -1, -1, 1, 1); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = f(c.color); quad(o, -1, -1, 1, 1); ctx.fill();
    ctx.fillStyle = f(c.spine); quad(o, .86, -1, 1, 1); ctx.fill();   // الكعب على اليمين زي الكتب العربي
  }

  function draw(now) {
    var p = shown, time = now / 1000, list = [];
    ctx.clearRect(0, 0, W, H);

    sheets.forEach(function (s) {
      var slot = slots[s.slot]; if (!slot) return;
      var t = clamp((p - s.delay) / .30, 0, 1), e = easeInOut(t), free = 1 - e;
      var tidy = smooth(p, .52, .72);
      var bw = wide.matches ? Math.min(W * .115, 170) : Math.min(W * .24, 110);
      var o = {
        x: mix(s.sx * W * .56 + Math.sin(time * s.speed + s.phase) * 14, slot.x + s.jx * (1 - tidy), e),
        // الورق بينزل لتحت مع السكرول قبل ما يستقر
        y: mix(s.sy * H * .6 + Math.cos(time * s.speed * .8 + s.phase) * 16, slot.y + s.jy * (1 - tidy), e) + Math.sin(t * Math.PI) * H * .10,
        z: mix(s.sz, -s.order * .9, e),
        rx: (s.rx + Math.sin(time * s.speed + s.phase) * .12) * free,
        ry: (s.ry + Math.cos(time * s.speed * .9 + s.phase) * .12) * free,
        rz: mix(s.rz, s.jitter * (1 - tidy), e),
        w: mix(bw, slot.w * .97, e), h: mix(bw * 1.38, slot.h * .97, e)
      };
      list.push({ z: o.z, o: o, s: s, e: e });
    });

    covers.forEach(function (c) {
      var slot = slots[c.slot]; if (!slot) return;
      var t = clamp((p - c.delay) / .20, 0, 1); if (t <= 0) return;
      var e = easeOut(t);
      var o = {
        x: slot.x, y: mix(-H * .95, slot.y, e), z: mix(-260, -24, e),
        rx: mix(1.1, 0, e), ry: mix(.5, 0, e), rz: mix(.28, 0, e), w: slot.w, h: slot.h
      };
      list.push({ z: o.z, o: o, c: c });
    });

    list.sort(function (a, b) { return b.z - a.z; });
    list.forEach(function (i) { i.c ? drawCover(i.o, i.c) : drawSheet(i.o, i.s, i.e); });
    ctx.globalAlpha = 1;
  }

  var cache = {};
  function set(el, key, prop, val) {
    var k = key + prop; val = typeof val === 'number' ? val.toFixed(3) : val;
    if (cache[k] === val) return; cache[k] = val; el.style.setProperty(prop, val);
  }

  function overlay(p) {
    var out = smooth(p, .05, .17);
    set(opening, 'o', 'opacity', 1 - out);
    set(opening, 'o', 'transform', 'translateY(' + (out * -46).toFixed(1) + 'px)');
    set(opening, 'o', 'visibility', out > .99 ? 'hidden' : 'visible');

    var cap = smooth(p, .20, .28) * (1 - smooth(p, .46, .54));
    set(caption, 'c', 'opacity', cap);
    set(caption, 'c', 'transform', 'translateY(' + ((1 - smooth(p, .20, .28)) * -22).toFixed(1) + 'px)');

    if (wide.matches) {
      var on = smooth(p, .76, .86);
      set(shelf, 's', '--on', on);
      set(canvas, 'v', 'opacity', 1 - smooth(p, .86, .93));
      shelf.classList.toggle('live', p > .80);
    } else {
      set(shelf, 's', '--on', 1);
      set(canvas, 'v', 'opacity', 1);
      shelf.classList.add('live');
    }
  }

  function progress() {
    if (!wide.matches) return clamp(scrollY / (H * 1.05), 0, 1);   // موبايل: المشهد بيخلص قبل ما الكروت تطلع
    var span = journey.offsetHeight - innerHeight;
    return span <= 0 ? 1 : clamp(-journey.getBoundingClientRect().top / span, 0, 1);
  }

  function frame(now) {
    raf = null;
    if (dead || !onScreen || document.hidden || reduced.matches) { last = 0; return; }
    var dt = Math.min(100, now - (last || now)); last = now;
    var k = 1 - Math.pow(1 - .11, dt / 16.667);
    shown += (target - shown) * k;
    if (Math.abs(target - shown) < .0004) shown = target;
    light.x += (light.tx - light.x) * k * .35;
    light.y += (light.ty - light.y) * k * .35;
    document.documentElement.style.setProperty('--lx', (light.x * 12).toFixed(2) + 'vw');

    var resting = wide.matches && shown >= .935 && shown === target;
    if (!resting) draw(now);
    overlay(shown);
    if (!resting) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!dead && raf === null) raf = requestAnimationFrame(frame); }

  function settle() {              // تقليل الحركة: الشكل النهائي على طول
    ['opacity', 'transform', 'visibility'].forEach(function (p) { opening.style.removeProperty(p); caption.style.removeProperty(p); });
    cache = {}; shelf.style.setProperty('--on', 1); shelf.classList.add('live');
  }

  function refresh() {
    document.documentElement.classList.toggle('still', reduced.matches);
    resize(); build();
    if (reduced.matches) { settle(); return; }
    target = progress(); wake();
  }

  addEventListener('scroll', function () { target = progress(); wake(); }, { passive: true, signal: off.signal });
  addEventListener('resize', refresh, { signal: off.signal });
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    light.tx = e.clientX / innerWidth - .5; light.ty = e.clientY / innerHeight - .5;
  }, { passive: true, signal: off.signal });
  document.addEventListener('visibilitychange', function () { document.body.classList.toggle('paused', document.hidden); wake(); }, { signal: off.signal });
  reduced.addEventListener('change', refresh, { signal: off.signal });
  wide.addEventListener('change', refresh, { signal: off.signal });
  var io = new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; if (onScreen) wake(); });
  io.observe(stage);

  function shelfTop() {
    return wide.matches && !reduced.matches
      ? journey.offsetTop + journey.offsetHeight - innerHeight
      : shelf.getBoundingClientRect().top + scrollY + 40;
  }

  refresh();
  if (startAtShelf) {                // راجعين من مادة: على الكروت على طول من غير ما نعيد المشهد
    scrollTo({ top: shelfTop(), behavior: 'instant' });
    if (!reduced.matches) { target = shown = progress(); overlay(shown); wake(); }
  }
  if (document.fonts) document.fonts.ready.then(function () { if (!dead) refresh(); });

  return {
    toShelf: function () { scrollTo({ top: shelfTop(), behavior: reduced.matches ? 'instant' : 'smooth' }); },
    destroy: function () { dead = true; off.abort(); io.disconnect(); if (raf !== null) cancelAnimationFrame(raf); }
  };
}
