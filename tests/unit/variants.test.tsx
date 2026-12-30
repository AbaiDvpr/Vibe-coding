// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Landing } from '@/components/Landing';
import { siteConfig } from '@/config/site';
import type { Locale, SiteConfig, SiteMode } from '@/config/types';

let root: Root;
let host: HTMLElement;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const proto = HTMLDialogElement.prototype;
  if (!proto.showModal) {
    proto.showModal = function () {
      this.setAttribute('open', '');
    };
    proto.close = function () {
      this.removeAttribute('open');
    };
  }
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function mount(config: SiteConfig, locale: Locale = 'ru', mode: SiteMode = 'preview') {
  window.history.replaceState(null, '', `/${locale}`);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(<Landing config={config} mode={mode} initialLocale={locale} />));
}

const click = (el: Element | null | undefined) => {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
};
const button = (text: string) =>
  Array.from(host.querySelectorAll('button')).find((b) => b.textContent?.trim() === text);

describe('варианты конфига', () => {
  it('без фото показывает пример задачи', () => {
    mount({ ...siteConfig, heroPhoto: null });
    expect(host.querySelector('#top img')).toBeNull();
    expect(host.querySelector('#top aside')).not.toBeNull();
    expect(host.querySelectorAll('h1')).toHaveLength(1);
  });

  it.each<Locale>(['ru', 'kz'])('с фото (%s)', (locale) => {
    const alt = { ru: 'Портрет', kz: 'Портрет суреті' };
    mount({ ...siteConfig, heroPhoto: { src: '/images/p.webp', width: 800, height: 1000, alt } }, locale);
    const img = host.querySelector('#top img')!;
    expect(img.getAttribute('alt')).toBe(alt[locale]);
    expect(img.getAttribute('width')).toBe('800');
    expect(img.getAttribute('height')).toBe('1000');
    expect(host.querySelector('#top aside')).toBeNull();
  });

  it('город автора выводится только если задан', () => {
    mount({ ...siteConfig, author: { city: { ru: 'Тестоград', kz: 'Тестқала' } } });
    expect(host.querySelector('footer')!.textContent).toContain('Тестоград');
  });

  it('гарантия скрыта в публичном режиме до подтверждения', () => {
    mount({ ...siteConfig, guarantee: { approved: false } }, 'ru', 'public');
    expect(host.querySelector('[data-testid="guarantee"]')).toBeNull();
    expect(button(siteConfig.content.ru.guarantee.cta)).toBeTruthy();
  });

  it.each<Locale>(['ru', 'kz'])('без номера (%s)', (locale) => {
    const t = siteConfig.content[locale];
    mount({ ...siteConfig, contact: { display: '', whatsapp: '' } }, locale);
    expect(host.querySelector('footer button')).toBeNull();
    click(button(t.hero.cta));
    const pick = () => click(host.querySelector('dialog input[type="radio"]'));
    pick();
    click(button(t.form.next));
    click(button(t.form.next));
    pick();
    click(button(t.form.next));
    pick();
    click(button(t.form.next));
    const fallback = host.querySelector('[data-testid="lead-fallback"]')!;
    expect(fallback.textContent).toContain(t.form.name.noNumberTitle);
    expect(button(t.form.copy)).toBeTruthy();
    expect(button(t.form.name.send)).toBeUndefined();
    expect(button(t.form.name.copyNumber)).toBeUndefined();
  });
});
