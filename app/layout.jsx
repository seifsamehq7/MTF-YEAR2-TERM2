import '@fontsource/alexandria/arabic-300.css';
import '@fontsource/alexandria/arabic-500.css';
import '@fontsource/alexandria/arabic-700.css';
import '@fontsource/alexandria/latin-300.css';
import '@fontsource/alexandria/latin-500.css';
import '@fontsource/alexandria/latin-700.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/latin-400.css';
import '@fontsource/ibm-plex-sans-arabic/latin-600.css';
import './globals.css';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'شرح منهج علوم إدارية في 7 أيام',
  description: 'اختار فرقتك وترمك، وذاكر كل مادة من كتاب كامل وملخص وفيديو شرح وامتحان.'
};
export const viewport = { themeColor: '#221d18' };

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">روح للمحتوى</a>
        <div className="lamp" aria-hidden="true" />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
