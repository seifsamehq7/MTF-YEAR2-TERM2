'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { closeBook } from '@/lib/book';
import { readPlace } from '@/data/library';

/* ضغطة عادية بس: فتح في تبويب جديد يفضل شغال زي ما هو */
export const plain = (e) => !(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export function Back({ href, children, className = 'back' }) {
  const router = useRouter();
  return (
    <Link className={className} href={href} onClick={(e) => { if (readPlace(href).term && plain(e)) { e.preventDefault(); closeBook(() => router.push(href)); } }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      {children}
    </Link>
  );
}

export default function Bar({ href, label, children }) {
  return <nav className="bar" aria-label="تنقل"><Back href={href}>{label}</Back>{children}</nav>;
}
