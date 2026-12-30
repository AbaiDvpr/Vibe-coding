import { describe, expect, it } from 'vitest';
import { siteConfig } from '@/config/site';
import { locales, type CityKey, type FormatKey } from '@/config/types';
import { formatMoney, isGuaranteeVisible, publicConfig, resolveMode, usableImage } from '@/lib/format';
import { buildMessage, buildWhatsAppUrl, emptyAnswers, validateStep, withFormat, type Answers } from '@/lib/lead';

const base: Answers = {
  project: 'agent',
  task: 'Считаю заказы & счета\n\nҚолмен есептеймін: ә ғ қ ң ө ұ ү һ і',
  experience: 'tried',
  format: 'online',
  city: null,
  name: 'Әлия',
};

const decode = (url: string) => decodeURIComponent(url.split('?text=')[1]);

describe.each(locales)('сообщение (%s)', (locale) => {
  const f = siteConfig.content[locale].form;
  const m = f.message;

  it('онлайн', () => {
    expect(buildMessage(base, locale, siteConfig).split('\n')).toEqual([
      m.greeting,
      `${m.name} — Әлия`,
      `${m.project} — ${m.projectValues.agent}`,
      `${m.task} — Считаю заказы & счета`,
      'Қолмен есептеймін: ә ғ қ ң ө ұ ү һ і',
      `${m.experience} — ${f.experience.options.tried}`,
      `${m.format} — Онлайн`,
      `${m.price} — 80 000 ₸`,
    ]);
  });

  it.each<CityKey>(['astana', 'almaty'])('офлайн, %s', (city) => {
    const msg = buildMessage({ ...base, format: 'offline', city }, locale, siteConfig);
    expect(msg).toContain(`${m.format} — Офлайн\n${m.city} — ${f.format.cities[city]}\n${m.price} — 150 000 ₸`);
  });

  it('хочу обсудить: без цены и города', () => {
    const msg = buildMessage({ ...base, format: 'discuss', city: 'astana' }, locale, siteConfig);
    expect(msg).toContain(`${m.format} — ${f.format.options.discuss}`);
    expect(msg).not.toContain(m.city);
    expect(msg).not.toContain(m.price);
    expect(msg).not.toContain('₸');
  });

  it('офлайн → онлайн убирает город и меняет цену', () => {
    const next = withFormat({ ...base, format: 'offline', city: 'almaty' }, 'online');
    expect(next.city).toBeNull();
    const msg = buildMessage(next, locale, siteConfig);
    expect(msg).not.toContain(m.city);
    expect(msg).toContain('80 000 ₸');
    expect(msg).not.toContain('150 000');
  });

  it('пропускает пустые строки', () => {
    const msg = buildMessage({ ...base, task: '  \n \n' }, locale, siteConfig);
    expect(msg).not.toContain(m.task);
    expect(msg.split('\n').every((l) => l.trim())).toBe(true);
  });

  it('ссылка wa.me кодируется один раз', () => {
    const msg = buildMessage({ ...base, format: 'offline', city: 'astana' }, locale, siteConfig);
    const url = buildWhatsAppUrl(siteConfig.contact.whatsapp, msg)!;
    expect(url.startsWith('https://wa.me/77057149599?text=')).toBe(true);
    expect(url).toBe(`https://wa.me/77057149599?text=${encodeURIComponent(msg)}`);
    expect(url).toContain('%0A');
    expect(url).toContain('%26');
    expect(url).toContain('%E2%82%B8');
    expect(decode(url)).toBe(msg);
    expect(new URL(url).searchParams.get('text')).toBe(msg);
  });
});

describe('шаблоны', () => {
  it('RU дословно', () => {
    expect(buildMessage({ ...base, task: 'Отчёты', format: 'offline', city: 'astana' }, 'ru', siteConfig)).toBe(
      [
        'Абай, здравствуйте! Хочу обсудить индивидуальные занятия по вайб-кодингу.',
        'Имя — Әлия',
        'Проект — AI-агент',
        'Моя задача — Отчёты',
        'Опыт работы с Claude и Cursor — Пробовал',
        'Формат — Офлайн',
        'Город — Астана',
        'Стоимость — 150 000 ₸',
      ].join('\n'),
    );
  });
  it('KZ дословно', () => {
    expect(buildMessage({ ...base, task: 'Отчёты', format: 'offline', city: 'almaty' }, 'kz', siteConfig)).toBe(
      [
        'Абай, сәлеметсіз бе! Вайб-кодинг бойынша жеке сабақтарды талқылағым келеді.',
        'Атым — Әлия',
        'Жоба — ЖИ-агент',
        'Міндетім — Отчёты',
        'Claude және Cursor қолдану тәжірибем — Қолданып көрдім',
        'Оқу форматы — Офлайн',
        'Қала — Алматы',
        'Бағасы — 150 000 ₸',
      ].join('\n'),
    );
  });
});

describe('валидация', () => {
  it('обязательные шаги', () => {
    expect(validateStep(1, emptyAnswers)).toBe('choose');
    expect(validateStep(2, emptyAnswers)).toBeNull();
    expect(validateStep(3, emptyAnswers)).toBe('choose');
    expect(validateStep(4, emptyAnswers)).toBe('choose');
    expect(validateStep(4, { ...base, format: 'offline' as FormatKey })).toBe('city');
    expect(validateStep(4, { ...base, format: 'offline', city: 'astana' })).toBeNull();
    expect(validateStep(5, { ...base, name: '  ' })).toBe('name');
  });
});

describe('конфиг', () => {
  it('без номера ссылки нет', () => {
    expect(buildWhatsAppUrl('', 'x')).toBeNull();
    expect(buildWhatsAppUrl(null, 'x')).toBeNull();
  });
  it('битый unicode не ломает ссылку', () => {
    expect(() => buildWhatsAppUrl('77057149599', 'a\uD800b😀')).not.toThrow();
  });
  it('формат цены', () => {
    expect(formatMoney(80000, '₸', ' ')).toBe('80 000 ₸');
  });
  it('гарантия', () => {
    expect(resolveMode({ NODE_ENV: 'development' })).toBe('preview');
    expect(resolveMode({ NODE_ENV: 'production' })).toBe('public');
    expect(resolveMode({ NODE_ENV: 'production', SITE_MODE: 'preview' })).toBe('preview');
    const off = { ...siteConfig, guarantee: { approved: false } };
    const on = { ...siteConfig, guarantee: { approved: true } };
    expect(isGuaranteeVisible(off, 'preview')).toBe(true);
    expect(isGuaranteeVisible(off, 'public')).toBe(false);
    expect(isGuaranteeVisible(on, 'public')).toBe(true);
    expect(publicConfig(off, 'public').content.ru.guarantee.text).toBe('');
  });
  it('только локальные webp/avif', () => {
    const img = { src: '/images/a.webp', width: 10, height: 10, alt: { ru: 'a', kz: 'a' } };
    expect(usableImage(img)).toBe(img);
    expect(usableImage({ ...img, src: '/a.png' })).toBeNull();
    expect(usableImage({ ...img, src: 'https://x.y/a.webp' })).toBeNull();
    expect(usableImage(null)).toBeNull();
  });
  it('без запрещённого слова', () => {
    expect(JSON.stringify(siteConfig)).not.toMatch(/курс/i);
  });
});
