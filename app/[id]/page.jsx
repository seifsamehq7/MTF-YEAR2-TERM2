import Subject from '@/components/Subject';
import { SUBJECTS, getSubject } from '@/data';

export const dynamicParams = false;
export const generateStaticParams = () => SUBJECTS.map(({ id }) => ({ id }));
export async function generateMetadata({ params }) { return { title: getSubject((await params).id).title }; }
export default async function Page({ params }) { return <Subject id={(await params).id} />; }
