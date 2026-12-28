import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { articleHref, available, bank, schedules, slugs } from '../src/data/national/financial-partner.ts';

const readPage = (path: string) => readFileSync(new URL('../dist' + path + 'index.html', import.meta.url),'utf8');

test('Lotusmiles campaign uses Vietnam dates and respects an early stop', () => {
  const offer = schedules.flight;
  assert(!available(offer, new Date('2025-12-25T16:59:59Z')));
  assert(available(offer, new Date('2025-12-25T17:00:00Z')));
  assert(available(offer, new Date('2026-12-25T16:59:59Z')));
  assert(!available(offer, new Date('2026-12-25T17:00:00Z')));
  for (const status of ['paused','exhausted'] as const) {
    assert(!available({...offer, status}, new Date('2026-12-14T06:00Z')));
  }
});

for (const lang of ['vi','en'] as const) {
  test('PVcomBank placements and one static Lotusmiles artwork · '+lang, () => {
    const home = readPage(lang==='vi' ? '/' : '/en/');
    for (const url of [bank.links.flight,bank.links.wow,bank.links.qr,bank.links.premier,bank.links.cards]) {
      assert(home.includes('href="'+url+'"'),url);
    }
    assert.equal(home.split('href="'+bank.links.flight+'"').length-1,2);
    assert.doesNotMatch(home,/STRATEGIC FINANCIAL PARTNER/i);
    assert(!home.includes(bank.links.terms));
    assert.equal(home.split(bank.logo).length-1, 3);
    assert.equal(home.split(bank.flightArt).length-1, 1);
    assert(home.includes(bank.premierArt));
    assert.doesNotMatch(home, /skybag|<button[^>]*data-offer-dot|\[bank( logo)?\]/i);
    assert(home.includes('data-bank-period='));
  });

  test('All four editorial links open local, labelled articles with three other stories · '+lang, () => {
    const home = readPage(lang==='vi' ? '/' : '/en/');
    const covers = {flight:'airport-lounge', dining:'meals-to-remember', stays:'furama-resort', cashless:'pvconnect'};
    const expected = {flight:bank.links.premier, dining:bank.links.wow, stays:bank.links.stays, cashless:bank.links.qr};
    const ids = Object.keys(slugs) as (keyof typeof slugs)[];
    for (const id of ids) {
      const path = articleHref(id,lang);
      assert(home.includes('href="'+path+'"'));
      const card = home.match(new RegExp('<article class="' + id + '"[^>]*>([\\s\\S]*?)</article>'))?.[1] ?? '';
      const photo = '/images/national-partner/home/' + covers[id] + '.webp';
      assert(card.includes('src="'+photo+'"') && card.includes('href="'+path+'"'), id);
      assert(readFileSync(new URL('../dist'+photo, import.meta.url)).length);
      const article = readPage(path);
      const opener = article.match(/<img [^>]*fetchpriority="high"[^>]*>/)?.[0] ?? '';
      assert(opener.includes('src="'+photo+'"'),path);
      assert.match(opener, /width="\d+" height="\d+" alt="[^"]+"/);
      if (id === 'dining') {
        const title = lang === 'vi' ? 'Những bữa ăn gây thương nhớ.' : 'Meals That Stay with You.';
        assert(card.includes(title) && article.includes(title));
        assert.match(opener, /width="1120" height="630"/);
      }
      const shareImage = article.match(/property="og:image" content="([^"]+)"/)?.[1];
      assert(shareImage && new URL(shareImage).pathname === photo, path);
      for (const key of ids) assert(!article.includes('/images/national-partner/'+slugs[key]+'.webp'));
      if (id!=='flight'||lang==='en') {
        for (const other of ids.filter(key=>key!==id)) {
          const anchor = article.split('href="'+articleHref(other,lang)+'"')[1]?.split('</a>')[0];
          assert(anchor?.includes('src="/images/national-partner/home/'+covers[other]+'.webp"'),path);
        }
      }
      assert(article.includes(lang==='vi'?'Đề xuất hợp tác thương hiệu':'Proposed branded editorial'));
      assert.equal(article.includes(bank.connectArt), id==='cashless');
      assert.equal(article.includes(bank.wowArt), id==='stays'||id==='dining');
      const isLounge = id==='flight' && lang==='vi';
      assert.equal(article.includes(bank.premierArt),id==='flight' && !isLounge);
      assert.equal(article.includes(bank.links.terms),id==='flight' && !isLounge);
      const destination = isLounge ? 'https://www.pvcombank.com.vn/san-pham/ca-nhan/dich-vu-the/the-tin-dung-quoc-te-pvcombank-premier-world#lead-form' : expected[id];
      assert(article.includes('href="'+destination+'"'));
      assert.doesNotMatch(article,/\[bank( logo)?\]/i);
      for (const other of ids.filter(key=>key!==id)) assert(article.includes('href="'+articleHref(other,lang)+'"'));
    }
  });
}

test('Vietnamese Before you fly keeps the lounge essay and single World offer in reading order', () => {
  const page = readPage(articleHref('flight', 'vi'));
  const order = [
    'Before you fly · Đà Nẵng', 'Trước chuyến bay rời Đà Nẵng', 'Ảnh minh họa',
    'Cánh cửa kính của PVcomBank', 'interior.webp', 'Cửa D3 · Tầng 2 · Nhà ga quốc nội T1',
    'Tôi vẫn hay nghĩ', 'Tôi chọn một góc', 'Lúc này tôi còn vài chục phút.', 'reception.webp',
    'Tôi vẫn thường nghĩ', 'Loa phát thanh', 'Đi xa bao nhiêu cũng được.', 'Tôi đứng dậy',
    'premier-world.png', 'Hội viên Ngân hàng Ưu tiên sở hữu thẻ', 'Đăng ký mở thẻ', 'Những câu chuyện khác',
  ];
  let index = -1;
  for (const line of order) {
    const next = page.indexOf(line, index + 1);
    assert(next > index, line);
    index = next;
  }
  const essay = page.slice(page.indexOf('class="story-layout shell"'), page.indexOf('<aside'));
  assert.equal(essay.match(/<p[ >]/g)?.length, 8);
  assert.match(essay, /class="story-scenes".*class="reading story-prose".*class="reception/s);
  assert.match(essay, /class="story-reflection story-prose".*class="last-thought".*class="story-signoff"/s);
  assert.doesNotMatch(essay, /Cả một năm dài|Ở bàn bên cạnh|Tôi nhìn ra ô cửa thêm một lần nữa/);
  assert.equal(page.split('Đi xa bao nhiêu cũng được.').length - 1, 1);
  assert.equal(page.split('#lead-form').length - 1, 1);
  assert.equal(page.split('https://danangairport.vn/vn/lounge-detail-page/lounges-detail?sid=618').length - 1, 2);
  assert.doesNotMatch(page, /<video|<dialog|hoàn tiền|cashback/i);
  const images = [...page.matchAll(/<img [^>]+>/g)];
  assert.equal(images.length, 4);
  for (const [img] of images) {
    assert.match(img, /width="\d+" height="\d+"/);
    assert.match(img, /alt="[^"]+"/);
    const path = img.match(/src="(\/[^"]+)"/)?.[1];
    assert(path && readFileSync(new URL('../dist'+path, import.meta.url)).length);
  }
  assert.match(page, /property="og:title" content="Khoảng lặng bình yên trước khi cất cánh"/);
  assert.match(page, /property="og:image" content="https:.*airport-lounge\.webp"/);
});

test('The Furama essay ends with a single linked resort banner in each language', () => {
  for (const lang of ['vi', 'en'] as const) {
    const page = readPage(articleHref('stays', lang));
    const essay = page.split('<article ')[1].split('class="n-shell more"')[0];
    const paragraphs = [...essay.matchAll(/<p(?: class="dek")?[^>]*>([^<]*)<\/p>/g)]
      .map(([tag, text]) => tag.includes('class="dek"') || !tag.includes('class=') ? text : '')
      .filter(Boolean);
    const starts = lang === 'vi'
      ? ['Chiếc xe đón khách', 'Resort được dựng', 'Bữa sáng được dọn', 'Người ta thường nói', 'Khi mặt trời hạ thấp', 'Đêm cuối, tôi']
      : ['The resort shuttle', 'The resort was built', 'Breakfast was served', 'People often say', 'As the sun sank', 'On the last night'];
    assert.equal(paragraphs.length, starts.length);
    starts.forEach((start, i) => assert(paragraphs[i].startsWith(start), start));
    assert.match(essay, lang==='vi' ? /Cầu Rồng.*đã dậy sớm để lo việc ấy cho mình\./s : /Dragon Bridge.*to see to it for us\./s);
    assert.doesNotMatch(essay, /<blockquote|<h2|Vẫn kịp một vòng nữa|Chiếc áo trên cành cây/);
    assert.doesNotMatch(essay, /(?:^|[\s>])(?:cô|she|her)(?=[\s.,<])|WOW · Travel|Quyền lợi và điều kiện|Benefits and eligibility|30%|Hạ Long|Ha Long Bay/i);
    const banner = essay.split('href="'+bank.links.stays+'"')[1]?.split('</a>')[0];
    assert(banner?.includes(bank.wowArt) && banner.includes('Furama Resort') && banner.includes('103–105'));
    assert.equal(essay.split(bank.links.stays).length-1,1);
    assert(!essay.includes('href="'+bank.links.travel+'"'));
    assert(essay.includes('data-bank-period='));
  }
});

test('Travel cashless keeps three uninterrupted paragraphs and the PVConnect links', () => {
  for (const lang of ['vi', 'en'] as const) {
    const page = readPage(articleHref('cashless', lang));
    const [story, guide] = page.split('<article ')[1].split('class="guide n-shell"');
    assert.doesNotMatch(story, /<blockquote|<h2|class="dek"|vỏ quýt|tangerine peel/i);
    const paragraphs = [...story.matchAll(/<p(?: data-astro-[^>]*)?>([^<]+)<\/p>/g)].map(m=>m[1]);
    assert.equal(paragraphs.length, 3);
    const starts = lang === 'vi'
      ? ['Chuyến đi bắt đầu ở Hà Nội', 'Xuống miền Trung', 'Đến Sài Gòn']
      : ['The trip began in Hanoi', 'By the time I reached central Vietnam', 'By Saigon'];
    starts.forEach((start, i) => assert(paragraphs[i].startsWith(start), start));
    assert(paragraphs[2].endsWith(lang === 'vi' ? 'dù đã đổi chỗ ở.' : 'though it had moved.'));
    assert(guide.includes(bank.connectArt) && guide.includes(bank.links.qr));
  }
});
