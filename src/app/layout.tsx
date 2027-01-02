import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import StudioBand from '@/components/studio/StudioBand';

const grotesk = localFont({
  src: './fonts/geist-sans.woff2',
  variable: '--font-grotesk',
  display: 'swap',
});

const geistMono = localFont({
  src: './fonts/geist-mono.woff2',
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://atlas.navrine.com'),
  title: 'Navrine Atlas | Visual Culture & Creative Intelligence',
  description:
    'Navrine Atlas is a visual culture catalog for discovering trends, aesthetics, design concepts, creative taste, photography styles, viral signals, color palettes, AI prompts, assets, and brand inspiration.',
  openGraph: {
    title: 'Navrine Atlas',
    description:
      'The visual culture catalog for trends, aesthetics, design concepts, and creative direction.',
    url: 'https://atlas.navrine.com',
    siteName: 'Navrine Atlas',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Navrine Atlas',
    description: 'Read the signals. Build the taste. Design the future.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${grotesk.variable} ${geistMono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <div id="root">
          <Header />
          <main>{children}</main>
          <StudioBand />
          <Footer />
        </div>
      </body>
    </html>
  );
}
