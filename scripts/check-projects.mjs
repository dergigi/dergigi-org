import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.env.TEST_URL || 'http://localhost:4174';
const catalog = JSON.parse(await readFile(new URL('../data/projects.json', import.meta.url), 'utf8'));
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const menu = page.getByRole('navigation', { name: 'Main navigation' });
  for (const route of ['/', '/projects']) {
    const response = await page.goto(`${base}${route}`);
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await menu.locator('a').evaluateAll(as => as.map(a => a.textContent.trim())), ['Apps', 'Games', 'Podcast', 'About', '']);
    const home = route === '/';
    if (home) assert.deepEqual(await page.locator('#projects .product-copy h3').allTextContents(), ['Feather', 'Goop', 'Boris', 'ants']);
    if (!home) {
      assert.deepEqual(await page.locator('#apps h3').allTextContents(), ['Observatory for Syncthing', 'FishyFishy']);
      assert.deepEqual(await page.locator('#apps h3 img').evaluateAll(images => images.map(i => i.getAttribute('src'))),
        ['/images/observatory.svg', '/images/fishyfishy-icon.png']);
      assert.deepEqual(await page.locator('#apps .showcase-observatory .app-links a').evaluateAll(links => links.map(a => a.getAttribute('href'))), [
        'https://github.com/dergigi/syncthing-observatory#install',
        'https://aur.archlinux.org/packages/syncthing-observatory',
        'https://github.com/dergigi/syncthing-observatory',
        '/images/observatory-demo.png',
      ]);
      assert.deepEqual(await page.locator('#apps .showcase-fishyfishy .app-links a').evaluateAll(links => links.map(a => a.href)), [
        'https://zapstore.dev/apps/org.dergigi.fishyfishy',
        'https://github.com/dergigi/fishyfishy/releases/latest',
        'https://github.com/dergigi/fishyfishy',
      ]);
    }
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      const description = await page.locator(selector).getAttribute('content');
      assert.equal(description.includes('FishyFishy'), !home);
      assert.equal(description.includes('Observatory for Syncthing'), !home);
      assert.doesNotMatch(description, /built on nostr/i);
    }
    assert.deepEqual(await menu.locator('a').evaluateAll(as => as.map(a => a.getAttribute('href'))), [home ? '#projects' : '/#projects', '/projects#games', home ? '#podcast' : '/#podcast', home ? '#about' : '/#about', 'https://ants.sh/p/dergigi.com']);
    for (const width of [1440, 1024, 768, 390, 375, 360, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow: ${route} at ${width}`);
      assert.ok(await page.evaluate(() => {
        const name = document.querySelector('header .wordmark').getBoundingClientRect();
        return document.querySelector('header nav').getBoundingClientRect().left - name.right >= 8;
      }), `Header overlap: ${route} at ${width}`);
    }
  }
  await page.reload();
  await page.getByRole('heading', { name: 'More projects', exact: true }).waitFor();
  assert.equal(await page.locator('.directory-intro h1 + p:has(+ nav)').textContent(),
    'I like to go for walks. Sometimes I come home with a pocket full of voice memos. Sometimes my daughter has an idea for a game. That’s how you end up with a transcription tool and a ski-jumping penguin on the same page.');
  assert.deepEqual(await page.locator('.directory-section h2 + .directory-lead').allTextContents(),
    catalog.map(category => category.description));
  assert.match(await page.locator('#games .directory-lead').textContent(), /daughter.*Fly Pingu Fly.*designed/);
  assert.doesNotMatch(await page.locator('#games .directory-list').textContent(), /daughter/i);
  assert.equal(await page.locator('.directory-list li').count(), 12);
  await page.locator('.project-art img, #apps h3 img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const link of await page.locator('#apps .app-links a').all()) {
      await link.scrollIntoViewIfNeeded();
      assert.ok(await link.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === el;
      }), 'App links should be independently clickable');
    }
    for (const art of await page.locator('.project-art').all()) {
      await art.scrollIntoViewIfNeeded();
      assert.ok(await art.evaluate(el => {
        const rect = el.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
        return hit?.closest('a') === el.closest('li').querySelector('a');
      }), 'Artwork should open its project');
    }
  }
  assert.equal(await page.title(), 'More projects — dergigi');
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
    assert.equal(await page.locator(selector).getAttribute('content'), 'More projects — dergigi');
  }
  assert.deepEqual(await page.locator('#little-nostr-things .directory-list a').allTextContents(), ['GM Gallery', 'Dear Nostr', 'nihao']);
  assert.deepEqual(await page.locator('#tools .directory-list a').allTextContents(), ['VibeLine']);
  for (const name of ['FishyFishy', 'Observatory for Syncthing', 'GM Gallery', 'Dear Nostr', 'nihao', 'VibeLine']) {
    assert.equal(await page.locator('main').getByRole('link', { name, exact: true }).count(), 1);
  }
  assert.deepEqual(await page.locator('#services .directory-list a').allTextContents(), ['Castr.me', 'njump.to', 'NAAN']);
  assert.equal(await page.getByRole('link', { name: 'NAAN', exact: true }).getAttribute('href'), 'https://naan.dergigi.com/');
  for (const name of ['Feather', 'Goop', 'Boris', 'ants']) {
    assert.equal(await page.locator('.directory-list').getByRole('link', { name, exact: true }).count(), 0);
  }

  assert.deepEqual(await page.locator('.directory-section').evaluateAll(sections => sections.map(s => s.id)), ['apps', 'little-nostr-things', 'tools', 'services', 'games']);
  assert.deepEqual(await page.getByRole('navigation', { name: 'Project categories' }).locator('a').allTextContents(), ['Apps', 'Little nostr things', 'Tools', 'Services', 'Games']);
  for (const name of ['Lookmarks', 'Bubbles', 'Purple Tree', 'Graph Hopper', 'Columns', 'Flower Wall', 'The Bitcoin Times', 'Citadel21', '21ism', 'Reckless VR', 'Human B', 'Sentinel for iOS', 'Bitcoin Improvement Proposals']) {
    assert.equal(await page.locator('main').getByRole('link', { name, exact: true }).count(), 0);
  }
  for (const category of catalog) {
    for (const project of category.projects) {
      assert.equal(await page.locator(`#${category.id} .directory-list`).getByRole('link', { name: project.name, exact: true }).getAttribute('href'), project.url);
    }
  }
  assert.equal(await page.locator('.directory-list').getByRole('link', { name: /OpenSats|Sovereign Engineering/ }).count(), 0);
  assert.deepEqual(await page.locator('#games .directory-list a').allTextContents(), ['Fly Pingu Fly', 'Unicorn vs Snakes', 'Pegasus']);
  for (const category of catalog) {
    await page.getByRole('navigation', { name: 'Project categories' }).getByRole('link', { name: category.title, exact: true }).click();
    assert.equal(new URL(page.url()).hash, `#${category.id}`);
  }
  for (const [label, hash] of [['Apps', '#projects'], ['Podcast', '#podcast'], ['About', '#about']]) {
    await page.goto(`${base}/projects`);
    await menu.getByRole('link', { name: label, exact: true }).click();
    await page.waitForURL(`${base}/${hash}`);
    assert.equal(await page.locator(hash).count(), 1);
  }
  await page.locator('#about').getByRole('link', { name: 'More projects', exact: true }).click();
  await page.waitForURL(`${base}/projects`);
  for (const route of ['/', '/projects']) {
    await page.goto(`${base}${route}`);
    await menu.getByRole('link', { name: 'Games', exact: true }).click();
    await page.waitForURL(`${base}/projects#games`);
    assert.equal(await page.locator('#games .directory-list a').count(), 3);
  }
  await page.goto(`${base}/projects`);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: '/tmp/directory-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.screenshot({ path: '/tmp/directory-mobile.png' });
  await page.locator('#games').scrollIntoViewIfNeeded();
  await page.locator('#games').screenshot({ path: '/tmp/directory-games-mobile.png' });
  assert.deepEqual(errors, []);
  console.log('Verified both pages: 12 entries, 5 categories, 3 games, all menu destinations, About link, direct load, refresh, anchors, and layouts at 320–1440px.');
} finally { await browser.close(); }
