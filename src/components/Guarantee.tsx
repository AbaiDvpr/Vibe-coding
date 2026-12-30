'use client';

import { hasText, isGuaranteeVisible, typograph } from '@/lib/format';
import styles from './Guarantee.module.css';
import { useSite } from './SiteProvider';
import { LeadButton } from './ui';

export function Guarantee() {
  const { t, config, mode } = useSite();
  const g = t.guarantee;
  const visible = isGuaranteeVisible(config, mode) && hasText(g.text);

  return (
    <section id="contact" data-section className={styles.section} aria-labelledby="contact-title">
      {visible && (
        <div className="container" data-reveal="">
          <div className={styles.guarantee} data-testid="guarantee">
            <h2 className={styles.label}>{g.label}</h2>
            <div>
              <p className={styles.text}>{typograph(g.text)}</p>
              {!config.guarantee.approved && hasText(g.previewNote) && (
                <p className={styles.preview}>{g.previewNote}</p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className={styles.band}>
        <div className="container" data-reveal="">
          <h2 id="contact-title" className={styles.ctaTitle}>
            {g.ctaTitle}
          </h2>
          <LeadButton className={`btn ${styles.cta}`}>{g.cta}</LeadButton>
        </div>
      </div>
    </section>
  );
}
