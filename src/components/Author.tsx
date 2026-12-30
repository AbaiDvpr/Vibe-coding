'use client';

import { hasText, typograph } from '@/lib/format';
import styles from './Author.module.css';
import { useSite } from './SiteProvider';

export function Author() {
  const { t, config, locale } = useSite();
  const city = config.author.city[locale];
  const a = t.author;

  return (
    <section id="author" data-section className="section" aria-labelledby="author-title">
      <div className="container" data-reveal="">
        <div className={styles.grid}>
          <div>
            <h2 id="author-title" className={styles.title}>
              {a.title}
            </h2>
            {hasText(city) && <p className={styles.city}>{city}</p>}
          </div>
          <div>
            {hasText(a.lead) && <p className={styles.lead}>{typograph(a.lead)}</p>}
            {hasText(a.story) && <p className={styles.story}>{typograph(a.story)}</p>}
          </div>
        </div>
        {(hasText(a.now) || hasText(a.question)) && (
          <p className={styles.closing}>
            {hasText(a.now) && <span className={styles.now}>{typograph(a.now)}</span>}{' '}
            {hasText(a.question) && <span className={styles.question}>{typograph(a.question)}</span>}
          </p>
        )}
      </div>
    </section>
  );
}
