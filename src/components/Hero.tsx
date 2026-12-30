'use client';

import Image from 'next/image';
import type { DemoKey } from '@/config/types';
import { formatMoney, hasText, typograph, usableImage } from '@/lib/format';
import styles from './Hero.module.css';
import { useSite } from './SiteProvider';
import { Arrow, LeadButton } from './ui';

const demoKeys: DemoKey[] = ['business', 'marketing', 'idea'];

function Example() {
  const { t, config, demo, setDemo } = useSite();
  const index = demoKeys.indexOf(demo);
  const tab = t.demo.tabs[demo];
  const money = (n: number) => formatMoney(n, config.currency);
  const total = config.demo.orders.reduce((a, b) => a + b, 0);

  return (
    <aside className={styles.example} aria-label={t.hero.exampleLabel}>
      <div className={styles.exampleHead}>
        <span>{t.hero.exampleLabel}</span>
        <span className={styles.exampleCount}>
          {index + 1} / {demoKeys.length}
        </span>
      </div>
      <div aria-live="polite">
        <div className={styles.exampleBody} key={demo}>
          <p className={styles.exampleWho}>{tab.label}</p>
          <p className={styles.exampleTask}>{`«${tab.task}»`}</p>
          <div className={styles.exampleOut}>
            {demo === 'business' && (
              <>
                <span className={styles.sum}>{config.demo.orders.map(money).join(' + ')}</span>
                <span className={styles.sumTotal}>
                  <span>{t.demo.business.total}</span>
                  <strong>{money(total)}</strong>
                </span>
              </>
            )}
            {demo === 'marketing' && (
              <span className={styles.miniPage}>
                <span className={styles.miniUrl}>{t.demo.marketing.mockNav}</span>
                <strong>
                  {t.demo.marketing.initial}
                  <i className={styles.caret} />
                </strong>
              </span>
            )}
            {demo === 'idea' && (
              <dl className={styles.miniFields}>
                {t.demo.idea.fields.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
      <div className={styles.exampleFoot}>
        <button
          type="button"
          className={styles.exampleNext}
          onClick={() => setDemo(demoKeys[(index + 1) % demoKeys.length])}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M16.5 10a6.5 6.5 0 1 1-2-4.7M15 2.5v3.5h-3.5" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          {t.hero.exampleNext}
        </button>
        <a href="#demo-stage" className={styles.exampleOpen}>
          {t.hero.exampleOpen}
          <Arrow dir="down" size={16} />
        </a>
      </div>
    </aside>
  );
}

export function Hero() {
  const { t, config, locale } = useSite();
  const photo = usableImage(config.heroPhoto);
  const facts = t.hero.facts.filter(hasText);

  return (
    <section id="top" data-section className={`${styles.hero} ${photo ? styles.withPhoto : styles.wide}`}>
      {photo && (
        <div className={styles.photo}>
          <Image
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt[locale]}
            preload
            sizes="(max-width: 860px) 100vw, 55vw"
            style={{ objectPosition: photo.focus ?? '50% 20%' }}
          />
        </div>
      )}
      <div className={`container ${styles.inner}`}>
        <div className={styles.head}>
          {hasText(t.hero.eyebrow) && <p className={styles.eyebrow}>{t.hero.eyebrow}</p>}
          <h1 className={styles.title}>
            <span>{t.hero.title}</span> <span className={styles.accent}>{t.hero.titleAccent}</span>
          </h1>
        </div>

        <div className={styles.lower}>
          <div className={styles.copy}>
            {hasText(t.hero.lead) && <p className={styles.lead}>{typograph(t.hero.lead)}</p>}
            <div className={styles.actions}>
              <LeadButton className={`btn ${styles.cta}`}>{t.hero.cta}</LeadButton>
              <a href="#plan" className="link">
                {t.hero.secondary}
              </a>
            </div>
          </div>
          {!photo && <Example />}
        </div>

        {facts.length > 0 && (
          <ul className={styles.facts}>
            {facts.map((fact) => (
              <li key={fact}>{typograph(fact)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
