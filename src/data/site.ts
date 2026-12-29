import content from '../generated/content.json';

export type Lang = 'ar' | 'en';
export type T = { ar: string; en: string };

interface Contact { email: string; phone: string; phoneLabel: string; whatsapp: string; instagram: string; facebook: string; tiktok: string; street: T; area: T; geo: string }
const contact = content.contact as Contact;
const [lat, lng] = contact.geo.split(',').map(Number);

/** Contact details come from the dashboard (or src/data/seed.json when it is not connected). */
export const SITE = {
  name: 'ElGebaly Dev',
  nameAr: 'الجبالي ديف',
  founder: { ar: 'أحمد عبد اللطيف', en: 'Ahmed Abdellatif' } as T,
  ...contact,
  /** A plain pin on the map: coordinates only, so no building or place name shows. */
  map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(contact.geo),
  lat, lng,
  geoLabel: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
};

export const wa = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
/** Internal link in the current language. */
export const to = (lang: Lang, path = '/') => (lang === 'en' ? `/en${path}` : path);
export const langPaths = () => [
  { params: { lang: undefined }, props: { lang: 'ar' as Lang } },
  { params: { lang: 'en' }, props: { lang: 'en' as Lang } },
];

export const UI = {
  ar: {
    work: 'أعمالنا', services: 'خدماتنا', about: 'مين إحنا', blog: 'مقالات', contact: 'تواصل معانا', home: 'الرئيسية',
    quote: 'اطلب عرض سعر', menu: 'القائمة', skip: 'انتقل للمحتوى', other: 'English', whatsapp: 'كلمنا على واتساب',
    visit: 'افتح الويب سايت', details: 'تفاصيل المشروع', allWork: 'شوف شغلنا', more: 'اعرف أكتر',
    waHello: 'أهلًا الجبالي ديف، عايز عرض سعر لويب سايت.',
    footer: 'تصميم وبرمجة ويب سايت لأصحاب البيزنس، من سموحة في الإسكندرية.',
  },
  en: {
    work: 'Work', services: 'Services', about: 'About', blog: 'Articles', contact: 'Contact', home: 'Home',
    quote: 'Request a quote', menu: 'Menu', skip: 'Skip to content', other: 'العربية', whatsapp: 'Message us on WhatsApp',
    visit: 'Open the website', details: 'Project details', allWork: 'See our work', more: 'Learn more',
    waHello: 'Hello ElGebaly Dev, I would like a quote for a website.',
    footer: 'Website design and development for businesses, from Smouha, Alexandria.',
  },
};
