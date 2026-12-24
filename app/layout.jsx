import '@fontsource-variable/archivo/wdth.css';
import './globals.css';
import { site } from '../lib/site';

export const metadata = {
  title: `${site.name}, 3D animator`,
  description: site.intro,
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5cd30' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white font-sans text-[17px] leading-relaxed text-ink">{children}</body>
    </html>
  );
}
