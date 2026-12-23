'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { plain } from './Bar';
import Motif from './Motif';
import { clothVars, hasExam } from '@/data';
import { TERMS, YEARS, placeHref, readPlace, stepOf, subjectsIn, termTitle, yearTitle } from '@/data/library';
import { arrived, openBook } from '@/lib/book';
import { mountLibrary } from '@/lib/stage';
import { savePlace, usePlace, useProgress } from '@/lib/progress';
import { chaptersText, questionsText, subjectsText } from '@/lib/text';

function stateLine(s, p) {
  if (p?.best != null) return `أحسن درجة: ${p.best}%`;
  if (p?.opened) return 'بدأت فيها';
  return s.ready ? 'لسه ما بدأتش' : 'الفيديو جاهز';
}

/* إنت فين دلوقتي، وكل خطوة فاتت تقدر ترجعلها */
function Trail({ year, term }) {
  return (
    <nav className="trail" aria-label="مكانك في المكتبة">
      <ol>
        <li><Link href="/" scroll={false}>كل الفرق</Link></li>
        <li>{term ? <Link href={placeHref({ year })} scroll={false}>{yearTitle(year)}</Link> : <span aria-current="page">{yearTitle(year)}</span>}</li>
        {term && <li><span aria-current="page">{termTitle(term)}</span></li>}
      </ol>
    </nav>
  );
}

function Volume({ y }) {
  const ready = subjectsIn(y.n).length;
  return (
    <li style={clothVars(y)}>
      <Link className="volume" href={placeHref({ year: y.n })} scroll={false} data-year={y.n} aria-label={`${yearTitle(y.n)}، ${ready ? `${subjectsText(ready)} جاهزة` : 'لسه بتتجهز'}`}>
        <span className="bands" aria-hidden="true" />
        <span className="foil"><small>الفرقة</small><b>{y.name}</b></span>
        <span className="num" aria-hidden="true">{y.n}</span>
        <span className={ready ? 'label' : 'label soon'}>{ready ? `${subjectsText(ready)} جاهزة` : 'لسه بتتجهز'}</span>
      </Link>
      <span className="plate" aria-hidden="true"><small>الفرقة</small><b>{y.name}</b><i>{y.n}</i></span>
    </li>
  );
}

function Leaf({ year, t }) {
  const list = subjectsIn(year, t.n);
  return (
    <li>
      <Link className="leaf" href={placeHref({ year, term: t.n })} scroll={false} data-term={t.n}>
        <span className="folio" aria-hidden="true">{yearTitle(year)}</span>
        <h2>{termTitle(t.n)}</h2>
        {list.length
          ? <span className="contents">{list.map((s) => <span key={s.id} style={clothVars(s)}>{s.title}</span>)}</span>
          : <span className="ruled" aria-hidden="true" />}
        <span className="turn">{list.length ? 'افتح المواد' : 'المواد لسه بتتجهز'}</span>
      </Link>
    </li>
  );
}

export default function Library() {
  const at = readPlace(usePathname()), step = stepOf(at);
  const [held, setHeld] = useState(at);               // آخر فرقة وترم: علشان المشهد القديم يفضل مرسوم وهو خارج
  const keep = { year: at.year ?? held.year, term: at.term ?? held.term };
  if (keep.year !== held.year || keep.term !== held.term) setHeld(keep);

  const root = useRef(null), stage = useRef(null), last = useRef(at);
  const progress = useProgress(), saved = readPlace(usePlace()), router = useRouter();

  useLayoutEffect(() => {
    let back = false;
    try { back = sessionStorage.getItem('shelf') === '1'; sessionStorage.removeItem('shelf'); } catch { /* عادي */ }
    stage.current = mountLibrary(root.current, last.current, back);
    const leave = arrived('shelf', root.current);
    return () => { leave(); stage.current.destroy(); };
  }, []);
  useLayoutEffect(() => {
    last.current = { year: at.year, term: at.term };
    stage.current.go(last.current);
  }, [at.year, at.term]);
  useEffect(() => { if (at.term && subjectsIn(at.year, at.term).length) savePlace(placeHref({ year: at.year, term: at.term })); }, [at.year, at.term]);

  const Title = step === 'years' ? 'h1' : 'p';        // كل خطوة ليها h1 واحد بس
  const list = keep.term ? subjectsIn(keep.year, keep.term) : [];

  return (
    <div className="journey" ref={root} data-step={step} data-fresh="">
      <div className="stage">
        <canvas className="papers" aria-hidden="true" />

        <header className="opening">
          <Title className="title">شرح منهج علوم إدارية <span className="seven">في 7 أيام</span></Title>
          <p>اختار فرقتك وترمك، وهتلاقي كل مادة كتاب مستنيك: شرح وملخص وفيديو وامتحان.</p>
          <button className="btn" type="button" onClick={() => stage.current.toYears()}>اختار فرقتك</button>
          <span className="resume">{saved.term && subjectsIn(saved.year, saved.term).length > 0 && <Link href={placeHref(saved)} scroll={false}>كمّل من {yearTitle(saved.year)}، {termTitle(saved.term)}</Link>}</span>
        </header>

        <p className="caption" aria-hidden="true">كل ورقة بترجع مكانها</p>

        <section className="scene years" aria-labelledby="q-year">
          <h2 id="q-year">إنت في سنة كام؟</h2>
          <div className="rack">
            <ul className="volumes">{YEARS.map((y) => <Volume key={y.n} y={y} />)}</ul>
            <span className="plank" aria-hidden="true" />
          </div>
        </section>

        {keep.year && (
          <section className="scene terms" aria-labelledby="q-term">
            <Trail year={keep.year} />
            <h1 id="q-term" tabIndex={-1}>الترم الأول ولا التاني؟</h1>
            <ul className="spread" style={clothVars(YEARS.find((y) => y.n === keep.year))}>{TERMS.map((t) => <Leaf key={t.n} year={keep.year} t={t} />)}</ul>
          </section>
        )}

        {keep.term && (
          <section className="scene subjects shelf" aria-labelledby="q-subject">
            <Trail year={keep.year} term={keep.term} />
            {list.length ? <>
              <h1 id="q-subject" tabIndex={-1}>تبدأ بإيه النهارده؟</h1>
              <ul className="books" style={{ '--n': list.length }}>
                {list.map((s) => (
                  <li key={s.id}>
                    <Link className="book" href={`/${s.id}/`} style={clothVars(s)} data-book={s.id}
                      onClick={(e) => { if (plain(e)) { e.preventDefault(); openBook(e.currentTarget, s.id, () => router.push(`/${s.id}/`)); } }}>
                      <span className="page" aria-hidden="true">
                        {s.ready ? <>{s.chapters && <span>{chaptersText(s.chapters.length)}</span>}{hasExam(s) && <span>{questionsText(s.questions.length)}</span>}</> : 'لسه بتتجهز'}
                      </span>
                      <span className="cover">
                        <h2>{s.title}</h2>
                        <Motif name={s.motif} />
                        <span className="state">{stateLine(s, progress[s.id])}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </> : <>
              <h1 id="q-subject" tabIndex={-1}>ورق الترم ده لسه بيتجمع</h1>
              <div className="waiting">
                <p>مواد {yearTitle(keep.year)}، {termTitle(keep.term)} هتنزل هنا أول ما تجهز.</p>
                <Link className="btn quiet" href={placeHref({ year: keep.year })} scroll={false}>ارجع للترمين</Link>
              </div>
            </>}
          </section>
        )}
      </div>
    </div>
  );
}
