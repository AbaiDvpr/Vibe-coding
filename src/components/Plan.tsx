'use client';

import { useState } from 'react';
import { fill, hasText } from '@/lib/format';
import styles from './Plan.module.css';
import { useSite } from './SiteProvider';

export function Plan() {
  const { t, config } = useSite();
  const [open, setOpen] = useState<number[]>([0]);
  const duration = config.minutesPerDay > 0 ? fill(t.plan.duration, { n: config.minutesPerDay }) : '';

  const toggle = (i: number) => setOpen((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));

  return (
    <section id="plan" data-section className="section" aria-labelledby="plan-title">
      <div className={`container ${styles.grid}`} data-reveal="">
        <div className={styles.side}>
          <h2 id="plan-title" className="h2">
            {t.plan.title}
          </h2>
          {hasText(t.plan.note) && <p className={styles.note}>{t.plan.note}</p>}
        </div>

        <ol className={styles.list}>
          {t.plan.days.map((day, i) => {
            const isOpen = open.includes(i);
            return (
              <li key={i} className={styles.item} data-open={isOpen}>
                <h3>
                  <button
                    type="button"
                    id={`day-${i}`}
                    className={styles.trigger}
                    aria-expanded={isOpen}
                    aria-controls={`day-panel-${i}`}
                    onClick={() => toggle(i)}
                  >
                    <span className={styles.num} aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className={styles.label} id={`day-label-${i}`}>
                      <span className={styles.meta}>
                        <span>{fill(t.plan.day, { n: i + 1 })}</span>
                        {duration && <span className={styles.duration}>{duration}</span>}
                      </span>
                      <span className={styles.dayTitle}>{day.title}</span>
                    </span>
                    <span className={styles.icon} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`day-panel-${i}`}
                  role="region"
                  aria-labelledby={`day-label-${i}`}
                  className={styles.panel}
                  inert={!isOpen}
                >
                  <div className={styles.clip}>
                    <div className={styles.content}>
                      {hasText(day.text) && <p>{day.text}</p>}
                      {hasText(day.result) && (
                        <p className={styles.result}>
                          <span>{t.plan.resultLabel} — </span>
                          {day.result}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
