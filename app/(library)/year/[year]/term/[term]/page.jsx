import { TERMS, YEARS, termTitle, yearTitle } from '@/data/library';

export const dynamicParams = false;
export const generateStaticParams = () => YEARS.flatMap((y) => TERMS.map((t) => ({ year: String(y.n), term: String(t.n) })));
export async function generateMetadata({ params }) {
  const { year, term } = await params;
  return { title: `مواد ${yearTitle(Number(year))}، ${termTitle(Number(term))}` };
}
export default function Page() { return null; }
