import { locales, type ImageAsset, type Locale, type SiteConfig, type SiteMode } from '@/config/types';

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export function formatMoney(amount: number, currency: string, space = ' '): string {
  const digits = String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, space);
  return `${digits}${space}${currency}`;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export function hasText(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Принимает только локальные WebP/AVIF с заданными размерами. */
export function usableImage(image: ImageAsset | null | undefined): ImageAsset | null {
  if (!image || !hasText(image.src)) return null;
  if (!/^\/[^/].*\.(webp|avif)$/i.test(image.src)) return null;
  if (!(image.width > 0 && image.height > 0)) return null;
  return image;
}

export function safeUrl(url: string | null | undefined): string | null {
  if (!hasText(url)) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

export function hostOf(url: string): string {
  return new URL(url).host.replace(/^www\./, '');
}

export function resolveMode(env: { SITE_MODE?: string; NODE_ENV?: string }): SiteMode {
  if (env.SITE_MODE === 'preview' || env.SITE_MODE === 'public') return env.SITE_MODE;
  return env.NODE_ENV === 'production' ? 'public' : 'preview';
}

export function isGuaranteeVisible(config: SiteConfig, mode: SiteMode): boolean {
  return mode === 'preview' || config.guarantee.approved === true;
}

/** Неподтверждённый текст гарантии не попадает даже в клиентский код страницы. */
export function publicConfig(config: SiteConfig, mode: SiteMode): SiteConfig {
  if (isGuaranteeVisible(config, mode)) return config;
  const content = { ...config.content };
  for (const l of locales) {
    content[l] = { ...content[l], guarantee: { ...content[l].guarantee, text: '', previewNote: '' } };
  }
  return { ...config, content };
}

/** Неразрывные пробелы внутри чисел и перед знаком валюты. */
export function typograph(text: string): string {
  return text
    .replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0')
    .replace(/(\d) (?=[₸а-яёәғқңөұүһі])/gi, '$1\u00a0')
    .replace(/(^|[\s(«])([а-яёәғқңөұүһі]{1,2}) /gi, '$1$2\u00a0')
    .replace(/ —/g, '\u00a0—');
}
