'use client';

import type { ReactNode } from 'react';
import { locales, type PaidFormatKey } from '@/config/types';
import { useSite } from './SiteProvider';
import styles from './ui.module.css';

export function Arrow({ dir = 'right', size = 18 }: { dir?: 'right' | 'down' | 'up-right' | 'left' | 'up'; size?: number }) {
  const rotate = { right: 0, down: 90, left: 180, up: 270, 'up-right': -45 }[dir];
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ rotate: `${rotate}deg` }}>
      <path d="M3 10h14M11 4l6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
    </svg>
  );
}

export function LeadButton({
  children,
  format,
  className = 'btn',
  arrow = true,
}: {
  children: ReactNode;
  format?: PaidFormatKey;
  className?: string;
  arrow?: boolean;
}) {
  const { openLead } = useSite();
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={(e) => openLead(e.currentTarget, format)}
    >
      <span>{children}</span>
      {arrow && <Arrow />}
    </button>
  );
}

export function LangSwitch() {
  const { locale, setLocale, t, config } = useSite();
  return (
    <div className={styles.lang} role="group" aria-label={t.common.language}>
      {locales.map((l) => (
        <a
          key={l}
          href={`/${l}`}
          hrefLang={config.htmlLang[l]}
          lang={config.htmlLang[l]}
          aria-current={l === locale ? 'true' : undefined}
          className={styles.langItem}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            setLocale(l);
          }}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
