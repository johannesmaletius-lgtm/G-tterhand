// Echte Kartenansicht: gezielt fehlendes Original/Thumbnail simulieren, kein externer Dienst.
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const mime = { '.html':'text/html', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2', '.js':'text/javascript', '.webmanifest':'application/manifest+json' };
(async () => {
  const b = await chromium.launch();
  try {
    const page = await b.newPage({ viewport: { width:390, height:844 }, hasTouch:true, reducedMotion:'reduce' });
    let missing = new Set(['/bilder/zeus.webp']);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('http://goetterhand.test/**', async r => {
      const u = new URL(r.request().url()), name = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
      if (missing.has(u.pathname)) return r.fulfill({ status:404, body:'' });
      try { return await r.fulfill({ status:200, contentType:mime[path.extname(name)] || 'text/plain', body:readFileSync(path.join(root, name)) }); }
      catch { return r.fulfill({ status:404, body:'' }); }
    });
    await page.route(/^https?:\/\/(?!goetterhand\.test\/)/, r => r.abort());
    await page.goto('http://goetterhand.test/');
    await page.locator('[data-act="lexicon"]:visible').click();
    const choose = async name => {
      await page.fill('#lex-q', name);
      return page.locator(`#lexgrid [data-zone="lex"][data-cid="${name.toLowerCase()}"]`);
    };
    const seen = async (container, suffix) => {
      await container.scrollIntoViewIfNeeded();
      await container.locator('.c-art.img img').waitFor();
      const p = await container.locator('.c-art.img img').evaluate(i => ({ok:i.complete && i.naturalWidth > 0, url:new URL(i.src).pathname}));
      assert.equal(p.ok, true);
      assert.equal(p.url, suffix);
    };
    let card = await choose('Zeus');
    await seen(card, '/bilder-klein/zeus.webp');
    await card.tap();
    await seen(page.locator('#layer .detail'), '/bilder-klein/zeus.webp');
    await page.locator('#layer [data-act="close"]').first().click();
    card = await choose('Zeus');
    await seen(card, '/bilder-klein/zeus.webp');
    missing.clear(); await card.tap();
    await seen(page.locator('#layer .detail'), '/bilder/zeus.webp');
    await page.locator('#layer [data-act="close"]').first().click();
    missing = new Set(['/bilder-klein/medusa.webp']);
    card = await choose('Medusa');
    await seen(card, '/bilder/medusa.webp');
    missing = new Set(['/bilder-klein/hydra.webp', '/bilder/hydra.webp']);
    card = await choose('Hydra');
    await card.scrollIntoViewIfNeeded();
    await card.locator('.c-art img').waitFor({state:'detached'});
    assert.equal(await card.locator('.c-art svg').count(), 1);
    missing.clear();
    await choose('Leier');
    card = await choose('Hydra');
    await seen(card, '/bilder-klein/hydra.webp');
    assert.deepEqual(errors, []);
    console.log('ok Kartenlexikon: fehlendes Original → Thumbnail, umgekehrt, Rückkehr und erneuter Versuch');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
