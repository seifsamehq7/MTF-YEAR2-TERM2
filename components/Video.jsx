'use client';
import { useState, useSyncExternalStore } from 'react';

/* الحاجة الوحيدة في الموقع اللي محتاجة نت */
const watchOnline = (f) => { addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; };

export default function Video({ video, lessons, subject }) {
  const online = useSyncExternalStore(watchOnline, () => navigator.onLine, () => true);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const now = lessons[at];

  return (
    <section aria-label="فيديو الشرح">
      {!online ? (
        <div className="video off"><p>الفيديو محتاج نت. الكتاب والملخص والامتحان بيشتغلوا من غيره.</p></div>
      ) : playing ? (
        <div className="video">
          <iframe key={now.id} src={`https://www.youtube-nocookie.com/embed/${now.id}?autoplay=1&rel=0&list=${video.playlist}`} title={`${subject}: ${now.title}`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
        </div>
      ) : (
        <button className="video" type="button" onClick={() => setPlaying(true)} aria-label={`شغّل ${now.title}`}>
          <span className="thumb" style={{ backgroundImage: `url(https://i.ytimg.com/vi/${now.id}/hqdefault.jpg)` }} />
          <span className="play"><span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg></span></span>
        </button>
      )}
      <p className="credit">شرح قناة {video.channel}، {video.length}. <a href={`https://www.youtube.com/watch?v=${now.id}&list=${video.playlist}`} target="_blank" rel="noopener">افتحه على يوتيوب</a></p>
      <ol className="lessons">
        {lessons.map((l, i) => (
          <li key={l.id}>
            <button type="button" aria-current={i === at ? 'true' : undefined} disabled={!online} onClick={() => { setAt(i); setPlaying(true); }}>
              <span>{l.title}</span><span className="len">{l.length}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
