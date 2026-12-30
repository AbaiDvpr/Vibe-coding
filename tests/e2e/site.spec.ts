import { expect, test, type Page } from '@playwright/test';
import { siteConfig } from '../../src/config/site';
import { locales, type CityKey, type FormatKey, type Locale } from '../../src/config/types';

const money = (n: number) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`;

test.beforeEach(async ({ page }) => {
  // Реальные заявки не отправляем: перехватываем переход в WhatsApp.
  await page.route(/wa\.me|whatsapp\.com/, (r) => r.abort());
  await page.addInitScript(() => {
    const w = window as unknown as { opened: string[]; block: boolean };
    w.opened = [];
    w.block = false;
    window.open = ((url: string) => {
      w.opened.push(String(url));
      return w.block ? null : ({ opener: window } as unknown as Window);
    }) as typeof window.open;
  });
});

const opened = (page: Page) => page.evaluate(() => (window as unknown as { opened: string[] }).opened);
const dialog = (page: Page) => page.locator('dialog');

async function openForm(page: Page, locale: Locale, label = siteConfig.content[locale].hero.cta) {
  await page.getByRole('button', { name: label, exact: true }).click();
  await expect(dialog(page)).toBeVisible();
}
const next = (page: Page, l: Locale) => dialog(page).getByRole('button', { name: siteConfig.content[l].form.next }).click();
const back = (page: Page, l: Locale) => dialog(page).getByRole('button', { name: siteConfig.content[l].form.back }).click();
const choose = (page: Page, name: string) => dialog(page).getByRole('radio', { name }).check();

async function fillToStep5(page: Page, l: Locale, format: FormatKey, city?: CityKey, task = '') {
  const f = siteConfig.content[l].form;
  await choose(page, f.project.options.service);
  await next(page, l);
  if (task) await dialog(page).getByRole('textbox').fill(task);
  await next(page, l);
  await choose(page, f.experience.options.regular);
  await next(page, l);
  await choose(page, f.format.options[format]);
  if (city) await choose(page, f.format.cities[city]);
  await next(page, l);
  await dialog(page).getByPlaceholder(f.name.placeholder).fill('Гүлнәр');
}

test('появление секций и отсутствие ошибок в консоли', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/ru');
  const block = page.locator('#projects [data-reveal]');
  await expect(block).toHaveAttribute('data-reveal', 'pending');
  await block.scrollIntoViewIfNeeded();
  await expect(block).toHaveAttribute('data-reveal', 'done');
  await expect(block).toHaveCSS('transition-duration', '0.35s, 0.35s');
  await page.locator('header').getByRole('link', { name: 'KZ' }).click();
  await expect(block).toHaveAttribute('data-reveal', 'done');
  expect(errors).toEqual([]);
});

test('корень ведёт на /ru', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/ru$/);
});

for (const l of locales) {
  const t = siteConfig.content[l];
  const f = t.form;
  const m = f.message;

  test.describe(l, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/${l}`);
    });

    test('метаданные и структура', async ({ page }) => {
      await expect(page).toHaveTitle(t.meta.title);
      await expect(page.locator('html')).toHaveAttribute('lang', siteConfig.htmlLang[l]);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', t.meta.description);
      await expect(page.locator('link[hreflang="ru"]')).toHaveAttribute('href', /\/ru$/);
      await expect(page.locator('link[hreflang="kk"]')).toHaveAttribute('href', /\/kz$/);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('a[href^="https://korisu.site"]')).toHaveCount(1);
      await expect(page.locator('a[href^="https://rakusell.app"]')).toHaveCount(1);
      expect(await page.content()).not.toMatch(/курс/i);
      await expect(page.getByTestId('guarantee')).toContainText(t.guarantee.text);
    });

    test('три демо', async ({ page }) => {
      const d = t.demo;
      const total = page.getByTestId('demo-total');
      await expect(total).toHaveText(money(20000));
      const sw = page.getByRole('switch', { name: d.business.toggle });
      await sw.click();
      await expect(total).toHaveText(money(25000));
      await sw.press('Space');
      await expect(total).toHaveText(money(20000));

      await page.getByRole('tab', { name: d.tabs.business.label }).press('ArrowRight');
      await expect(page.getByRole('tab', { name: d.tabs.marketing.label })).toBeFocused();
      const input = page.getByLabel(d.marketing.label);
      await input.fill('<b>Стрижка</b>');
      await expect(page.getByTestId('demo-heading')).toHaveText('<b>Стрижка</b>');
      await expect(page.getByTestId('demo-heading').locator('b')).toHaveCount(0);
      await input.fill('я'.repeat(80));
      await expect(input).toHaveValue('я'.repeat(50));
      await input.fill('');
      await expect(page.getByTestId('demo-heading')).toHaveText(d.marketing.fallback);

      await page.getByRole('tab', { name: d.tabs.idea.label }).click();
      const panel = page.getByRole('tabpanel');
      await expect(panel).toContainText(d.idea.message);
      await expect(panel).toContainText(d.idea.caption);
      await page.getByRole('button', { name: d.idea.action }).click();
      for (const field of d.idea.fields) await expect(panel.locator('dl')).toContainText(`${field.label} — ${field.value}`);
      await page.getByRole('button', { name: d.idea.reset }).click();
      await expect(panel.locator('dl')).toHaveCount(0);
    });

    test('пример на первом экране и программа', async ({ page }) => {
      await page.getByRole('button', { name: t.hero.exampleNext }).click();
      await expect(page.getByRole('tab', { name: t.demo.tabs.marketing.label })).toHaveAttribute('aria-selected', 'true');
      await page.getByRole('link', { name: t.hero.secondary }).click();
      await expect(page).toHaveURL(/#plan$/);
      const days = page.locator('#plan button[aria-expanded]');
      await expect(days).toHaveCount(4);
      await expect(days.nth(0)).toHaveAttribute('aria-expanded', 'true');
      await expect(days.nth(1)).toHaveAttribute('aria-expanded', 'false');
      for (let i = 0; i < 4; i++) await expect(days.nth(i)).toContainText(t.plan.duration.replace('{n}', '90'));
      await days.nth(1).press('Enter');
      await expect(page.locator('#day-panel-1')).toBeVisible();
      await days.nth(0).click();
      await expect(page.locator('#day-panel-0')).toBeHidden();
    });

    test('цены и предвыбор формата', async ({ page }) => {
      for (const k of ['online', 'offline'] as const) {
        await expect(page.getByTestId(`price-${k}`)).toContainText(money(siteConfig.prices[k]));
        await openForm(page, l, t.pricing.formats[k].cta);
        await choose(page, f.project.options.site);
        await next(page, l);
        await dialog(page).getByRole('button', { name: f.skip }).click();
        await choose(page, f.experience.options.first);
        await next(page, l);
        await expect(dialog(page).getByRole('radio', { name: f.format.options[k] })).toBeChecked();
        for (let i = 0; i < 3; i++) await back(page, l);
        await page.keyboard.press('Escape');
        await expect(dialog(page)).toBeHidden();
      }
    });

    test('валидация и возврат по шагам', async ({ page }) => {
      await openForm(page, l);
      await next(page, l);
      await expect(dialog(page).getByRole('alert')).toHaveText(f.chooseAnswer);
      await choose(page, f.project.options.agent);
      await next(page, l);
      const area = dialog(page).getByRole('textbox');
      await area.fill('а'.repeat(700));
      await expect(area).toHaveValue('а'.repeat(600));
      await area.fill('Моя задача');
      await back(page, l);
      await expect(dialog(page).getByRole('radio', { name: f.project.options.agent })).toBeChecked();
      await next(page, l);
      await expect(area).toHaveValue('Моя задача');
      await next(page, l);
      await choose(page, f.experience.options.tried);
      await next(page, l);
      await choose(page, f.format.options.offline);
      await next(page, l);
      await expect(dialog(page).getByRole('alert')).toHaveText(f.format.chooseCity);
      await choose(page, f.format.cities.astana);
      await next(page, l);
      await expect(page.getByTestId('lead-terms')).toHaveText(t.pricing.terms);
      await dialog(page).getByRole('button', { name: f.name.send }).click();
      await expect(dialog(page).getByRole('alert')).toHaveText(f.enterName);
      expect(await opened(page)).toHaveLength(0);
      await dialog(page).getByPlaceholder(f.name.placeholder).fill('Аян');
      await back(page, l);
      await expect(dialog(page).getByRole('radio', { name: f.format.cities.astana })).toBeChecked();
      await choose(page, f.format.options.online);
      await expect(dialog(page).getByRole('radio', { name: f.format.cities.astana })).toHaveCount(0);
      await next(page, l);
      const msg = await page.locator('#lead-message').inputValue();
      expect(msg).toContain(`${m.name} — Аян`);
      expect(msg).toContain(`${m.price} — 80 000 ₸`);
      expect(msg).not.toContain(m.city);
      await back(page, l);
      await choose(page, f.format.options.offline);
      await expect(dialog(page).getByRole('radio', { name: f.format.cities.astana })).not.toBeChecked();
    });

    const variants: [FormatKey, CityKey | undefined][] = [
      ['online', undefined],
      ['offline', 'astana'],
      ['offline', 'almaty'],
      ['discuss', undefined],
    ];
    for (const [format, city] of variants) {
      test(`WhatsApp: ${format} ${city ?? ''}`, async ({ page }) => {
        await openForm(page, l);
        await fillToStep5(page, l, format, city, 'Отчёты & счета\n\nҚазақша: әғқңөұүһі');
        await dialog(page).getByRole('button', { name: f.name.send }).click();
        const [url] = await opened(page);
        const expected = [
          m.greeting,
          `${m.name} — Гүлнәр`,
          `${m.project} — ${m.projectValues.service}`,
          `${m.task} — Отчёты & счета`,
          'Қазақша: әғқңөұүһі',
          `${m.experience} — ${f.experience.options.regular}`,
          `${m.format} — ${f.format.options[format]}`,
          ...(city ? [`${m.city} — ${f.format.cities[city]}`] : []),
          ...(format === 'discuss' ? [] : [`${m.price} — ${money(siteConfig.prices[format])}`]),
        ].join('\n');
        expect(url).toBe(`https://wa.me/77057149599?text=${encodeURIComponent(expected)}`);
        expect(decodeURIComponent(url.split('?text=')[1])).toBe(expected);
      });
    }

    test('правка сообщения и блокировка перехода', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await openForm(page, l);
      await fillToStep5(page, l, 'online');
      await page.locator('#lead-message').fill('Свой текст & 100 ₸\nЕкінші жол');
      await page.evaluate(() => ((window as unknown as { block: boolean }).block = true));
      await dialog(page).getByRole('button', { name: f.name.send }).click();
      expect(decodeURIComponent((await opened(page))[0].split('?text=')[1])).toBe('Свой текст & 100 ₸\nЕкінші жол');
      const fb = page.getByTestId('lead-fallback');
      await expect(fb).toContainText('+7 705 714 95 99');
      await fb.getByRole('button', { name: f.copy }).click();
      await expect(fb.getByRole('button', { name: f.copied })).toBeVisible();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Свой текст & 100 ₸\nЕкінші жол');
      await dialog(page).getByRole('button', { name: f.name.reset }).click();
      await expect(page.locator('#lead-message')).toHaveValue(new RegExp(m.greeting.slice(0, 10)));
    });

    for (const width of [360, 390, 768, 1440]) {
      test(`вёрстка ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const check = (scope: string) =>
          page.evaluate((scope) => {
            const vw = document.documentElement.clientWidth;
            const bad: string[] = [];
            if (document.documentElement.scrollWidth > vw) bad.push('page overflow');
            const root = document.querySelector(scope)!;
            for (const el of root.querySelectorAll<HTMLElement>('h1,h2,h3,p,button,a,label,input,textarea,li,strong')) {
              const r = el.getBoundingClientRect();
              if (!r.width || el.closest('.skip,.sr-only')) continue;
              const name = `${el.tagName} ${el.textContent?.slice(0, 40)}`;
              if (r.left < -1 || r.right > vw + 1) bad.push(`out: ${name}`);
              if (!['INPUT', 'TEXTAREA'].includes(el.tagName) && el.clientWidth && el.scrollWidth > el.clientWidth + 2)
                bad.push(`clip: ${name} ${el.scrollWidth}>${el.clientWidth}`);
            }
            return bad;
          }, scope);

        expect(await check('body')).toEqual([]);
        for (const k of ['marketing', 'idea'] as const) {
          await page.getByRole('tab', { name: t.demo.tabs[k].label }).click();
          if (k === 'marketing') await page.getByLabel(t.demo.marketing.label).fill('Ш'.repeat(50));
          else await page.getByRole('button', { name: t.demo.idea.action }).click();
          expect(await check('#demo')).toEqual([]);
        }

        await expect(page.locator('header').getByRole('link', { name: 'KZ' })).toBeVisible();
        const mobileCta = page.locator('header').getByRole('button', { name: t.header.cta });
        if (width <= 860) await expect(mobileCta).toBeVisible();
        else await expect(mobileCta).toBeHidden();

        // Кнопки не перекрыты другими элементами
        const buttons = page.locator('main button');
        for (let i = 0; i < (await buttons.count()); i++) {
          const free = await buttons.nth(i).evaluate((b) => {
            b.scrollIntoView({ block: 'center', behavior: 'instant' });
            const r = b.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return b.contains(hit) ? '' : b.textContent;
          });
          expect(free).toBe('');
        }

        await openForm(page, l);
        expect(await check('dialog')).toEqual([]);
        await fillToStep5(page, l, 'offline', 'almaty', 'Текст');
        expect(await check('dialog')).toEqual([]);
        const send = dialog(page).getByRole('button', { name: f.name.send });
        await send.scrollIntoViewIfNeeded();
        await expect(send).toBeInViewport();
        await back(page, l);
        expect(await check('dialog')).toEqual([]);
      });
    }
  });
}

test('диалог: фокус, Escape, все кнопки', async ({ page }) => {
  const t = siteConfig.content.ru;
  for (const label of [t.hero.cta, t.demo.cta, t.guarantee.cta]) {
    const trigger = page.getByRole('button', { name: label, exact: true });
    if (page.url() === 'about:blank') await page.goto('/ru');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeVisible();
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press(key);
        expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
      }
    }
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test('смена языка сохраняет блок, шаг и ввод', async ({ page }) => {
  const ru = siteConfig.content.ru;
  const kz = siteConfig.content.kz;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ru');
  await page.locator('#pricing').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  const before = await page.locator('#pricing').evaluate((el) => el.getBoundingClientRect().top);
  await page.locator('header').getByRole('link', { name: 'KZ' }).click();
  await expect(page).toHaveURL(/\/kz$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
  await expect(page).toHaveTitle(kz.meta.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', kz.meta.description);
  const after = await page.locator('#pricing').evaluate((el) => el.getBoundingClientRect().top);
  expect(Math.abs(after - before)).toBeLessThan(5);

  await openForm(page, 'kz', kz.pricing.formats.offline.cta);
  await choose(page, kz.form.project.options.agent);
  await next(page, 'kz');
  await dialog(page).getByRole('textbox').fill('Свободный текст');
  await dialog(page).getByRole('link', { name: 'RU' }).click();
  await expect(page).toHaveURL(/\/ru$/);
  await expect(dialog(page).getByRole('heading')).toHaveText(ru.form.task.q);
  await expect(dialog(page).getByRole('textbox')).toHaveValue('Свободный текст');
  await next(page, 'ru');
  await choose(page, ru.form.experience.options.first);
  await next(page, 'ru');
  await choose(page, 'Алматы');
  await next(page, 'ru');
  await dialog(page).getByPlaceholder(ru.form.name.placeholder).fill('Дана');
  await dialog(page).getByRole('link', { name: 'KZ' }).click();
  const msg = await page.locator('#lead-message').inputValue();
  expect(msg).toContain('Атым — Дана');
  expect(msg).toContain('Жоба — ЖИ-агент');
  expect(msg).toContain('Міндетім — Свободный текст');
  expect(msg).toContain('Қала — Алматы');
  await page.keyboard.press('Escape');
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page).toHaveTitle(ru.meta.title);
});
