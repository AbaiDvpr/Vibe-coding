'use client';

import { hasText } from '@/lib/format';
import { normalizePhone } from '@/lib/lead';
import styles from './Footer.module.css';
import { useSite } from './SiteProvider';
import { Arrow, LeadButton } from './ui';

export function Footer() {
  const { t, config, locale } = useSite();
  const city = config.author.city[locale];
  const phone = normalizePhone(config.contact.whatsapp);
  const shown = hasText(config.contact.display) ? config.contact.display : phone ? `+${phone}` : '';

  return (
    <footer id="footer" data-section className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <p className={styles.name}>{t.header.name}</p>
          {hasText(city) && <p className={styles.muted}>{city}</p>}
        </div>
        {phone && shown && (
          <div>
            <p className={styles.muted}>{t.footer.contact}</p>
            <LeadButton className={styles.phone} arrow={false}>
              {shown}
            </LeadButton>
          </div>
        )}
        <a href="#top" className={styles.top}>
          {t.common.toTop}
          <Arrow dir="up" size={16} />
        </a>
      </div>
    </footer>
  );
}
