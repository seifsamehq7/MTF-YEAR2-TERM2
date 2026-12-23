/* المخرج: بيقرر الورق يتحرك إمتى، وإيه اللي يظهر وإيه اللي يختفي بين الفرقة والترم والمواد.
   الخطوة نفسها محفوظة في اللينك، والحركة زينة فوقها: لو اتقطعت في أي لحظة، الصفحة الصح هي اللي بتفضل ظاهرة */
import { EDGES, clamp, mountPapers, smooth } from './papers';
import { swingTome } from './tome';
import { stepOf } from '@/data/library';

const RUN = { shelve: 1650, deal: 1500, loose: 1500 };
const SMOOTH = 'cubic-bezier(.2,.75,.2,1)';

export function mountLibrary(root, place, back) {
  const $ = (s) => root.querySelector(s), $$ = (s) => root.querySelectorAll(s);
  const stage = $('.stage'), canvas = $('.papers'), opening = $('.opening'), caption = $('.caption'), html = document.documentElement;
  const scene = (k) => $(`.scene.${k}`);
  const paper = mountPapers(canvas), off = new AbortController();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const upright = matchMedia('(min-width: 760px), (min-aspect-ratio: 1/1)');   // نفس شرط .volumes في globals.css

  // قراءة reduced.matches جوه كل إطار بتبلع حدث التغيير في Chrome، فالقيمة متخزنة هنا وبتتحدث من الحدث نفسه
  let calm = reduced.matches;
  let now = place, step = stepOf(place), dead = false, seen = true, raf = null, last = 0;
  let mode = 'rest';                  // scroll: مع السكرول، run: حركة بوقت، float: ورق طاير، rest: ساكن
  let target = 0, shown = 0, run = null, flight = null, past = 0;
  const aim = { x: 0, y: 0 };

  /* ---------- كتابة على الصفحة لما القيمة تتغير بس ---------- */
  let cache = new Map();
  function set(el, prop, val) {
    if (!el) return;
    const v = typeof val === 'number' ? val.toFixed(3) : val, k = cache.get(el) || {};
    if (k[prop] === v) return;
    k[prop] = v; cache.set(el, k); el.style.setProperty(prop, v);
  }
  function wipe() {                   // نرجّع كل حاجة لشكلها الثابت من الـCSS
    cache = new Map();
    [opening, caption, canvas, ...$$('.scene')].forEach((el) => ['opacity', 'transform', 'visibility', '--on'].forEach((p) => el?.style.removeProperty(p)));
  }

  /* ---------- السكرول في الأول ---------- */
  const span = () => root.offsetHeight - stage.offsetHeight;
  const depth = () => (span() <= 0 ? 1 : clamp(-root.getBoundingClientRect().top / span(), 0, 1));
  const endY = () => root.offsetTop + Math.max(0, span());
  const jump = (y) => scrollTo({ top: y, behavior: 'instant' });

  function overlay(p) {
    const gone = smooth(p, .05, .17), e = EDGES.hero;
    set(opening, 'opacity', 1 - gone);
    set(opening, 'transform', `translateY(${(gone * -46).toFixed(1)}px)`);
    set(opening, 'visibility', gone > .99 ? 'hidden' : 'visible');
    const rise = smooth(p, .19, .26);
    set(caption, 'opacity', rise * (1 - smooth(p, .48, .55)));
    set(caption, 'transform', `translateY(${((1 - rise) * -22).toFixed(1)}px)`);
    reveal('years', smooth(p, ...e.on), 1 - smooth(p, ...e.off));
  }
  function reveal(kind, on, papers) {
    const el = scene(kind);
    set(el, '--on', on); el?.classList.toggle('live', on > .05);
    set(canvas, 'opacity', papers);
  }

  /* ---------- الإطار ---------- */
  function frame(ts) {
    raf = null;
    if (dead || !seen || document.hidden || calm || mode === 'rest') { last = 0; return; }
    const dt = Math.min(100, ts - (last || ts)), k = 1 - Math.pow(1 - .11, dt / 16.667), time = ts / 1000; last = ts;
    paper.light.x += (aim.x - paper.light.x) * k * .35; paper.light.y += (aim.y - paper.light.y) * k * .35;
    html.style.setProperty('--lx', `${(paper.light.x * 12).toFixed(2)}vw`);

    let still = false;
    if (mode === 'scroll') {
      shown += (target - shown) * k;
      if (Math.abs(target - shown) < .0004) shown = target;
      still = shown >= .935 && shown === target;
      if (!still) paper.draw('hero', shown, time);
      overlay(shown);
    } else if (mode === 'float') paper.draw('loose', 1, time);
    else {
      run.p = clamp(run.p + (run.dir * dt) / run.ms, 0, 1);
      paper.draw(run.edge, run.p, time);
      const e = EDGES[run.edge];
      if (e.on) reveal('subjects', smooth(run.p, ...e.on), 1 - smooth(run.p, ...e.off));
      if (run.p === (run.dir > 0 ? 1 : 0)) { rest(); if (mode === 'rest') still = true; }
    }
    if (still) last = 0; else wake();
  }
  function wake() { if (!dead && raf === null) raf = requestAnimationFrame(frame); }

  /* ---------- الوضع الساكن لكل خطوة ---------- */
  function rest() {
    run = null;
    stage.classList.remove('over');
    canvas.style.visibility = '';
    if (step === 'years') {
      mode = 'scroll'; target = depth(); wake();
      return;
    }
    wipe();
    const el = scene('subjects'), empty = step === 'subjects' && !$$('.book').length;
    if (step === 'subjects') el.classList.add('live');
    if (empty && !calm) { if (mode !== 'float') paper.place('page', []); mode = 'float'; wake(); }
    else { mode = 'rest'; canvas.style.visibility = 'hidden'; paper.clear(); }
  }
  function play(edge, dir) {
    if (run?.edge === edge) run.dir = dir; else run = { edge, dir, ms: RUN[edge], p: dir > 0 ? 0 : 1 };
    mode = 'run'; canvas.style.visibility = ''; stage.classList.add('over'); last = 0; wake();
  }

  /* ---------- المشاهد وهي داخلة وخارجة ---------- */
  function begin() {
    const f = { anims: [], timers: [], held: [], undo: [] };
    f.move = (el, frames, duration, delay = 0) => { if (el) f.anims.push(el.animate(frames, { duration, delay, easing: SMOOTH, fill: 'both' })); };
    f.hold = (el) => { if (el) { el.classList.add('hold'); f.held.push(el); } };   // المشهد القديم يفضل باين وهو خارج
    f.after = (ms, fn) => f.timers.push(setTimeout(fn, ms));
    return (flight = f);
  }
  function stop() {
    if (!flight) return;
    const f = flight; flight = null;
    f.timers.forEach(clearTimeout); f.undo.forEach((u) => u());
    f.anims.forEach((a) => a.cancel()); f.held.forEach((el) => el.classList.remove('hold'));
  }
  const RISE = [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }];
  const SINK = [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(34px)' }];
  const volumeOf = (y) => $(`[data-year="${y}"]`);

  /* الفرقة ⇄ الترم: المجلد بيتسحب ويتفتح، أو يتقفل ويرجع مكانه */
  function swing(year, closing) {
    const f = begin(), volume = volumeOf(year), spread = $('.spread'), years = scene('years'), terms = scene('terms');
    f.hold(years); f.hold(terms); set(years, '--on', 1); years.classList.add('live');
    const tome = swingTome({ volume, spread, axis: upright.matches ? 'y' : 'x', closing });
    volume.style.visibility = 'hidden'; spread.style.visibility = 'hidden';
    f.undo.push(() => { tome.remove(); volume.style.visibility = ''; spread.style.visibility = ''; });

    const others = [...$$('.volumes li')].filter((li) => !li.contains(volume)), way = closing ? RISE : SINK, wait = closing ? tome.ms * .5 : 0;
    others.forEach((li, i) => f.move(li, way, 460, wait + i * 60));
    [years.querySelector('h2'), years.querySelector('.plank')].forEach((el) => f.move(el, way.map(({ opacity }) => ({ opacity })), 380, wait));
    [...terms.querySelectorAll('.trail, h1')].forEach((el) => f.move(el, closing ? SINK : RISE, closing ? 260 : 520, closing ? 0 : tome.ms * .58));
    f.after(tome.ms + 20, () => { stop(); rest(); focus(closing ? volume : terms.querySelector('h1')); });
  }

  /* الترم ⇄ المواد: ورق الصفحة بيطير ويتجلّد كتب، أو الكتب تتفك وترجع ورق على الصفحة */
  function deal(term, returning) {
    const f = begin(), terms = scene('terms'), subjects = scene('subjects'), books = $$('.book'), edge = books.length ? 'shelve' : 'loose';
    paper.place('page', [$(`[data-term="${term}"]`)]); paper.place('books', books);
    f.hold(terms); f.hold(subjects);
    set(canvas, 'opacity', 1);
    play(edge, returning ? -1 : 1);
    const ms = RUN[edge], says = subjects.querySelectorAll('.trail, h1, .waiting'), told = terms.querySelectorAll('.trail, h1');
    if (returning) {
      f.move(terms.querySelector('.spread'), [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], 520, ms * .55);
      told.forEach((el) => f.move(el, RISE, 420, ms * .6)); says.forEach((el) => f.move(el, SINK, 260));
    } else {
      f.move(terms.querySelector('.spread'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(30px) scale(.95)' }], 620, 140);
      told.forEach((el) => f.move(el, [{ opacity: 1 }, { opacity: 0 }], 240)); says.forEach((el) => f.move(el, RISE, 520, ms * .55));
    }
    f.after(ms + 60, () => { stop(); if (mode === 'run') rest(); focus((returning ? terms : subjects).querySelector('h1')); });
  }

  /* «كمّل» من أول الصفحة: الورق المتبعتر يتجمع على كتب الترم على طول */
  function straight() {
    const f = begin(), subjects = scene('subjects'), books = $$('.book');
    if (books.length) { paper.place('books', books); set(canvas, 'opacity', 1); play('deal', 1); }
    subjects.querySelectorAll('.trail, h1, .waiting').forEach((el) => f.move(el, RISE, 520, books.length ? RUN.deal * .5 : 0));
    f.after(books.length ? RUN.deal + 60 : 540, () => { stop(); if (mode === 'run' || !books.length) rest(); focus(subjects.querySelector('h1')); });
  }
  function fade(to) {
    const f = begin();
    f.move(scene(to), [{ opacity: 0 }, { opacity: 1 }], 480);
    f.after(500, () => { stop(); rest(); focus(scene(to).querySelector('h1')); });
  }
  const focus = (el) => el?.focus({ preventScroll: true });

  function go(next) {
    const prev = now, a = step, b = stepOf(next), top = shown < .5 && a === 'years';
    if (prev.year === next.year && prev.term === next.term) return;
    now = next; step = b;
    root.removeAttribute('data-fresh');
    const same = run && a !== b;       // رجع في نص الحركة: نكمّل من نفس النقطة بالعكس
    stop(); if (!same) run = null;
    wipe();
    // المشهد طوله اتغير، فبنظبط السكرول علشان الشاشة ما تتنططش
    if (b === 'years') { jump(endY()); target = shown = 1; } else jump(a === 'years' ? past : 0);
    if (b !== 'years' && past && a === 'years') scrollTo({ top: 0, behavior: 'smooth' });
    past = 0;
    size();
    if (calm || document.hidden) {
      if (calm) refresh(); else { rest(); if (b === 'years') overlay(1); }
      focus(b === 'years' ? volumeOf(prev.year) : scene(b).querySelector('h1'));
      return;
    }

    mode = 'rest'; canvas.style.visibility = 'hidden';
    if (a === 'years' && b === 'terms' && !top) swing(next.year, false);
    else if (a === 'terms' && b === 'years') { overlay(1); swing(prev.year, true); }
    else if (a === 'terms' && b === 'subjects' && prev.year === next.year) deal(next.term, false);
    else if (a === 'subjects' && b === 'terms' && prev.year === next.year) deal(prev.term, true);
    else if (a === 'years' && b === 'subjects') straight();
    else { if (b === 'years') overlay(1); fade(b); }
  }

  /* ---------- المقاسات والأحداث ---------- */
  function size() {
    sized = measure();
    paper.resize(upright.matches);
    paper.place('years', $$('.volume')); paper.place('books', $$('.book'));
    paper.dress('years', [...$$('.volumes li')].map(tint)); paper.dress('books', [...$$('.book')].map(tint));
  }
  const tint = (el) => ({ cloth: el.style.getPropertyValue('--cloth').trim(), spine: el.style.getPropertyValue('--spine').trim() });
  function refresh() {
    html.classList.toggle('still', calm);
    if (calm) { stop(); run = null; wipe(); mode = 'rest'; $$('.scene').forEach((s) => s.classList.add('live')); size(); return; }
    size();
    if (mode !== 'run' && !flight) rest();
  }

  const on = (el, type, fn, passive) => el.addEventListener(type, fn, { signal: off.signal, passive, capture: el === root });   // capture: قبل ما اللينك نفسه يشتغل
  on(window, 'scroll', () => {
    if (step !== 'years') return;
    if (mode === 'scroll') { target = depth(); wake(); }
  }, true);
  on(root, 'click', () => { past = step === 'years' ? Math.max(0, scrollY - endY()) : 0; }, true);
  let sized = '';
  const measure = () => `${innerWidth}x${stage.offsetHeight}`;
  on(window, 'resize', (e) => {
    // شريط العنوان في الموبايل بيبعت resize وإنت بتسكرول من غير ما المشهد نفسه يتغير
    if (e.isTrusted && measure() === sized) { if (mode === 'scroll') { target = depth(); wake(); } return; }
    if (e.isTrusted) { stop(); run = null; }
    refresh();
  });
  on(window, 'pointermove', (e) => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth - .5; aim.y = e.clientY / innerHeight - .5; } }, true);
  on(document, 'visibilitychange', () => { document.body.classList.toggle('paused', document.hidden); last = 0; wake(); });
  on(reduced, 'change', (e) => { calm = e.matches; refresh(); });
  on(upright, 'change', refresh);
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) wake(); });
  io.observe(stage);

  const native = history.scrollRestoration;
  history.scrollRestoration = 'manual';
  if (back) root.removeAttribute('data-fresh');
  if (!location.hash) jump(0);
  refresh();
  if (step === 'years') { target = shown = depth(); overlay(shown); }
  document.fonts?.ready.then(() => { if (!dead) refresh(); });

  return {
    go,
    toYears() {
      const y = calm ? scene('years').getBoundingClientRect().top + scrollY : endY();
      scrollTo({ top: y, behavior: calm ? 'instant' : 'smooth' });
    },
    destroy() {
      dead = true; stop(); off.abort(); io.disconnect(); if (raf !== null) cancelAnimationFrame(raf);
      history.scrollRestoration = native;
    }
  };
}
