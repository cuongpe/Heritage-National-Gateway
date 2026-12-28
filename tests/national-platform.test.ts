import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { destinations } from '../src/data/destinations/index.ts';
import { places } from '../src/data/destinations/hanoi/places.ts';
import { prototypePlaces } from '../src/data/destinations/hanoi/imap-prototype.ts';
import { destinationRoutes } from '../src/lib/destination-routes.ts';

const built = (path: string) => new URL('../dist' + path + 'index.html', import.meta.url);
const read = (path: string) => readFileSync(built(path), 'utf8');

test('Hanoi uses stable scoped place IDs and its explorer derives core records from the same catalog', () => {
  const keys = prototypePlaces.map(place => place.cityId + ':' + place.slug);
  assert.equal(new Set(keys).size, keys.length);
  assert(prototypePlaces.every(place => place.cityId === destinations.hanoi.id));
  for (const place of places) {
    const explorerPlace = prototypePlaces.find(entry => entry.slug === place.slug);
    assert.equal(explorerPlace?.cityId, place.cityId);
    assert.equal(explorerPlace?.name, place.name);
    assert.deepEqual(explorerPlace?.coordinates, place.coordinates);
  }
});

test('bilingual Gateway and selection routes keep guest access to Hải Phòng on the same origin', () => {
  const base = 'https://heritage-vietnam-imap.minhtudo.chatgpt.site';
  for (const path of ['/', '/heritage-listing/', '/am-thuc/', '/luu-tru/']) {
    for (const lang of ['vi','en']) {
      const route = path + (lang === 'en' ? 'en/' : '');
      const html = read(route);
      assert(html.includes('noindex, nofollow'), route);
      assert(html.includes('<html lang="' + lang + '"'), route);
      assert(html.includes('rel="canonical" href="' + base + route + '"'), route);
      assert(!html.includes('/national-preview') && !html.includes('href="/hanoi/'), route);
      assert(html.includes('href="' + path + '" hreflang="vi"'), route);
      assert(html.includes('href="' + path + 'en/" hreflang="en"'), route);
      assert.equal(html.split('<dialog id="heritage-drawer"').length, 2);
    }
  }
  for (const prefix of ['hanoi','ninh-binh','imap','national-preview']) {
    assert(!existsSync(built('/' + prefix + '/')));
  }
  assert.equal(destinations['ninh-binh'].status, 'draft');
  assert.equal(destinationRoutes('hanoi').home, 'https://heritage-imap-ha-noi.minhtudo.chatgpt.site/hanoi/');
  for (const suffix of ['', 'en/']) {
    const html = read('/' + suffix);
    assert(html.includes('id="explore-vietnam"'));
    assert(!html.includes('heritage-haiphong-imap.minhtudo.chatgpt.site'));
    for (const path of ['/heritage-listing/', '/am-thuc/', '/luu-tru/']) assert(html.includes('href="' + path + suffix + '"'));
    for (const url of [
      'https://heritage-imap-ha-noi.minhtudo.chatgpt.site/hanoi/',
      'https://heritage-imap-ninh-binh.minhtudo.chatgpt.site/',
      '/haiphong/',
      '/haiphong/#download',
    ]) assert(html.includes('href="' + url + '"'));
  }
});

test('the public Food Tour renders its own content, download links and local assets', () => {
  const {home, map} = destinationRoutes('hai-phong');
  assert.equal(home, '/haiphong/');
  assert.equal(map, home + '#food-map');
  const html = read(home);
  for (const id of ['food-map', 'heritage-tips', 'story', 'download']) {
    assert(html.includes('id="' + id + '"'), id);
  }
  assert(!html.includes('heritage-haiphong-imap.minhtudo.chatgpt.site'));
  assert(!html.includes('http-equiv="refresh"'));
  assert(html.includes('href="https://heritage-vietnam-imap.minhtudo.chatgpt.site/"'));
  for (const asset of ['site.css', 'site.js', 'config.js', 'assets/qr-ios.svg', 'assets/qr-android.svg', 'assets/smart-haiphong-food-map.webp']) {
    assert(existsSync(new URL(asset, built(home))), asset);
  }
});

test('Hải Phòng opens with the story and retains exactly one map, promotion, dish picker and tips section', () => {
  const html = read('/haiphong/');
  const main = html.match(/<main>([\s\S]*?)<\/main>/)?.[1] ?? '';
  assert.deepEqual([...main.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]),
    ['story', 'food-map', 'download', 'food', 'heritage-tips']);
  assert.match(main, /<a href="\/haiphong\/heritage-stories\/huong-vi-cua-mot-thanh-pho\/"[^>]*class="story-hero"[^>]*>[\s\S]*?Khám phá câu chuyện\s*<\/span>\s*<\/a>/);
  assert.doesNotMatch(main, /<video|class="longform"|final-download|cinema\.jpg/);
  const cover = main.split('</section>')[0]!;
  assert.match(cover, /HERITAGE <b>STORIES<\/b>[^]*?Hương vị<\/em> của một thành phố[^]*?THE TASTE OF A PORT CITY/);
  assert.match(cover, /haiphong-collage\.webp/);
  assert.doesNotMatch(cover, /Ăn một vòng|Mở Food Map|Food Tour/);
  assert.match(html, /href="#food-map">Food Map<\/a>/);
  assert.match(html, /class="n-header-brands"[^]*?class="n-brand"[^]*?hai-phong-city\.webp/);
  assert.equal(html.match(/class="button btn-small download-trigger smart-download"/g)?.length, 3);
  assert(html.includes('Tải ứng dụng Smart Hải Phòng'));
  assert.equal(main.split('Cài app ngay, nhận voucher miễn phí').length, 2);
  assert.equal(main.match(/data-article="/g)?.length, 3);
  assert.match(main, /chỉ là dữ liệu mẫu/);
});

test('Heritage Stories owns the film and four illustrated dish links back to Food Map', () => {
  const path = '/haiphong/heritage-stories/huong-vi-cua-mot-thanh-pho/';
  const html = read(path);
  const origin = 'https://heritage-vietnam-imap.minhtudo.chatgpt.site';
  assert(html.includes('rel="canonical" href="' + origin + path + '"'));
  assert(html.includes('property="og:image" content="' + origin + '/haiphong/assets/cinema.jpg"'));
  for (const key of ['<video', 'data-story-video', 'id="bowl-art"', 'id="art-noodles"', 'id="art-crab"',
    'id="art-herbs"', 'id="art-steam"', 'class="nem-art"', 'class="pull-quote"', 'class="story-close"']) {
    assert(html.includes(key), key);
  }
  assert.deepEqual([...html.matchAll(/href="\/haiphong\/\?dish=([\w-]+)#food-map" data-dish="\1"/g)].map(m => m[1]),
    ['banh-mi-cay', 'nem-cua-be', 'bun-ca-cay', 'dua-dam']);
  assert.match(html, /href="\/haiphong\/#food-map"[^>]*>Trở lại Food Map/);
  assert.doesNotMatch(html, /id="food-map"|id="download"/);
  for (const route of ['/haiphong/',path]) {
    const prefix = route === path ? '/haiphong/' : '';
    const page = read(route);
    const links = [path, ...['#food-map','#download','#food','#heritage-tips'].map(fragment => prefix + fragment)];
    for (const block of ['mobile-nav','desktop-nav','footer-inner']) {
      const body = page.split('class="' + block + '"')[1]!.split(block === 'footer-inner' ? '</footer>' : '</nav>')[0]!;
      assert.deepEqual([...body.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(url => links.includes(url!)), links);
    }
  }
});
