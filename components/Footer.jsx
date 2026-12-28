'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { readPlace } from '@/data/library';

const CHAT = 'https://wa.me/201003533554';
const Name = () => <bdi dir="ltr">Seif Sameh</bdi>;
const Bubble = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 8 19.3z" /><path d="M9 8.6c-.3 3.2 3.2 6.700 6.400 6.400l.9-1.700-2-1.200-1 .8c-1-.4-1.800-1.200-2.200-2.200l.8-1-1.200-2z" />
  </svg>
);

/* آخر الموقع: صفحة الإهداء. جوه صفحات المواد والامتحان بتبقى سطر واحد هادي */
export default function Footer() {
  const path = usePathname(), library = path === '/' || Boolean(readPlace(path).year), box = useRef(null);
  useEffect(() => {
    if (!library) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { box.current?.classList.add('in'); io.disconnect(); } }, { threshold: .25 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [library]);

  if (!library) return (
    <footer className="gift-line">
      <p>هدية من <Name /> لأي طالب في منهج تجارة أو علوم إدارية أو نظم معلومات، أو أي منهج مشابه.</p>
      <p>وأنا غير مسؤول عن الاختلافات بين المقررات العامة وشرح الدكتور.</p>
      <a href={CHAT} target="_blank" rel="noopener"><Bubble />واتساب</a>
    </footer>
  );
  return (
    <footer className="gift" ref={box}>
      <div className="dedication">
        <span className="under u2" aria-hidden="true" /><span className="under" aria-hidden="true" />
        <div className="top">
          <span className="ribbon" aria-hidden="true" />
          <h2>إهداء</h2>
          <p className="words">الموقع ده هدية من <strong><Name /></strong> لأي طالب في منهج تجارة أو علوم إدارية أو نظم معلومات، أو أي منهج مشابه.</p>
          <p className="note">وأنا غير مسؤول عن الاختلافات بين المقررات العامة وشرح الدكتور.</p>
          <div className="reach">
            <p>للتواصل</p>
            <a className="btn" href={CHAT} target="_blank" rel="noopener"><Bubble />كلمني على واتساب</a>
            <span><bdi dir="ltr">+20 100 353 3554</bdi> (واتساب فقط)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
