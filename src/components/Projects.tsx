'use client';

import Image from 'next/image';
import { hasText, hostOf, safeUrl, typograph, usableImage } from '@/lib/format';
import styles from './Projects.module.css';
import { useSite } from './SiteProvider';
import { Arrow } from './ui';

export function Projects() {
  const { t, config, locale } = useSite();
  const cases = config.cases.filter((c) => hasText(c.title[locale]));
  const rows = config.shortProjects.filter((c) => hasText(c.title[locale]));

  return (
    <section id="projects" data-section className="section" aria-labelledby="projects-title">
      <div className="container" data-reveal="">
        <h2 id="projects-title" className="h2">
          {t.projects.title}
        </h2>

        <div className={styles.cases}>
          {cases.map((c) => {
            const url = safeUrl(c.url);
            const image = usableImage(c.image);
            const title = c.title[locale];
            return (
              <article key={c.id} className={styles.case} data-linked={!!url}>
                <h3 className={styles.caseTitle}>
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.caseLink}
                      title={`${title} — ${t.common.newTab}`}
                    >
                      {title}
                    </a>
                  ) : (
                    title
                  )}
                </h3>
                {hasText(c.text[locale]) && <p className={styles.caseText}>{typograph(c.text[locale])}</p>}
                {url && (
                  <span className={styles.host} aria-hidden="true">
                    {hostOf(url)}
                    <span className={styles.arrow}>
                      <Arrow dir="up-right" size={22} />
                    </span>
                  </span>
                )}
                {image && (
                  <Image
                    className={styles.shot}
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    alt={image.alt[locale]}
                    sizes="(max-width: 1280px) 100vw, 1280px"
                  />
                )}
              </article>
            );
          })}
        </div>

        {rows.length > 0 && (
          <ul className={styles.rows}>
            {rows.map((r) => (
              <li key={r.id} className={styles.row}>
                <h3>{r.title[locale]}</h3>
                {hasText(r.text[locale]) && <p>{r.text[locale]}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
