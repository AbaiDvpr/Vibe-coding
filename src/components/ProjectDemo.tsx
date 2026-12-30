'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { DemoKey } from '@/config/types';
import { formatMoney, typograph } from '@/lib/format';
import styles from './ProjectDemo.module.css';
import { useSite } from './SiteProvider';
import { LeadButton } from './ui';

const keys: DemoKey[] = ['business', 'marketing', 'idea'];

function useCountUp(target: number) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 450);
      const eased = 1 - Math.pow(1 - p, 3);
      from.current = Math.round((start + (target - start) * eased) / 10) * 10;
      if (p === 1) from.current = target;
      setValue(from.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return value;
}

function BusinessDemo({ included, onToggle }: { included: boolean; onToggle: () => void }) {
  const { t, config } = useSite();
  const d = t.demo.business;
  const orders = config.demo.orders;
  const last = orders.length - 1;
  const max = Math.max(...orders);
  const total = orders.reduce((sum, n, i) => (i === last && !included ? sum : sum + n), 0);
  const shown = useCountUp(total);
  const money = (n: number) => formatMoney(n, config.currency);

  return (
    <div className={styles.demo}>
      <ol className={styles.orders}>
        {orders.map((n, i) => {
          const off = i === last && !included;
          return (
            <li key={i} className={styles.order} data-off={off}>
              <span className={styles.orderName}>
                {d.order} {i + 1}
                {off && <span className={styles.orderTag}>{d.excluded}</span>}
              </span>
              <span className={styles.orderSum}>{money(n)}</span>
              <span className={styles.bar} aria-hidden="true">
                <span style={{ width: `${(n / max) * 100}%` }} />
              </span>
            </li>
          );
        })}
      </ol>
      <button type="button" role="switch" aria-checked={included} className={styles.switch} onClick={onToggle}>
        <span>{d.toggle}</span>
        <span className={styles.track} aria-hidden="true" />
      </button>
      <div className={styles.total}>
        <span>{d.total}</span>
        <strong aria-hidden="true" data-testid="demo-total">
          {money(shown)}
        </strong>
        <span className="sr-only" aria-live="polite">
          {money(total)}
        </span>
      </div>
    </div>
  );
}

function MarketingDemo({ value, onChange }: { value: string | null; onChange: (v: string) => void }) {
  const { t, config } = useSite();
  const d = t.demo.marketing;
  const max = config.demo.serviceMaxLength;
  const current = value ?? d.initial;
  const heading = current.trim();

  return (
    <div className={styles.demo}>
      <div className={styles.field}>
        <div className={styles.fieldHead}>
          <label htmlFor="demo-service">{d.label}</label>
          <span className={styles.counter}>
            {current.length}/{max}
            <span className="sr-only"> {d.counter}</span>
          </span>
        </div>
        <input
          id="demo-service"
          className={styles.input}
          type="text"
          value={current}
          maxLength={max}
          placeholder={d.fallback}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(e) => onChange(e.target.value.slice(0, max))}
        />
      </div>
      <div className={styles.mock}>
        <div className={styles.mockBar} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className={styles.mockBody}>
          <span className={styles.mockNav}>{d.mockNav}</span>
          <p className={styles.mockTitle} data-empty={!heading} data-testid="demo-heading">
            {heading || d.fallback}
          </p>
          <p className={styles.mockText}>{d.mockText}</p>
          <span className={styles.mockCta} aria-hidden="true">
            {d.mockCta}
          </span>
        </div>
      </div>
    </div>
  );
}

function IdeaDemo({ parsed, onChange }: { parsed: boolean; onChange: (v: boolean) => void }) {
  const { t } = useSite();
  const d = t.demo.idea;
  return (
    <div className={styles.demo}>
      <div>
        <p className={styles.smallLabel}>{d.incoming}</p>
        <p className={styles.bubble}>{d.message}</p>
      </div>
      <div className={styles.ideaActions}>
        <button type="button" className={styles.inkBtn} onClick={() => onChange(!parsed)}>
          {parsed ? d.reset : d.action}
        </button>
        <span className={styles.caption}>{d.caption}</span>
      </div>
      <div className={styles.parsed} aria-live="polite">
        {parsed ? (
          <dl>
            {d.fields.map((f, i) => (
              <div key={f.label} className={styles.parsedRow} style={{ animationDelay: `${i * 110}ms` }}>
                <dt>
                  {f.label}
                  <span className="sr-only"> — </span>
                </dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className={styles.placeholder}>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <p>{d.empty}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectDemo() {
  const { t, demo, setDemo } = useSite();
  const [included, setIncluded] = useState(false);
  const [service, setService] = useState<string | null>(null);
  const [parsed, setParsed] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const map: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: keys.length - 1,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const next = (map[e.key] + keys.length) % keys.length;
    setDemo(keys[next]);
    tabs.current[next]?.focus();
  };

  return (
    <section id="demo" data-section className="section" aria-labelledby="demo-title">
      <div className="container" data-reveal="">
        <h2 id="demo-title" className={`h2 ${styles.title}`}>
          {t.demo.title}
        </h2>

        <div id="demo-stage" className={styles.stage}>
          <div className={styles.tabs} role="tablist" aria-label={t.demo.tabsLabel}>
            {keys.map((k, i) => (
              <button
                key={k}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${k}`}
                aria-selected={demo === k}
                aria-controls="demo-panel"
                tabIndex={demo === k ? 0 : -1}
                className={styles.tab}
                onClick={() => setDemo(k)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {t.demo.tabs[k].label}
              </button>
            ))}
          </div>

          <div id="demo-panel" role="tabpanel" aria-labelledby={`tab-${demo}`} className={styles.panel}>
            <p className={styles.task} key={`task-${demo}`}>
              {`«${t.demo.tabs[demo].task}»`}
            </p>
            <div className={styles.window}>
              <div className={styles.windowHead}>
                <h3>{t.demo.tabs[demo].window}</h3>
                <span>{t.demo.disclaimer}</span>
              </div>
              <div className={styles.windowBody} key={demo}>
                {demo === 'business' && <BusinessDemo included={included} onToggle={() => setIncluded((v) => !v)} />}
                {demo === 'marketing' && <MarketingDemo value={service} onChange={setService} />}
                {demo === 'idea' && <IdeaDemo parsed={parsed} onChange={setParsed} />}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.foot}>
          <p>{typograph(t.demo.note)}</p>
          <LeadButton>{t.demo.cta}</LeadButton>
        </div>
      </div>
    </section>
  );
}
