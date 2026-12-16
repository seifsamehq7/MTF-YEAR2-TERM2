import Exam from '@/components/Exam';
import { SUBJECTS, getSubject } from '@/data';

export const dynamicParams = false;
export const generateStaticParams = () => SUBJECTS.map(({ id }) => ({ id }));
export async function generateMetadata({ params }) { return { title: `امتحان ${getSubject((await params).id).title}` }; }
export default async function Page({ params }) { return <Exam id={(await params).id} />; }
