import type { Viewport } from 'next';
import { Onest } from 'next/font/google';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import { locales } from '@/config/types';
import { isLocale } from '@/lib/format';
import '../globals.css';

const onest = Onest({
  subsets: ['cyrillic', 'cyrillic-ext', 'latin', 'latin-ext'],
  variable: '--font-onest',
  fallback: ['Arial', 'sans-serif'],
  display: 'swap',
});

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  colorScheme: 'dark',
  viewportFit: 'cover',
};

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={siteConfig.htmlLang[locale]} className={onest.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
