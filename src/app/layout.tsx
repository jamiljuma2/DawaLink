import type { Metadata } from 'next';
import './globals.css';
import './hero-responsive.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'DawaLink | Find Medicine and Healthcare in Kenya',
  description: 'Search medicine availability reported by participating healthcare facilities across Kenya. Check updates and contact providers before travelling.',
  icons: { icon: '/dawalink-mark.png', apple: '/dawalink-mark.png' },
  openGraph: {
    title: 'DawaLink | Find Medicine and Healthcare in Kenya',
    description: 'Search medicine availability reported by participating healthcare facilities across Kenya.',
    siteName: 'DawaLink',
    locale: 'en_KE',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'DawaLink | Find Medicine and Healthcare in Kenya' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
