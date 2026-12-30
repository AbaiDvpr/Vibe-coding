import { kz } from './content.kz';
import { ru } from './content.ru';
import type { SiteConfig } from './types';

/**
 * Единый конфиг сайта: цены, контакты, ссылки, города, фото, гарантия и тексты.
 * Пустые значения ('' или null) на странице не выводятся.
 */
export const siteConfig: SiteConfig = {
  siteUrl: '',
  defaultLocale: 'ru',
  htmlLang: { ru: 'ru', kz: 'kk' },

  author: {
    // Например: { ru: 'Астана', kz: 'Астана' }
    city: { ru: '', kz: '' },
  },

  // Пример:
  // heroPhoto: {
  //   src: '/images/portrait.webp',
  //   width: 1200,
  //   height: 1500,
  //   focus: '50% 25%',
  //   alt: { ru: 'Портрет Абая', kz: 'Абайдың портреті' },
  // },
  heroPhoto: null,

  contact: {
    display: '+7 705 714 95 99',
    whatsapp: '77057149599',
  },

  prices: { online: 80000, offline: 150000 },
  currency: '₸',
  cities: ['astana', 'almaty'],
  minutesPerDay: 90,

  guarantee: { approved: false },

  cases: [
    {
      id: 'korisu',
      title: { ru: 'Korisu.site', kz: 'Korisu.site' },
      text: {
        ru: 'Мой первый проект с вайб-кодингом. 4 дня разработки и 50 000 ₸ за первые 3 дня.',
        kz: 'Вайб-кодинг арқылы жасаған алғашқы жобам. 4 күнде әзірледім, алғашқы 3 күнде 50 000 ₸ таптым.',
      },
      url: 'https://korisu.site',
      image: null,
    },
    {
      id: 'rakusell',
      title: { ru: 'Rakusell', kz: 'Rakusell' },
      text: {
        ru: 'Заказной сервис для продавцов на Kaspi. Автоматизация цен, предзаказов и работы с накладными.',
        kz: 'Kaspi сатушыларына тапсырыспен әзірленген сервис. Бағаны басқаруды, алдын ала тапсырыстарды өңдеуді және жүкқұжаттармен жұмысты автоматтандырады.',
      },
      url: 'https://rakusell.app',
      image: null,
    },
  ],

  shortProjects: [
    {
      id: 'greenhouse',
      title: { ru: 'Умная теплица', kz: 'Ақылды жылыжай' },
      text: {
        ru: 'Система автоматического полива для агробизнеса',
        kz: 'Автоматты суару жүйесі',
      },
    },
    {
      id: 'ai-library',
      title: { ru: 'AI Library', kz: 'AI Library' },
      text: { ru: 'AI-библиотека для университета', kz: 'Университетке арналған ЖИ-кітапхана' },
    },
    {
      id: 'ai-camera',
      title: { ru: 'AI Camera', kz: 'AI Camera' },
      text: {
        ru: 'Система компьютерного зрения для университета',
        kz: 'Университетке арналған компьютерлік көру жүйесі',
      },
    },
  ],

  demo: { orders: [8000, 12000, 5000], serviceMaxLength: 50 },
  form: { taskMaxLength: 600, nameMaxLength: 80, messageMaxLength: 1500 },

  content: { ru, kz },
};
