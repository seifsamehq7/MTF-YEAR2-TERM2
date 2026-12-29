'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Bar, { Back } from './Bar';
import Motif from './Motif';
import Video from './Video';
import Clips from './Clips';
import { clothVars, getSubject, hasExam } from '@/data';
import { clipsOf } from '@/data/videos';
import { shelfHref, termTitle, yearTitle } from '@/data/library';
import { arrived } from '@/lib/book';
import { savePlace, saveProgress, useProgress } from '@/lib/progress';
import { examHref, SIZE } from '@/lib/exam';
import { questionsText } from '@/lib/text';
import { fileAt } from '@/lib/base';

function FileCard({ href, title, note }) {
  return href
    ? <a className="file" href={fileAt(href)} target="_blank" rel="noopener"><b>{title}</b><span>{note}</span></a>
    : <div className="file off"><b>{title}</b><span>لسه بيتجهز</span></div>;
}

export default function Subject({ id }) {
  const s = getSubject(id), p = useProgress()[id] || {}, exam = hasExam(s), clips = clipsOf(id);
  const big = exam && s.questions.length > SIZE;
  const sheet = useRef(null);
  useEffect(() => arrived('page', sheet.current, id), [id]);
  useEffect(() => savePlace(shelfHref(id)), [id]);
  useEffect(() => { if (s.ready) saveProgress(id, { opened: true }); }, [id, s.ready]);

  return (
    <div className="wrap sub" style={clothVars(s)}>
      <Bar href={shelfHref(id)} label={`مواد ${yearTitle(s.year)}، ${termTitle(s.term)}`} />
      <div className="openbook">
      <article className="sheet" ref={sheet}>
      <header className="head">
        <div><h1>{s.title}</h1><p>{s.intro || 'محتوى المادة لسه بيتجهز من ملفات المعهد.'}</p></div>
        <Motif name={s.motif} />
      </header>

      <div className="parts">
        {clips ? <Clips id={id} clips={clips} subject={s.title} /> : s.video ? <Video video={s.video} lessons={s.lessons} subject={s.title} /> : <div className="file off"><b>فيديو الشرح</b><span>لسه بيتجهز</span></div>}
        <div className="files">
          <FileCard href={s.files?.full} title="الكتاب الكامل" note={s.files?.fullNote || 'PDF: المنهج كله بشرح مبسط'} />
          <FileCard href={s.files?.summary} title="الملخص" note={s.files?.summaryNote || 'PDF: لليلة الامتحان'} />
        </div>
      </div>

      <section className="test">
        <div>
          <h2>امتحان المادة</h2>
          <p>{!exam ? (s.ready ? 'أسئلة المادة لسه بتتجهز.' : 'هيتفتح بعد ما محتوى المادة يخلص.') : p.best != null ? `أحسن درجة ليك ${p.best}%. آخر مرة جبت ${p.lastScore}%.` : big ? `${questionsText(SIZE)} من كل الفصول، وكل إجابة معاها شرحها. كل مرة بتطلعلك أسئلة مختلفة.` : `${questionsText(s.questions.length)} على المنهج كله، وكل إجابة معاها شرحها.`}</p>
        </div>
        {exam && <div className="starts">
          <Link className="btn" href={examHref(id)}>{p.best != null ? 'امتحن تاني' : 'ابدأ الامتحان'}</Link>
          {big && <Link className="btn quiet" href={examHref(id, 'all')}>كل الأسئلة ({s.questions.length})</Link>}
        </div>}
      </section>

      {s.chapters?.length > 0 && (
        <section className="chapters">
          <h2>{s.chapterLabel || 'فصول المنهج'}</h2>
          <ol>{s.chapters.map((c, i) => <li key={c.title}><i>{i + 1}</i><div><h3>{c.title}</h3>{c.about && <p>{c.about}</p>}</div>{(exam || c.pdf) && <span className="chlinks">{c.pdf && <a className="drill" href={fileAt(c.pdf)} target="_blank" rel="noopener" aria-label={`ملف ${c.title} PDF`}>{s.chapterFile || 'ملف المحاضرة'}</a>}{exam && <Link className="drill" href={examHref(id, i + 1)} aria-label={`أسئلة فصل ${c.title}`}>أسئلة الفصل</Link>}</span>}</li>)}</ol>
        </section>
      )}

      <p className="shut"><Back href={shelfHref(id)}>اقفل الكتاب وارجع للمواد</Back></p>
      </article>
      </div>
    </div>
  );
}
