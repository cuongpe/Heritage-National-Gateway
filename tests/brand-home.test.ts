import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

test('All Gateway pages expose their approved accessible home logos', () => {
  const root = new URL('../dist/', import.meta.url);
  const pages = readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter(file => file === 'index.html' || file.endsWith('/index.html') || file.endsWith('\\index.html'));
  assert.equal(pages.length, 18);
  for (const page of pages) {
    const html = readFileSync(new URL(page.replaceAll('\\', '/'), root), 'utf8');
    if (page.replaceAll('\\', '/').startsWith('haiphong/')) {
      const brand = html.match(/<header[^>]*>[\s\S]*?<\/header>/)?.[0] ?? '';
      assert.equal(brand.match(/class="n-brand"/g)?.length, 1);
      assert(brand.includes('href="https://heritage-vietnam-imap.minhtudo.chatgpt.site/" aria-label="Heritage Vietnam iMAP — Trang chủ toàn quốc"'));
      assert(brand.includes('VIETNAM iMAP'));
      continue;
    }
    if (page.replaceAll('\\', '/') === 'privileges/before-you-fly/index.html') {
      const masthead = html.match(/<header class="masthead shell">([\s\S]*?)<\/header>/)?.[1] ?? '';
      assert.equal(masthead.match(/class="wordmark"/g)?.length, 1);
      assert(masthead.includes('href="/#heritage-privileges">Heritage <em>Privileges</em>'));
      assert(readFileSync(new URL('index.html', root), 'utf8').includes('id="heritage-privileges"'));
      continue;
    }
    const header = html.match(/<header class="n-header"[^>]*>[\s\S]*?<\/header>/)?.[0] ?? '';
    const links = [...header.matchAll(/<a\b(?=[^>]*aria-label="Heritage Vietnam iMAP")[^>]*>([\s\S]*?)<\/a>/g)];
    assert.equal(links.length, 1, page + ': one National header brand');
    assert(links[0]![1]!.includes('n-heritage-logo'), page + ': National wordmark');
    assert(!links[0]![1]!.includes('VIETNAM iMAP'), page + ': separate language label');
    assert.match(header, /class="n-locale"[^>]*>\s*<small[^>]*>VIETNAM iMAP<\/small>\s*<nav class="n-language"/);
    assert.equal(header.match(/VIETNAM iMAP/g)?.length, 1);
    const expected = /^(?:en[/\\])?index\.html$/.test(page) ? '#top' : page.includes('/en/') ? '/en/' : '/';
    assert(links[0]![0].includes('href="' + expected + '"'), page + ': National home path');
  }
});
