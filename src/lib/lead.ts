import type { CityKey, ExperienceKey, FormatKey, Locale, ProjectKey, SiteConfig } from '@/config/types';
import { formatMoney } from './format';

export interface Answers {
  project: ProjectKey | null;
  task: string;
  experience: ExperienceKey | null;
  format: FormatKey | null;
  city: CityKey | null;
  name: string;
}

export const emptyAnswers: Answers = {
  project: null,
  task: '',
  experience: null,
  format: null,
  city: null,
  name: '',
};

export const projectKeys: ProjectKey[] = ['site', 'service', 'agent', 'unknown'];
export const experienceKeys: ExperienceKey[] = ['first', 'tried', 'regular'];
export const formatKeys: FormatKey[] = ['online', 'offline', 'discuss'];
export const TOTAL_STEPS = 5;

export type LeadError = 'choose' | 'city' | 'name' | 'message';

export function withFormat(answers: Answers, format: FormatKey): Answers {
  if (answers.format === format) return answers;
  return { ...answers, format, city: null };
}

export function priceFor(format: FormatKey | null, config: SiteConfig): number | null {
  if (format !== 'online' && format !== 'offline') return null;
  const price = config.prices[format];
  return Number.isFinite(price) && price > 0 ? price : null;
}

export function validateStep(step: number, a: Answers): LeadError | null {
  switch (step) {
    case 1:
      return a.project ? null : 'choose';
    case 3:
      return a.experience ? null : 'choose';
    case 4:
      if (!a.format) return 'choose';
      return a.format === 'offline' && !a.city ? 'city' : null;
    case 5:
      return cleanText(a.name) ? null : 'name';
    default:
      return null;
  }
}

/** Убирает пустые строки и крайние пробелы, сам текст не меняет. */
export function cleanText(value: string): string {
  return value
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

export function buildMessage(a: Answers, locale: Locale, config: SiteConfig): string {
  const t = config.content[locale].form;
  const m = t.message;
  const price = priceFor(a.format, config);
  const rows: [string, string][] = [
    [m.name, cleanText(a.name).replace(/\n/g, ' ')],
    [m.project, a.project ? m.projectValues[a.project] : ''],
    [m.task, cleanText(a.task)],
    [m.experience, a.experience ? t.experience.options[a.experience] : ''],
    [m.format, a.format ? t.format.options[a.format] : ''],
    [m.city, a.format === 'offline' && a.city ? t.format.cities[a.city] : ''],
    [m.price, price ? formatMoney(price, config.currency, ' ') : ''],
  ];
  return [m.greeting, ...rows.filter(([, v]) => v).map(([k, v]) => `${k} — ${v}`)]
    .filter(Boolean)
    .join('\n');
}

export function normalizePhone(value: string | null | undefined): string | null {
  const digits = (value ?? '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15 ? digits : null;
}

function wellFormed(value: string): string {
  return value.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1�');
}

export function buildWhatsAppUrl(phone: string | null | undefined, message: string): string | null {
  const digits = normalizePhone(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(wellFormed(message))}`;
}
