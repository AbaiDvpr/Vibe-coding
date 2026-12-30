import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Landing } from '@/components/Landing';
import { siteConfig } from '@/config/site';
import { isLocale, publicConfig, resolveMode, safeUrl } from '@/lib/format';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { title, description } = siteConfig.content[locale].meta;
  const base = safeUrl(process.env.SITE_URL) ?? safeUrl(siteConfig.siteUrl) ?? 'http://localhost:3000';
  const { htmlLang, defaultLocale } = siteConfig;
  return {
    metadataBase: new URL(base),
    title,
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: { [htmlLang.ru]: '/ru', [htmlLang.kz]: '/kz', 'x-default': `/${defaultLocale}` },
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: `/${locale}`,
      locale: locale === 'ru' ? 'ru_RU' : 'kk_KZ',
    },
    icons: { icon: '/icon.svg' },
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const mode = resolveMode({ SITE_MODE: process.env.SITE_MODE, NODE_ENV: process.env.NODE_ENV });
  return <Landing config={publicConfig(siteConfig, mode)} mode={mode} initialLocale={locale} />;
}
