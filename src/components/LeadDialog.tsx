'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { fill, formatMoney, hasText } from '@/lib/format';
import {
  buildMessage,
  buildWhatsAppUrl,
  cleanText,
  experienceKeys,
  formatKeys,
  normalizePhone,
  priceFor,
  projectKeys,
  TOTAL_STEPS,
  validateStep,
  withFormat,
  type Answers,
  type LeadError,
} from '@/lib/lead';
import styles from './LeadDialog.module.css';
import { useSite } from './SiteProvider';
import { Arrow, LangSwitch } from './ui';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled])';

function focusables(root: HTMLElement): HTMLElement[] {
  const all = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
  return all.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== 'radio') return true;
    const group = all.filter((o): o is HTMLInputElement => o instanceof HTMLInputElement && o.name === el.name);
    return el === (group.find((o) => o.checked) ?? group[0]);
  });
}

async function copyText(text: string, host: HTMLElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const prev = document.activeElement as HTMLElement | null;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;top:0;left:0;font-size:16px';
    host.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    prev?.focus({ preventScroll: true });
    return ok;
  }
}

function Choice({
  name,
  checked,
  onChange,
  label,
  extra,
  describedBy,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  extra?: string;
  describedBy?: string;
}) {
  return (
    <label className={styles.choice}>
      <input type="radio" name={name} checked={checked} onChange={onChange} aria-describedby={describedBy} />
      <span className={styles.mark} aria-hidden="true" />
      <span className={styles.choiceLabel}>{label}</span>
      {extra && (
        <span className={styles.extra}>
          <span className="sr-only"> — </span>
          {extra}
        </span>
      )}
    </label>
  );
}

export function LeadDialog() {
  const { t, config, locale, dialogOpen, closeLead, draft, setDraft } = useSite();
  const f = t.form;
  const { step, answers } = draft;

  const ref = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

  const [error, setError] = useState<LeadError | null>(null);
  const [sendState, setSendState] = useState<'idle' | 'tried' | 'blocked'>('idle');
  const [copied, setCopied] = useState<{ what: 'text' | 'number'; ok: boolean } | null>(null);

  const phone = normalizePhone(config.contact.whatsapp);
  const shownPhone = hasText(config.contact.display) ? config.contact.display : phone ? `+${phone}` : '';
  const base = buildMessage(answers, locale, config);
  const edited = draft.edited && draft.edited.base === base ? draft.edited.text : null;
  const message = edited ?? base;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (dialogOpen) {
      document.documentElement.setAttribute('data-locked', '');
      if (!dialog.open) {
        dialog.showModal();
        headingRef.current?.focus({ preventScroll: true });
      }
    } else {
      if (dialog.open) dialog.close();
      setError(null);
      setSendState('idle');
      setCopied(null);
    }
    return () => document.documentElement.removeAttribute('data-locked');
  }, [dialogOpen]);

  const prevStep = useRef(step);
  useEffect(() => {
    if (prevStep.current === step) return;
    prevStep.current = step;
    bodyRef.current?.scrollTo({ top: 0 });
    bodyRef.current?.parentElement?.scrollTo({ top: 0 });
    if (ref.current?.open) headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(null), 2500);
    return () => clearTimeout(id);
  }, [copied]);

  useEffect(() => {
    if (sendState === 'blocked') fallbackRef.current?.scrollIntoView({ block: 'nearest' });
  }, [sendState]);

  const update = (patch: Partial<Answers> | ((a: Answers) => Answers)) => {
    setError(null);
    setSendState('idle');
    setDraft((d) => ({
      ...d,
      edited: null,
      answers: typeof patch === 'function' ? patch(d.answers) : { ...d.answers, ...patch },
    }));
  };

  const go = (next: number) => {
    setError(null);
    setSendState('idle');
    setCopied(null);
    setDraft((d) => ({ ...d, step: Math.min(TOTAL_STEPS, Math.max(1, next)) }));
  };

  const showError = (err: LeadError) => {
    setError(err);
    if (err === 'name') nameRef.current?.focus();
    else if (err === 'message') messageRef.current?.focus();
    else ref.current?.querySelector<HTMLInputElement>(`input[name="${err === 'city' ? 'city' : 'answer'}"]`)?.focus();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateStep(step, answers);
    if (err) return showError(err);
    if (step < TOTAL_STEPS) return go(step + 1);

    const text = cleanText(message);
    if (!text) return showError('message');
    const url = buildWhatsAppUrl(phone, text);
    if (!url) return;
    let win: Window | null = null;
    try {
      win = window.open(url, '_blank');
    } catch {
      win = null;
    }
    if (win) {
      try {
        win.opener = null;
      } catch {}
      setSendState('tried');
    } else {
      setSendState('blocked');
    }
  };

  const copy = async (what: 'text' | 'number') => {
    if (!ref.current) return;
    const ok = await copyText(what === 'text' ? cleanText(message) : shownPhone, ref.current);
    setCopied({ what, ok });
    if (!ok && what === 'text') messageRef.current?.select();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLead();
      return;
    }
    if (e.key !== 'Tab' || !ref.current) return;
    const items = focusables(ref.current);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (e.shiftKey && (active === first || (active && !items.includes(active)))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const question = [f.project.q, f.task.q, f.experience.q, f.format.q, f.name.q][step - 1];
  const errorText = error && { choose: f.chooseAnswer, city: f.format.chooseCity, name: f.enterName, message: f.name.emptyMessage }[error];
  const errorId = (kind: LeadError) => (error === kind ? 'lead-error' : undefined);
  const errorNode = (kind: LeadError) =>
    error === kind && (
      <p id="lead-error" role="alert" className={styles.error}>
        {errorText}
      </p>
    );

  const copyLabel = (what: 'text' | 'number', idle: string) => (copied?.what === what && copied.ok ? f.copied : idle);
  const showFallback = step === TOTAL_STEPS && (!phone || sendState === 'blocked');

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="lead-title"
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        closeLead();
      }}
      onClose={() => dialogOpen && !ref.current?.open && closeLead()}
      onClick={(e) => e.target === ref.current && closeLead()}
    >
      {dialogOpen && (
        <form className={styles.sheet} data-step={step} onSubmit={onSubmit} noValidate>
          <div className={styles.top}>
            <p id="lead-title" className={styles.topTitle}>
              {f.title}
            </p>
            <LangSwitch />
            <button type="button" className={styles.close} onClick={closeLead} aria-label={f.close} title={f.close}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            </button>
          </div>

          <div className={styles.progress}>
            <div
              className={styles.segments}
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={TOTAL_STEPS}
              aria-valuenow={step}
              aria-label={fill(f.progress, { n: step, total: TOTAL_STEPS })}
            >
              {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                <span key={i} data-on={i < step} />
              ))}
            </div>
            <p className={styles.stepLabel}>
              <span>{fill(f.progress, { n: step, total: TOTAL_STEPS })}</span>
              {step === 2 && <span>{f.task.optional}</span>}
            </p>
          </div>

          <div className={styles.body} ref={bodyRef}>
            <div className={styles.step} key={step} data-step={step}>
              <h2 id="lead-q" ref={headingRef} tabIndex={-1} className={styles.q}>
                {question}
              </h2>

              {step === 1 && (
                <div role="radiogroup" aria-labelledby="lead-q" className={styles.choices}>
                  {projectKeys.map((k) => (
                    <Choice
                      key={k}
                      name="answer"
                      label={f.project.options[k]}
                      checked={answers.project === k}
                      onChange={() => update({ project: k })}
                      describedBy={errorId('choose')}
                    />
                  ))}
                  {errorNode('choose')}
                </div>
              )}

              {step === 2 && (
                <div>
                  <textarea
                    className={styles.textarea}
                    aria-labelledby="lead-q"
                    aria-describedby="lead-hint"
                    rows={6}
                    maxLength={config.form.taskMaxLength}
                    placeholder={f.task.placeholder}
                    value={answers.task}
                    onChange={(e) => update({ task: e.target.value.slice(0, config.form.taskMaxLength) })}
                  />
                  <div className={styles.hintRow}>
                    <p id="lead-hint">{f.task.hint}</p>
                    <span className={styles.count}>
                      {answers.task.length}/{config.form.taskMaxLength}
                    </span>
                  </div>
                  {!answers.task.trim() && (
                    <button type="button" className={`link ${styles.skip}`} onClick={() => go(3)}>
                      {f.skip}
                    </button>
                  )}
                </div>
              )}

              {step === 3 && (
                <div role="radiogroup" aria-labelledby="lead-q" className={styles.choices}>
                  {experienceKeys.map((k) => (
                    <Choice
                      key={k}
                      name="answer"
                      label={f.experience.options[k]}
                      checked={answers.experience === k}
                      onChange={() => update({ experience: k })}
                      describedBy={errorId('choose')}
                    />
                  ))}
                  {errorNode('choose')}
                </div>
              )}

              {step === 4 && (
                <>
                  <div role="radiogroup" aria-labelledby="lead-q" className={styles.choices}>
                    {formatKeys.map((k) => {
                      const price = priceFor(k, config);
                      return (
                        <Choice
                          key={k}
                          name="answer"
                          label={f.format.options[k]}
                          extra={price ? formatMoney(price, config.currency) : undefined}
                          checked={answers.format === k}
                          onChange={() => update((a) => withFormat(a, k))}
                          describedBy={errorId('choose')}
                        />
                      );
                    })}
                    {errorNode('choose')}
                  </div>
                  {answers.format === 'offline' && (
                    <div className={styles.cities}>
                      <p id="lead-city" className={styles.label}>
                        {f.format.cityQ}
                      </p>
                      <div role="radiogroup" aria-labelledby="lead-city" aria-required="true" className={styles.cityRow}>
                        {config.cities.map((c) => (
                          <Choice
                            key={c}
                            name="city"
                            label={f.format.cities[c]}
                            checked={answers.city === c}
                            onChange={() => update({ city: c })}
                            describedBy={errorId('city')}
                          />
                        ))}
                      </div>
                      {errorNode('city')}
                    </div>
                  )}
                </>
              )}

              {step === 5 && (
                <>
                  <input
                    ref={nameRef}
                    className={styles.input}
                    type="text"
                    autoComplete="given-name"
                    aria-labelledby="lead-q"
                    aria-invalid={error === 'name'}
                    aria-describedby={errorId('name')}
                    maxLength={config.form.nameMaxLength}
                    placeholder={f.name.placeholder}
                    value={answers.name}
                    onChange={(e) => update({ name: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                  />
                  {errorNode('name')}

                  <div className={styles.summaryHead}>
                    <label htmlFor="lead-message" className={styles.label}>
                      {f.name.summary}
                    </label>
                    {edited !== null && (
                      <button
                        type="button"
                        className={styles.textBtn}
                        onClick={() => {
                          setError(null);
                          setDraft((d) => ({ ...d, edited: null }));
                          messageRef.current?.focus();
                        }}
                      >
                        {f.name.reset}
                      </button>
                    )}
                  </div>
                  <textarea
                    id="lead-message"
                    ref={messageRef}
                    className={`${styles.textarea} ${styles.message}`}
                    rows={9}
                    maxLength={config.form.messageMaxLength}
                    aria-invalid={error === 'message'}
                    aria-describedby={errorId('message')}
                    value={message}
                    onChange={(e) => {
                      setError(null);
                      const text = e.target.value;
                      setDraft((d) => ({ ...d, edited: { base, text } }));
                    }}
                  />
                  {errorNode('message')}

                  {hasText(t.pricing.terms) && (
                    <p className={styles.terms} data-testid="lead-terms">
                      {t.pricing.terms}
                    </p>
                  )}

                  {showFallback && (
                    <div className={styles.fallback} ref={fallbackRef} role="status" data-testid="lead-fallback">
                      <p className={styles.fallbackTitle}>{phone ? f.name.blockedTitle : f.name.noNumberTitle}</p>
                      <p>{phone ? f.name.blockedText : f.name.noNumberText}</p>
                      {phone && <p className={styles.phone}>{shownPhone}</p>}
                      <div className={styles.fallbackActions}>
                        <button type="button" className={styles.ghost} onClick={() => copy('text')}>
                          {copyLabel('text', f.copy)}
                        </button>
                        {phone && (
                          <button type="button" className={styles.ghost} onClick={() => copy('number')}>
                            {copyLabel('number', f.name.copyNumber)}
                          </button>
                        )}
                      </div>
                      {copied && !copied.ok && <p className={styles.error}>{f.copyFailed}</p>}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className={styles.bottom}>
            {step === TOTAL_STEPS && phone && (
              <p className={styles.sendNote}>
                {f.name.sendNote}{' '}
                {sendState === 'tried' && (
                  <button type="button" className={styles.textBtn} onClick={() => setSendState('blocked')}>
                    {f.name.notOpened}
                  </button>
                )}
              </p>
            )}
            <div className={styles.nav}>
              {step > 1 && (
                <button type="button" className={styles.back} onClick={() => go(step - 1)}>
                  <Arrow dir="left" size={16} />
                  <span>{f.back}</span>
                </button>
              )}
              {step < TOTAL_STEPS && (
                <button type="submit" className={`btn ${styles.next}`}>
                  {f.next}
                  <Arrow />
                </button>
              )}
              {step === TOTAL_STEPS && phone && (
                <button type="submit" className={`btn ${styles.next} ${styles.send}`}>
                  {f.name.send}
                  <Arrow dir="up-right" />
                </button>
              )}
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
}
