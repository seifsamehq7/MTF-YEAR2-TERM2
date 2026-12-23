import Library from '@/components/Library';

/* المشهد هنا في الـlayout، فبيفضل شغال وإنت بتتنقل بين الفرقة والترم والمواد. الصفحات نفسها عنوان بس */
export default function LibraryLayout({ children }) { return <><Library />{children}</>; }
