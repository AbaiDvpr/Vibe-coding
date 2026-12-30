export const locales = ['ru', 'kz'] as const;
export type Locale = (typeof locales)[number];
export type Localized<T = string> = Record<Locale, T>;

export type ProjectKey = 'site' | 'service' | 'agent' | 'unknown';
export type ExperienceKey = 'first' | 'tried' | 'regular';
export type PaidFormatKey = 'online' | 'offline';
export type FormatKey = PaidFormatKey | 'discuss';
export type CityKey = 'astana' | 'almaty';
export type DemoKey = 'business' | 'marketing' | 'idea';
export type SiteMode = 'preview' | 'public';

export interface ImageAsset {
  /** Путь внутри /public, только .webp или .avif */
  src: string;
  width: number;
  height: number;
  alt: Localized;
  /** CSS object-position, например "50% 20%" — держит глаза в кадре */
  focus?: string;
}

export interface CaseStudy {
  id: string;
  title: Localized;
  text: Localized;
  url: string;
  image: ImageAsset | null;
}

export interface ShortProject {
  id: string;
  title: Localized;
  text: Localized;
}

export interface PlanDay {
  title: string;
  text: string;
  result: string;
}

export interface Dictionary {
  meta: { title: string; description: string };
  common: {
    skipToContent: string;
    language: string;
    nav: string;
    newTab: string;
    toTop: string;
  };
  header: {
    name: string;
    projects: string;
    plan: string;
    pricing: string;
    cta: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    lead: string;
    cta: string;
    secondary: string;
    facts: string[];
    exampleLabel: string;
    exampleNext: string;
    exampleOpen: string;
  };
  demo: {
    title: string;
    tabsLabel: string;
    tabs: Record<DemoKey, { label: string; task: string; window: string }>;
    disclaimer: string;
    business: {
      order: string;
      toggle: string;
      total: string;
      excluded: string;
    };
    marketing: {
      label: string;
      initial: string;
      fallback: string;
      mockNav: string;
      mockText: string;
      mockCta: string;
      counter: string;
    };
    idea: {
      incoming: string;
      message: string;
      action: string;
      reset: string;
      empty: string;
      fields: { label: string; value: string }[];
      caption: string;
    };
    note: string;
    cta: string;
  };
  author: {
    title: string;
    lead: string;
    story: string;
    now: string;
    question: string;
  };
  projects: { title: string };
  plan: {
    title: string;
    note: string;
    day: string;
    duration: string;
    resultLabel: string;
    days: PlanDay[];
  };
  pricing: {
    title: string;
    terms: string;
    formats: Record<PaidFormatKey, { name: string; text: string; cta: string }>;
  };
  guarantee: {
    label: string;
    text: string;
    previewNote: string;
    ctaTitle: string;
    cta: string;
  };
  footer: { contact: string };
  form: {
    title: string;
    progress: string;
    back: string;
    next: string;
    skip: string;
    close: string;
    copy: string;
    copied: string;
    copyFailed: string;
    chooseAnswer: string;
    enterName: string;
    project: { q: string; options: Record<ProjectKey, string> };
    task: { q: string; placeholder: string; hint: string; optional: string };
    experience: { q: string; options: Record<ExperienceKey, string> };
    format: {
      q: string;
      options: Record<FormatKey, string>;
      cityQ: string;
      cities: Record<CityKey, string>;
      chooseCity: string;
    };
    name: {
      q: string;
      placeholder: string;
      summary: string;
      reset: string;
      emptyMessage: string;
      send: string;
      sendNote: string;
      notOpened: string;
      blockedTitle: string;
      blockedText: string;
      noNumberTitle: string;
      noNumberText: string;
      copyNumber: string;
    };
    message: {
      greeting: string;
      name: string;
      project: string;
      task: string;
      experience: string;
      format: string;
      city: string;
      price: string;
      projectValues: Record<ProjectKey, string>;
    };
  };
}

export interface SiteConfig {
  /** Публичный адрес сайта, например "https://example.kz". Нужен для canonical и hreflang. */
  siteUrl: string;
  defaultLocale: Locale;
  htmlLang: Localized<'ru' | 'kk'>;
  author: {
    /** Город автора. Пока пусто — нигде не выводится. */
    city: Localized;
  };
  heroPhoto: ImageAsset | null;
  contact: {
    /** Номер для показа на сайте */
    display: string;
    /** Номер для wa.me, только цифры. Пустая строка отключает переход в WhatsApp. */
    whatsapp: string;
  };
  prices: Record<PaidFormatKey, number>;
  currency: string;
  cities: CityKey[];
  minutesPerDay: number;
  guarantee: {
    /** true — только после того, как автор подтвердил критерии результата и порядок возврата. */
    approved: boolean;
  };
  cases: CaseStudy[];
  shortProjects: ShortProject[];
  demo: { orders: number[]; serviceMaxLength: number };
  form: { taskMaxLength: number; nameMaxLength: number; messageMaxLength: number };
  content: Localized<Dictionary>;
}
