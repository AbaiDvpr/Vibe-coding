'use client';

import type { PaidFormatKey } from '@/config/types';
import { formatMoney, hasText, typograph } from '@/lib/format';
import { priceFor } from '@/lib/lead';
import styles from './Pricing.module.css';
import { useSite } from './SiteProvider';
import { LeadButton } from './ui';

const formats: PaidFormatKey[] = ['online', 'offline'];

export function Pricing() {
  const { t, config } = useSite();
  return (
    <section id="pricing" data-section className="section" aria-labelledby="pricing-title">
      <div className="container" data-reveal="">
        <div className={styles.head}>
          <h2 id="pricing-title" className="h2">
            {t.pricing.title}
          </h2>
          {hasText(t.pricing.terms) && <p className={styles.terms}>{typograph(t.pricing.terms)}</p>}
        </div>
        <div className={styles.cols}>
          {formats.map((key) => {
            const f = t.pricing.formats[key];
            const price = priceFor(key, config);
            return (
              <article key={key} className={styles.col} data-testid={`price-${key}`}>
                <h3 className={styles.name}>{f.name}</h3>
                {price && (
                  <p className={styles.price}>
                    {formatMoney(price, '').trim()}
                    <span className={styles.currency}>{' '}{config.currency}</span>
                  </p>
                )}
                {hasText(f.text) && <p className={styles.text}>{f.text}</p>}
                <LeadButton format={key} className={`btn ${styles.cta}`}>
                  {f.cta}
                </LeadButton>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
