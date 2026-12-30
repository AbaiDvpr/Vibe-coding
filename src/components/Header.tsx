'use client';

import { useEffect, useState } from 'react';
import styles from './Header.module.css';
import { useSite } from './SiteProvider';
import { LangSwitch, LeadButton } from './ui';

const anchors = ['projects', 'plan', 'pricing'] as const;

export function Header() {
  const { t } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const probe = window.innerHeight * 0.4;
      const hit = anchors.find((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r && r.top <= probe && r.bottom > probe;
      });
      setActive(hit ?? null);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={styles.header} data-scrolled={scrolled}>
      <div className={`container ${styles.inner}`}>
        <a href="#top" className={styles.brand}>
          <span className={styles.name}>{t.header.name}</span>
        </a>
        <nav className={styles.nav} aria-label={t.common.nav}>
          {anchors.map((id) => (
            <a key={id} href={`#${id}`} className={styles.navLink} aria-current={active === id ? 'location' : undefined}>
              {t.header[id]}
            </a>
          ))}
        </nav>
        <div className={styles.actions}>
          <LangSwitch />
          <LeadButton className={`btn ${styles.cta}`} arrow={false}>
            {t.header.cta}
          </LeadButton>
        </div>
      </div>
    </header>
  );
}
