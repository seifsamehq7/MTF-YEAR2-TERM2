'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { plain } from './Bar';
import Motif from './Motif';
import { SUBJECTS, clothVars, hasExam } from '@/data';
import { arrived, openBook } from '@/lib/book';
import { mountHero } from '@/lib/hero';
import { useProgress } from '@/lib/progress';
import { chaptersText, questionsText } from '@/lib/text';

function stateLine(s, p) {
  if (p?.best != null) return `أحسن درجة: ${p.best}%`;
  if (p?.opened) return 'بدأت فيها';
  return s.ready ? 'لسه ما بدأتش' : 'الفيديو جاهز';
}

export default function Home() {
  const journey = useRef(null), stage = useRef(null), canvas = useRef(null);
  const opening = useRef(null), caption = useRef(null), shelf = useRef(null), hero = useRef(null);
  const progress = useProgress(), router = useRouter();

  useEffect(() => {
    let back = false;
    try { back = sessionStorage.getItem('shelf') === '1'; sessionStorage.removeItem('shelf'); } catch { /* عادي */ }
    hero.current = mountHero(
      { journey: journey.current, stage: stage.current, canvas: canvas.current, opening: opening.current, caption: caption.current, shelf: shelf.current },
      SUBJECTS, back
    );
    const leave = arrived('shelf', shelf.current);
    return () => { leave(); hero.current.destroy(); };
  }, []);

  return (
    <div className="journey" ref={journey}>
      <div className="stage" ref={stage}>
        <canvas className="papers" ref={canvas} aria-hidden="true" />

        <header className="opening" ref={opening}>
          <h1>شرح منهج علوم إدارية <span className="seven">في 7 أيام</span></h1>
          <p>الملازم كلها بقت خمس كتب. لكل كتاب فيديو وملخص وامتحان.</p>
          <button className="btn" type="button" onClick={() => hero.current.toShelf()}>افتح المواد</button>
        </header>

        <p className="caption" ref={caption} aria-hidden="true">كل ورقة بترجع مكانها</p>

        <div className="shelf" ref={shelf}>
          <h2>تبدأ بإيه النهارده؟</h2>
          <ul className="books">
            {SUBJECTS.map((s) => (
              <li key={s.id}>
                <Link className="book" href={`/${s.id}/`} style={clothVars(s)} data-book={s.id}
                  onClick={(e) => { if (plain(e)) { e.preventDefault(); openBook(e.currentTarget, s.id, () => router.push(`/${s.id}/`)); } }}>
                  <span className="page" aria-hidden="true">
                    {s.ready ? <>{s.chapters && <span>{chaptersText(s.chapters.length)}</span>}{hasExam(s) && <span>{questionsText(s.questions.length)}</span>}</> : `${s.lessons.length - 1} محاضرات ومراجعة`}
                  </span>
                  <span className="cover">
                    <h3>{s.title}</h3>
                    <Motif name={s.motif} />
                    <span className="state">{stateLine(s, progress[s.id])}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
