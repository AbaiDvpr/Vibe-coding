'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import type { DemoKey, Dictionary, Locale, PaidFormatKey, SiteConfig, SiteMode } from '@/config/types';
import { isLocale } from '@/lib/format';
import { emptyAnswers, validateStep, withFormat, type Answers } from '@/lib/lead';

export interface Draft {
  step: number;
  answers: Answers;
  /** Ручная правка сообщения; действует, пока исходный текст не изменился. */
  edited: { base: string; text: string } | null;
}

interface SiteContextValue {
  config: SiteConfig;
  mode: SiteMode;
  locale: Locale;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
  demo: DemoKey;
  setDemo: (demo: DemoKey) => void;
  dialogOpen: boolean;
  openLead: (trigger: HTMLElement | null, format?: PaidFormatKey) => void;
  closeLead: () => void;
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface Anchor {
  id: string;
  ratio: number;
  offset: number;
}

function captureAnchor(): Anchor | null {
  if (window.scrollY < 8) return null;
  const probe = Math.min(window.innerHeight * 0.3, 240);
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'));
  const current = sections.find((s) => s.getBoundingClientRect().bottom > probe) ?? sections.at(-1);
  if (!current) return null;
  const rect = current.getBoundingClientRect();
  return { id: current.id, ratio: rect.height ? -rect.top / rect.height : 0, offset: rect.top };
}

function restoreAnchor(anchor: Anchor | null) {
  if (!anchor) return;
  const el = document.getElementById(anchor.id);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const delta = anchor.offset >= 0 ? rect.top - anchor.offset : rect.top + anchor.ratio * rect.height;
  window.scrollTo({ top: window.scrollY + delta, behavior: 'instant' });
}

function localeFromPath(): Locale | null {
  const seg = window.location.pathname.split('/')[1];
  return isLocale(seg) ? seg : null;
}

export function SiteProvider({
  config,
  mode,
  initialLocale,
  children,
}: {
  config: SiteConfig;
  mode: SiteMode;
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [demo, setDemo] = useState<DemoKey>('business');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({ step: 1, answers: emptyAnswers, edited: null });
  const triggerRef = useRef<HTMLElement | null>(null);
  const anchorRef = useRef<Anchor | null>(null);
  const localeRef = useRef(locale);

  const applyLocale = useCallback((next: Locale) => {
    if (next === localeRef.current) return;
    anchorRef.current = captureAnchor();
    localeRef.current = next;
    setLocaleState(next);
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === localeRef.current) return;
      window.history.pushState(null, '', `/${next}${window.location.search}${window.location.hash}`);
      applyLocale(next);
    },
    [applyLocale],
  );

  useEffect(() => {
    const sync = () => {
      const next = localeFromPath();
      if (next) applyLocale(next);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [applyLocale]);

  const t = config.content[locale];

  useIsoLayoutEffect(() => {
    restoreAnchor(anchorRef.current);
    anchorRef.current = null;
    document.documentElement.lang = config.htmlLang[locale];
  }, [locale, config]);

  useEffect(() => {
    const syncMeta = () => {
      if (document.title !== t.meta.title) document.title = t.meta.title;
      const set = (selector: string, attr: string, value: string) => {
        const el = document.head.querySelector(selector);
        if (el && el.getAttribute(attr) !== value) el.setAttribute(attr, value);
      };
      set('meta[name="description"]', 'content', t.meta.description);
      set('meta[property="og:title"]', 'content', t.meta.title);
      set('meta[property="og:description"]', 'content', t.meta.description);
      const canonical = document.head.querySelector('link[rel="canonical"]');
      const href = canonical?.getAttribute('href');
      if (href) set('link[rel="canonical"]', 'href', href.replace(/\/(ru|kz)\/?$/, `/${locale}`));
    };
    syncMeta();
    const observer = new MutationObserver(syncMeta);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [t, locale]);

  const openLead = useCallback((trigger: HTMLElement | null, format?: PaidFormatKey) => {
    triggerRef.current = trigger;
    if (format) {
      setDraft((d) => {
        const answers = withFormat(d.answers, format);
        return { ...d, answers, step: d.step > 4 && validateStep(4, answers) ? 4 : d.step };
      });
    }
    setDialogOpen(true);
  }, []);

  const closeLead = useCallback(() => {
    setDialogOpen(false);
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger) requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
  }, []);

  const value = useMemo(
    () => ({ config, mode, locale, t, setLocale, demo, setDemo, dialogOpen, openLead, closeLead, draft, setDraft }),
    [config, mode, locale, t, setLocale, demo, dialogOpen, openLead, closeLead, draft],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
