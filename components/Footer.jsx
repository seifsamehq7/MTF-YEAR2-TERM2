'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { readPlace } from '@/data/library';
import { contact } from '@/data/contact.mjs';

const CHAT = contact.whatsapp;
const Name = () => <bdi dir="ltr">{contact.name}</bdi>;
const Logo = ({ d }) => <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
const SOCIAL = [
  ['إنستجرام', contact.instagram, 'M176,24H80A56.06,56.06,0,0,0,24,80v96a56.06,56.06,0,0,0,56,56h96a56.06,56.06,0,0,0,56-56V80A56.06,56.06,0,0,0,176,24ZM128,176a48,48,0,1,1,48-48A48.05,48.05,0,0,1,128,176Zm60-96a12,12,0,1,1,12-12A12,12,0,0,1,188,80Zm-28,48a32,32,0,1,1-32-32A32,32,0,0,1,160,128Z'],
  ['تيك توك', contact.tiktok, 'M232,80v40a8,8,0,0,1-8,8,103.25,103.25,0,0,1-48-11.71V156a76,76,0,0,1-152,0c0-36.9,26.91-69.52,62.6-75.88A8,8,0,0,1,96,88v42.69a8,8,0,0,1-4.57,7.23A20,20,0,1,0,120,156V24a8,8,0,0,1,8-8h40a8,8,0,0,1,8,8,48.05,48.05,0,0,0,48,48A8,8,0,0,1,232,80Z']
];
const Social = () => SOCIAL.map(([name, href, d]) => <a key={href} href={href} target="_blank" rel="noopener"><Logo d={d} />{name}</a>);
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
      <nav aria-label="للتواصل"><a href={CHAT} target="_blank" rel="noopener"><Bubble />واتساب</a><Social /></nav>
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
            <span><bdi dir="ltr">{contact.phone}</bdi> (واتساب فقط)</span>
          </div>
          <div className="reach social">
            <p>تابعني</p>
            <Social />
            <bdi dir="ltr">{contact.user}</bdi>
          </div>
        </div>
      </div>
    </footer>
  );
}
