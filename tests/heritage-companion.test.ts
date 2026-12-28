import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCompanionReply } from '../src/lib/heritage-companion.ts';
import { companionPrompts } from '../src/data/national/companion.ts';
import { airlinePromotionQuestions, financialPartnerAd, getAirlinePromotionReply } from '../src/lib/heritage-airline-promotions.ts';
import { answerHeritage } from '../src/lib/hoi-heritage.ts';

test('national companion gives curated suggestions for the five sample questions in VI and EN', async () => {
  for (const prompt of companionPrompts) {
    for (const [index, lang] of (['vi', 'en'] as const).entries()) {
      const reply = await getCompanionReply(prompt.question[index], lang);
      assert.equal(reply.kind, 'editorial', prompt.id + ' ' + lang);
      assert.equal(reply.href, prompt.id === 'hanoi' ? 'https://heritage-imap-ha-noi.minhtudo.chatgpt.site/hanoi/heritage-mach-ban/' : '#destination-' + prompt.id);
    }
  }
});

test('national companion reuses Hanoi rules without claiming live or unsupported information', async () => {
  const question = 'Hà Nội trong 1 ngày';
  const reply = await getCompanionReply(question, 'vi');
  assert.equal(reply.kind, 'scripted');
  assert.equal(reply.text, answerHeritage(question).reply);
  const live = await getCompanionReply('Giá vé hôm nay ở Ninh Bình?', 'vi');
  assert(!live.kind);
  assert.match(live.text, /chưa có thông tin thời gian thực/);
  const unsupported = await getCompanionReply('Du lịch Đà Nẵng có gì?', 'vi');
  assert(!unsupported.kind);
  assert.match(unsupported.text, /chưa có dữ liệu biên tập/);
});

test('national companion declines non-travel and foreign travel questions', async () => {
  for (const question of ['Viết code ở Hà Nội', 'Du lịch Nhật Bản', 'Giải phương trình']) {
    const reply = await getCompanionReply(question, 'vi');
    assert.equal(reply.href, undefined);
    assert.match(reply.text, /chỉ chuyên mách bạn những điều thú vị về du lịch và khám phá Việt Nam/);
  }
});

test('airline quick prompts and named variations use the curated reply with a source', async () => {
  const prompts = airlinePromotionQuestions('vi');
  assert.equal(prompts.length, 5);
  const now = new Date('2026-12-13T03:00:00Z');
  const variations = [
    'Thu 5 ruc ro giảm mấy phần trăm?',
    'Mã APPMAZING dùng thế nào?',
    'Lucky Monday giảm chọn chỗ phải không?',
    'VNA cuối tuần mua vé có giảm không?',
    'Vietnam Airlines có ưu đãi ShopeePay không?',
  ];
  for (const [index, prompt] of prompts.entries()) {
    const reply = getAirlinePromotionReply(prompt, 'vi', now)!;
    assert.equal(getAirlinePromotionReply(variations[index], 'vi', now)?.source.url, reply.source.url);
    assert.match(reply.source.url, /^https:\/\/www\.(vietnamairlines\.com|facebook\.com\/VietnamAirlines\/)/);
    assert.match(reply.source.label, /Nguồn Vietnam Airlines/);
    assert(!reply.text.includes(financialPartnerAd.text));
    assert.equal((await getCompanionReply(prompt, 'vi')).promotion?.source.url, reply.source.url);
    assert.equal(getAirlinePromotionReply(airlinePromotionQuestions('en')[index], 'en', now)?.source.url, reply.source.url);
  }
  assert.equal(getAirlinePromotionReply('Ưu đãi cuối tuần ở khách sạn Ninh Bình?', 'vi', now), undefined);
  assert.equal(getAirlinePromotionReply('Du lịch Hà Nội ngày 12.12 nên đi đâu?', 'vi', now), undefined);
  assert.equal((await getCompanionReply('Viết code cho Lucky Monday', 'vi')).promotion, undefined);
});

test('promotion booking limits are inclusive and switch at midnight in Vietnam', () => {
  for (const [question, lastDay] of [
    ['Weekend Sales', '27'],
    ['Lucky Monday', '28'],
    ['APPDEAL', '29'],
    ['Thứ Năm Rực Rỡ', '31'],
    ['APPMAZING', '31'],
  ]) {
    const before = new Date(`2026-12-${lastDay}T16:59:59Z`);
    const after = new Date(before.getTime() + 1000);
    const deadline = getAirlinePromotionReply(question, 'vi', before);
    assert.equal(deadline?.status, question === 'APPMAZING' ? 'partial' : 'current', question);
    const expired = getAirlinePromotionReply(question, 'vi', after)!;
    assert.equal(expired.status, 'expired', question);
    assert.match(expired.text, /^Chương trình đã qua hạn mua vé được công bố/);
    assert.match(expired.text, new RegExp(`${lastDay}/12/2026`));
    assert.match(expired.text, /Hạn bay/);
    assert.doesNotMatch(expired.text, /giảm tới|giảm đến/);
  }

  const app = getAirlinePromotionReply('Quick Sale App', 'vi', new Date('2026-12-30T00:00:00Z'))!;
  assert.equal(app.status, 'partial');
  assert.match(app.text, /APPDEAL đã qua hạn mua vé/);
  assert.match(app.text, /APPMAZING/);
  assert.match(app.text, /31\/12\/2026/);
  const archived = getAirlinePromotionReply('12.12', 'vi', new Date('2026-12-13T00:00:00Z'))!;
  assert.equal(archived.status, 'archived');
  assert.match(archived.text, /12\/12\/2026 đã qua.*chưa xác minh/);
  assert.doesNotMatch(archived.text, /\d%/);
});

test('the shared financial partner card uses the unbranded copy', () => {
  assert.equal(financialPartnerAd.label, 'QUẢNG CÁO · ĐỐI TÁC TÀI CHÍNH');
  assert.equal(financialPartnerAd.text, 'Thanh toán bằng thẻ [Tên ngân hàng/thẻ] để tích điểm dặm bay.');
  assert.match(financialPartnerAd.conditions, /Chưa có ngân hàng hoặc thẻ tài trợ được xác nhận/);
});
