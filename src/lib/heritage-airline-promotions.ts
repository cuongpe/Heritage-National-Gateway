import promotions from '../../docs/hoi-heritage/heritage-airline-promotions.json' with { type: 'json' };
import { translate, type Language, type Localized } from '../data/national/locale.ts';

type Promotion = (typeof promotions.entries)[number];

const copy = {
  group: ['Ưu đãi Vietnam Airlines', 'Vietnam Airlines offers'],
  source: ['Nguồn Vietnam Airlines', 'Source from Vietnam Airlines'],
  reference: ['Xem bài đăng tham khảo', 'View the archived post'],
  disclaimer: [promotions.disclaimer, 'Offers may change. Check the terms and final price with Vietnam Airlines before paying.'],
  expired: ['Chương trình đã qua hạn mua vé được công bố; vui lòng kiểm tra thông tin mới nhất trên kênh chính thức.', 'The published booking deadline has passed. Check Vietnam Airlines for the latest information.'],
  archived: ['Sự kiện 12.12 ngày {date} đã qua. Heritage chưa xác minh được mức ưu đãi, điều kiện ShopeePay hoặc hạn bay. Bạn có thể xem lại bài đăng của Vietnam Airlines để tham khảo.', 'The 12.12 event on {date} has passed. Heritage has not verified the discount, ShopeePay terms or travel dates. See the original Vietnam Airlines post for reference.'],
  partial: ['Mã nội địa APPDEAL đã qua hạn mua vé ({date}). Với chuyến quốc tế khởi hành từ Việt Nam, mã APPMAZING thuộc chương trình Quick Sale App giảm tới 10% giá vé theo điều kiện của Vietnam Airlines.', 'The booking deadline for domestic code APPDEAL ({date}) has passed. For international flights departing Vietnam, APPMAZING is part of Quick Sale App, which offers up to 10% off the base fare, subject to Vietnam Airlines’ terms.'],
  booking: ['Hạn mua vé', 'Booking deadline'],
  travel: ['Hạn bay', 'Travel deadline'],
  domestic: ['nội địa', 'domestic'],
  international: ['quốc tế từ Việt Nam', 'international from Vietnam'],
} satisfies Record<string, Localized>;

const vietnamAirlines = /\b(?:vietnam\s*airlines|vna)\b/;
const ticketOffer = /\b(?:dat ve|mua ve|ve may bay|gia ve|ma giam gia|uu dai ve|flight discount|fare discount|book flights?|flight deals?)\b/;
const namedCampaigns: Record<string, RegExp> = {
  'thu-nam-ruc-ro': /\bthu (?:nam|5) ruc ro\b/,
  'quick-sale-app': /\b(?:quick sale app|appdeal|appmazing)\b/,
  'lucky-monday': /\blucky monday\b/,
  'weekend-sales': /\bweekend sales?\b/,
  'sale-12-12': /^(?:(?:sale|uu dai) )?(?:12 12|1212)$|\b(?:sale|uu dai) (?:12 12|1212)\b/,
};

export const airlinePromotionGroup = copy.group;

export const financialPartnerAd = {
  label: promotions.ads.label,
  text: promotions.ads.text_template,
  conditions: promotions.ads.conditions,
};

export function airlinePromotionQuestions(lang: Language) {
  return promotions.entries.map(entry => lang === 'en' ? entry.question_en : entry.question);
}

export type AirlinePromotionReply = {
  text: string;
  status: 'current' | 'partial' | 'expired' | 'archived';
  source: { url: string; label: string };
  disclaimer?: string;
};

const normalize = (text: string) => text.toLowerCase().normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();

function matchPromotion(query: string): Promotion | undefined {
  const exact = promotions.entries.find(entry =>
    [entry.question, entry.question_en].some(question => normalize(question) === query));
  if (exact) return exact;

  const named = promotions.entries.filter(entry => namedCampaigns[entry.id]?.test(query));
  if (named.length === 1) return named[0];
  if (named.length > 1 || !(vietnamAirlines.test(query) || ticketOffer.test(query))) return undefined;

  const aliases = promotions.entries.filter(entry =>
    entry.aliases.some(alias => ` ${query} `.includes(` ${normalize(alias)} `)));
  if (aliases.length === 1) return aliases[0];
  if (aliases.length > 1) return undefined;

  if (/\bthu (?:ba|3)\b/.test(query) && /\b(?:app|ung dung)\b/.test(query)) {
    return promotions.entries.find(entry => entry.id === 'quick-sale-app');
  }
  if (/\bcuoi tuan\b/.test(query) && /\b(?:giam|uu dai|khuyen ma[iy])\b/.test(query)) {
    return promotions.entries.find(entry => entry.id === 'weekend-sales');
  }
  return undefined;
}

const vietnamDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
const formatDate = (date: string) => date.split('-').reverse().join('/');

export function getAirlinePromotionReply(question: string, lang: Language, now = new Date()): AirlinePromotionReply | undefined {
  const query = normalize(question);
  const entry = matchPromotion(query);
  if (!entry) return undefined;

  const t = (value: Localized) => translate(value, lang);
  const date = vietnamDate.format(now);
  const domesticOnly = /\b(?:appdeal|noi dia|domestic)\b/.test(query)
    && !/\b(?:appmazing|quoc te|international)\b/.test(query);
  const domesticDeadline = entry.purchase_deadline_domestic;
  const domesticExpired = Boolean(domesticDeadline && date > domesticDeadline);
  const archived = entry.archived === true;
  const expired = date > entry.purchase_deadline || (domesticOnly && domesticExpired);
  const status = archived ? 'archived' : expired ? 'expired' : domesticExpired ? 'partial' : 'current';

  const deadline = (label: Localized, value: string, market?: Localized) =>
    `${t(label)}${market ? ` (${t(market)})` : ''} · ${formatDate(value)}`;
  const deadlines = [
    domesticDeadline && deadline(copy.booking, domesticDeadline, copy.domestic),
    !(domesticOnly && domesticDeadline) && deadline(copy.booking, entry.purchase_deadline, domesticDeadline ? copy.international : undefined),
    entry.travel_deadline_domestic && deadline(copy.travel, entry.travel_deadline_domestic, entry.travel_deadline_international ? copy.domestic : undefined),
    !domesticOnly && entry.travel_deadline_international && deadline(copy.travel, entry.travel_deadline_international, copy.international),
  ].filter(Boolean).join('\n');

  let answer = lang === 'en' ? entry.answer_en : entry.answer;
  if (status === 'archived') {
    answer = t(copy.archived).replace('{date}', formatDate(entry.purchase_deadline));
  } else if (status === 'expired') {
    answer = `${t(copy.expired)}\n\n${deadlines}`;
  } else if (status === 'partial') {
    answer = `${t(copy.partial).replace('{date}', formatDate(domesticDeadline!))}\n\n${deadlines}`;
  }

  return {
    text: answer,
    status,
    source: {
      label: `${t(copy.source)} · ${archived && lang === 'en' ? t(copy.reference) : lang === 'en' ? entry.title : entry.source_label}`,
      url: entry.source,
    },
    disclaimer: status === 'current' || status === 'partial' ? t(copy.disclaimer) : undefined,
  };
}
