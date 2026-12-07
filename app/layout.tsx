import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import './globals.css';
import { BUSINESS_CONFIG } from '@/config/business';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppFloat } from '@/components/whatsapp/WhatsAppFloat';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#08264D',
};

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS_CONFIG.domain),
  title: {
    default: `${BUSINESS_CONFIG.name} | ${BUSINESS_CONFIG.tagline}`,
    template: `%s | ${BUSINESS_CONFIG.name}`,
  },
  description: BUSINESS_CONFIG.description,
  openGraph: {
    type: 'website',
    locale: 'es_EC',
    url: BUSINESS_CONFIG.domain,
    siteName: BUSINESS_CONFIG.name,
    title: `${BUSINESS_CONFIG.name} — ${BUSINESS_CONFIG.tagline}`,
    description: BUSINESS_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${jakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[#08264D]">
        <Suspense
          fallback={<div className="h-16 bg-white border-b border-slate-200" />}
        >
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
        <Suspense fallback={null}>
          <WhatsAppFloat />
        </Suspense>
      </body>
    </html>
  );
}

