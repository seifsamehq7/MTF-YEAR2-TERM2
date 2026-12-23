import { YEARS, yearTitle } from '@/data/library';

export const dynamicParams = false;
export const generateStaticParams = () => YEARS.map(({ n }) => ({ year: String(n) }));
export async function generateMetadata({ params }) { return { title: yearTitle(Number((await params).year)) }; }
export default function Page() { return null; }
