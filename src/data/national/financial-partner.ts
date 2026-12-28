import type { Language } from './locale';

const wow = 'https://www.pvcombank.com.vn/khuyen-mai/uu-dai-wow';
const travel = wow + '/du-lich-giai-tri';
export const bank = {
  name: 'PVcomBank',
  logo: '/images/pvcombank/logo.png',
  wowArt: '/images/pvcombank/wow.png',
  connectArt: '/images/pvcombank/pvconnect.png',
  premierArt: '/images/pvcombank/premier.jpg',
  flightArt: '/images/pvcombank/lotusmiles.jpg',
  links: {
    wow, travel,
    qr: 'https://www.pvcombank.com.vn/san-pham/ca-nhan/ngan-hang-so/thanh-toan-qua-qr-code',
    premier: 'https://premier.pvcombank.com.vn/',
    cards: 'https://premier.pvcombank.com.vn/vi/san-pham-giao-dich',
    lounge: 'https://www.pvcombank.com.vn/static/DKDK/Premier_Lounge_2026.pdf',
    flight: travel + '/vietnam-airlines-bsv',
    terms: 'https://www.pvcombank.com.vn/upload/documents/lead_form_custom/THE-LE-lead_form_bong_sen_vang.pdf',
    dining: wow + '/am-thuc/madame-lam',
    stays: travel + '/furama-resort',
  }
} as const;

export const slugs = {
  flight: 'before-you-fly', dining: 'dine-and-discover',
  stays: 'stay-beautifully', cashless: 'travel-cashless',
} as const;
export type PrivilegeGroup = keyof typeof slugs;
export function articleHref(id: PrivilegeGroup, lang: Language) {
  return '/privileges/' + slugs[id] + (lang === 'en' ? '/en/' : '/');
}

type Schedule = { status: 'enabled' | 'paused' | 'exhausted'; start?: string; end: string };
// Pause immediately and rebuild on notice of budget exhaustion. No bank feed.
export const schedules: Record<'flight' | 'dining' | 'stays', Schedule> = {
  flight: { status: 'enabled', start: '2025-12-26', end: '2026-12-25' },
  dining: { status: 'enabled', end: '2027-06-30' },
  stays: { status: 'enabled', start: '2026-09-28', end: '2027-09-28' },
};
export function available(period: Schedule, now = new Date()) {
  const day = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Ho_Chi_Minh'}).format(now);
  return period.status === 'enabled' && (!period.start || period.start <= day) && day <= period.end;
}
