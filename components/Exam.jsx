'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Bar from './Bar';
import { clothVars, getSubject, hasExam } from '@/data';
import { getProgress, saveProgress } from '@/lib/progress';
import { draw, loadRun, readMode, saveRun } from '@/lib/exam';
import { shuffle, toNumber } from '@/lib/text';

const TF = ['صح', 'غلط'];
/* «غير ذلك» زي امتحان الدكتور: بيفضل آخر اختيار والباقي يتلخبط */
const LAST = /^(غير ذلك|جميع ما سبق|لا شيء مما سبق)$/;
const mix = (options) => { const i = options.map((_, k) => k); const end = i.filter((k) => LAST.test(options[k])); return shuffle(i.filter((k) => !end.includes(k))).concat(end); };
const prepare = (questions) => shuffle(questions).map((q) => ({
  ...q,
  texts: q.type === 'tf' ? TF : q.options,
  order: q.type === 'num' ? [] : q.type === 'tf' ? [0, 1] : mix(q.options),
  right: q.type === 'tf' ? (q.answer ? 0 : 1) : q.answer
}));
const rightText = (q) => (q.type === 'num' ? `${q.answer.toLocaleString('en')}${q.unit ? ` ${q.unit}` : ''}` : q.texts[q.right]);

function Table({ data }) {
  return (
    <div className="tbl"><table>
      <thead><tr>{data.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{data.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

function Question({ q, onJudge, judged, from }) {
  const [picked, setPicked] = useState(null);
  const [text, setText] = useState('');
  const [bad, setBad] = useState(false);
  const head = useRef(null);
  useEffect(() => { head.current.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); }, []);

  return (
    <div className="q">
      <p className="from">{from}</p>
      <h2 tabIndex={-1} ref={head}>{q.q}</h2>
      {q.table && <Table data={q.table} />}
      {q.type === 'num' ? (
        <form className="num" onSubmit={(e) => {
          e.preventDefault();
          const v = toNumber(text);
          if (Number.isNaN(v)) { setBad(true); setText(''); return; }
          onJudge(Math.abs(v - q.answer) <= (q.tol ?? 0.01));
        }}>
          <input inputMode="decimal" autoComplete="off" aria-label="إجابتك بالأرقام" disabled={judged} value={text} onChange={(e) => setText(e.target.value)}
            placeholder={bad ? 'اكتب رقم بس' : q.unit ? `الإجابة بالـ${q.unit}` : 'اكتب الرقم'} />
          <button className="btn" disabled={judged}>تأكيد</button>
        </form>
      ) : (
        <div className="opts">
          {q.order.map((i) => (
            <button key={i} type="button" disabled={judged} className={`opt${judged && i === q.right ? ' right' : judged && i === picked ? ' wrong' : ''}`}
              onClick={() => { setPicked(i); onJudge(i === q.right); }}>
              <i aria-hidden="true" /><span>{q.texts[i]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Result({ s, log, mode, onRetry, onAgain }) {
  const right = log.filter((l) => l.ok).length, wrong = log.filter((l) => !l.ok), pct = Math.round((right / log.length) * 100);
  const by = new Map();
  log.forEach(({ q, ok }) => { const b = by.get(q.ch) || { n: 0, ok: 0 }; b.n++; if (ok) b.ok++; by.set(q.ch, b); });
  const rows = [...by].map(([ch, b]) => ({ ch, ...b, r: b.ok / b.n })).sort((a, b) => a.r - b.r || a.ch - b.ch);
  const title = (ch) => s.chapters[ch - 1].title;
  const line = !wrong.length ? `ولا غلطة. ${mode ? 'كمّل كده.' : 'إنت جاهز للمادة دي.'}` : rows[0].r < 0.7 ? `ابدأ مراجعتك من: ${title(rows[0].ch)}` : 'راجع الغلطات اللي تحت وإنت جاهز.';
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); }, []);

  return (
    <div className="result">
      <p className="score">{pct}%</p>
      <h1>{right} صح من {log.length}. {line}</h1>
      <div className="go">
        {wrong.length > 0 && <button className="btn" type="button" onClick={() => onRetry(wrong.map((l) => l.q))}>حل الغلطات تاني</button>}
        <button className="btn quiet" type="button" onClick={onAgain}>{mode ? 'أعد الأسئلة دي' : 'امتحان جديد'}</button>
      </div>
      <section className="byc"><h2>درجتك في كل فصل</h2>
        <ul>{rows.map((r) => <li key={r.ch}><span>{title(r.ch)}</span><span>{r.ok} من {r.n}</span><div className="meter"><i style={{ transform: `scaleX(${r.r})` }} /></div></li>)}</ul>
      </section>
      {wrong.length > 0 && (
        <section className="byc wrongs"><h2>الغلطات</h2>
          <ul>{wrong.map(({ q }, i) => <li key={i}><b>{q.q}</b><p>الصح: {rightText(q)}</p>{q.why && <p>{q.why}</p>}</li>)}</ul>
        </section>
      )}
    </div>
  );
}

export default function Exam({ id }) {
  const s = getSubject(id);
  const [mode, setMode] = useState('');
  const [run, setRun] = useState(null);           // { list, partial, key }
  const [i, setI] = useState(0);
  const [log, setLog] = useState([]);
  const [done, setDone] = useState(false);
  const next = useRef(null);
  const start = (questions, partial) => { setRun({ list: prepare(questions), partial, key: Date.now() }); setI(0); setLog([]); setDone(false); };
  // الترتيب العشوائي بيتعمل على الجهاز بس
  useEffect(() => {
    if (!hasExam(s)) return;
    const m = readMode(s), old = loadRun(s, id, m);
    setMode(m);
    if (old) { setRun({ list: old.list, partial: old.partial, key: old.key }); setLog(old.log.map((ok, k) => ({ q: old.list[k], ok }))); setI(Math.min(old.log.length, old.list.length - 1)); setDone(false); }
    else start(draw(s, m), Boolean(m));
  }, [s, id]);
  useEffect(() => { if (run && !done && log.length) saveRun(id, mode, { ...run, log: log.map((l) => l.ok) }); }, [id, mode, run, log, done]);

  const judged = log.length > i;
  useEffect(() => {
    if (!judged || !next.current) return;
    next.current.focus({ preventScroll: true });
    next.current.scrollIntoView({ block: 'nearest', behavior: document.documentElement.classList.contains('still') ? 'instant' : 'smooth' });
  }, [judged]);

  if (!hasExam(s)) return <div className="ex"><Bar href={`/${id}/`} label="ارجع للمادة" /><p>امتحان المادة لسه بيتجهز.</p></div>;
  if (!run) return <div className="ex"><Bar href={`/${id}/`} label="ارجع للمادة" /></div>;

  const n = run.list.length, q = run.list[i], last = i === n - 1;
  const finish = () => {
    const pct = Math.round((log.filter((l) => l.ok).length / n) * 100);
    if (!run.partial) saveProgress(id, { best: Math.max(pct, getProgress(id).best || 0), lastScore: pct });
    saveRun(id, mode, null);
    setDone(true);
  };

  return (
    <div className="ex" style={clothVars(s)}>
      <Bar href={`/${id}/`} label="ارجع للمادة">{!done && <span>{i + 1} من {n}</span>}</Bar>
      {done ? (
        <Result s={s} log={log} mode={mode} onRetry={(qs) => start(qs, true)} onAgain={() => start(draw(s, mode), Boolean(mode))} />
      ) : (
        <>
          <div className="meter" role="progressbar" aria-label="تقدمك في الامتحان" aria-valuemin={0} aria-valuemax={n} aria-valuenow={log.length}><i style={{ transform: `scaleX(${log.length / n})` }} /></div>
          <Question key={`${run.key}-${i}`} q={q} judged={judged} from={s.chapters[q.ch - 1].title} onJudge={(ok) => setLog((l) => (l.length > i ? l : [...l, { q, ok }]))} />
          <div aria-live="polite">
            {judged && <>
              <div className={`why ${log[i].ok ? 'ok' : 'no'}`}><b>{log[i].ok ? 'إجابة صح' : `الإجابة الصح: ${rightText(q)}`}</b>{q.why}</div>
              <div className="go"><button className="btn" type="button" ref={next} onClick={() => (last ? finish() : setI(i + 1))}>{last ? 'شوف النتيجة' : 'السؤال اللي بعده'}</button></div>
            </>}
          </div>
        </>
      )}
    </div>
  );
}
