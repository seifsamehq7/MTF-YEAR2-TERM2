'use client';
import { useState, useSyncExternalStore } from 'react';
import { clipSrc, clipPoster } from '@/data/videos';
import { fileAt } from '@/lib/base';

/* فيديوهاتنا من R2: فيديو لكل فصل، ولما واحد يخلص اللي بعده بيشتغل لوحده */
const watchOnline = (f) => { addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export default function Clips({ id, clips, subject }) {
  const online = useSyncExternalStore(watchOnline, () => navigator.onLine, () => true);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [broken, setBroken] = useState(false);
  const now = clips[at], minutes = Math.round(clips.reduce((t, c) => t + c.sec, 0) / 60);
  const play = (i) => { setBroken(false); setAt(i); setPlaying(true); };

  return (
    <section aria-label="فيديوهات الشرح">
      {!online || broken ? (
        <div className="video off"><p>{online ? 'الفيديو ده مش راضي يفتح دلوقتي. جرّب كمان شوية.' : 'الفيديو محتاج نت. الكتاب والملخص والامتحان بيشتغلوا من غيره.'}</p></div>
      ) : playing ? (
        <div className="video">
          <video key={at} src={clipSrc(id, at)} poster={fileAt(clipPoster(id, at))} title={`${subject}: ${now.title}`} controls autoPlay playsInline preload="metadata"
            onError={() => setBroken(true)} onEnded={() => { if (at + 1 < clips.length) play(at + 1); }} />
        </div>
      ) : (
        <button className="video clip" type="button" onClick={() => play(at)} aria-label={`شغّل ${now.title}`}>
          <span className="thumb" style={{ backgroundImage: `url(${fileAt(clipPoster(id, at))})` }} />
          <span className="play"><span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg></span></span>
        </button>
      )}
      <p className="credit">شرح الموقع: {clips.length} فيديو، {minutes} دقيقة. فيديو لكل فصل.</p>
      <ol className="lessons many">
        {clips.map((c, i) => (
          <li key={c.title}>
            <button type="button" aria-current={i === at ? 'true' : undefined} disabled={!online} onClick={() => play(i)}>
              <span>{i + 1}. {c.title}</span><span className="len">{clock(c.sec)}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
