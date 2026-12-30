'use client';

import { useEffect } from 'react';
import type { Locale, SiteConfig, SiteMode } from '@/config/types';
import { Author } from './Author';
import { Footer } from './Footer';
import { Guarantee } from './Guarantee';
import { Header } from './Header';
import { Hero } from './Hero';
import { LeadDialog } from './LeadDialog';
import { Plan } from './Plan';
import { Pricing } from './Pricing';
import { ProjectDemo } from './ProjectDemo';
import { Projects } from './Projects';
import { SiteProvider, useSite } from './SiteProvider';

function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const show = (el: HTMLElement) => {
      el.dataset.reveal = 'done';
      observer.unobserve(el);
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) => (e.isIntersecting || e.boundingClientRect.top < 0) && show(e.target as HTMLElement),
        ),
      { rootMargin: '0px 0px -4% 0px' },
    );
    for (const el of items) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.dataset.reveal = 'pending';
        observer.observe(el);
      }
    }
    const onFocus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-reveal="pending"]');
      if (el) show(el);
    };
    document.addEventListener('focusin', onFocus);
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', onFocus);
      items.forEach((el) => (el.dataset.reveal = ''));
    };
  }, []);
}

function Page() {
  const { t } = useSite();
  useReveal();
  return (
    <>
      <a className="skip" href="#main">
        {t.common.skipToContent}
      </a>
      <Header />
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        <Hero />
        <ProjectDemo />
        <Author />
        <Projects />
        <Plan />
        <Pricing />
        <Guarantee />
      </main>
      <Footer />
      <LeadDialog />
    </>
  );
}

export function Landing(props: { config: SiteConfig; mode: SiteMode; initialLocale: Locale }) {
  return (
    <SiteProvider {...props}>
      <Page />
    </SiteProvider>
  );
}
