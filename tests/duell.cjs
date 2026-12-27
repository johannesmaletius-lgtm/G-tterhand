// Zwei bis drei Handys spielen über einen eigenen kleinen Vermittler ganze Partien gegeneinander.
// NODE_PATH="$(npm root -g)" node tests/duell.cjs [bildordner] [gunst|wahl|drei|abbruch|enthuellung|einzeln|offline]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict'), vermittler = require('./vermittler.cjs');
const out = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null, only = process.argv[3], root = path.resolve(__dirname, '..');
const TYP = { '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/`, v = await vermittler(), b = await chromium.launch(), errs = [];
  const handy = async (name, o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, hasTouch: true, reducedMotion: o.bewegt ? 'no-preference' : 'reduce', deviceScaleFactor: 1 });
    await c.addInitScript(u => { window.GH_BROKERS = [u]; }, v.url);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && errs.push(name + ': ' + m.text())); p.setDefaultTimeout(12000); p.name = name; return p;
  };
  const act = (p, a) => p.locator(`[data-act="${a}"]:visible`).last().click();
  const fotos = new Set();
  const shot = async (p, n) => { if (out && !fotos.has(n)) { fotos.add(n); // jedes Bild nur einmal
    await p.waitForTimeout(250); await p.screenshot({ path: path.join(out, `duell-${n}.png`) }); } };
  const raum = async (opt, namen = ['Hera', 'Zeus'], o = {}) => {
    const A = await handy(namen[0], o); await A.goto(url); await act(A, 'online'); await A.fill('#mein-name', namen[0]); await shot(A, 'start'); await act(A, 'host');
    await A.waitForSelector('.qr .big'); const code = (await A.textContent('.qr .big')).trim(); await shot(A, 'raum'); const G = [];
    for (const n of namen.slice(1)) {
      const p = await handy(n, o); await p.goto(url + '#raum=' + code); assert.equal(await p.inputValue('#raumcode'), code); await p.fill('#mein-name', n); await shot(p, 'beitreten'); await act(p, 'join');
      await A.waitForSelector(`#online .who:has-text("${n}") .live:has-text("verbunden")`); await p.waitForSelector(`h2:has-text("${namen[0]}")`); G.push(p);
    }
    for (const [k, w] of Object.entries(opt)) { if (k === 'endat' && !await A.locator('#fein[open]').count()) await A.click('#fein summary'); await A.click(`[data-act="${k}"][data-v="${w}"]`); }
    await shot(A, 'raum-voll'); await shot(G[0], 'warten');
    return { A, G, code, alle: [A, ...G] };
  };
  const los = async R => { await act(R.A, 'net-go'); for (const p of R.alle) await p.waitForSelector('#scr-game:not([hidden]) #hand .card, .pack .card'); };
  // eine sinnvolle Aktion, falls gerade eine möglich ist
  let schritte = 0;
  const zug = async (p, gunst) => { const t = Date.now(), r = await zug1(p, gunst); if (process.env.ZEIT) console.log(p.name, r, Date.now() - t, 'ms', (await p.textContent('#status')).slice(0, 60)); return r; };
  const zug1 = async (p, gunst = true) => {
    const da = s => p.locator(s).first().isVisible();
    if (await da('[data-act="look-pick"]')) { await shot(p, 'weitblick'); await p.locator('[data-act="look-pick"]').first().click(); return true; }
    if (await da('#layer .darum')) return false;
    if (await da('#layer h2:has-text("Die Hand von")')) { await shot(p, 'orakel'); assert.equal(await p.locator('#layer .res-cards .card:not(.back)').count(), 7); await act(p, 'close'); return true; }
    if (await da('.pack .card.can')) { await p.locator('.pack .card.can').first().tap(); if (!schritte) await shot(p, 'karte'); await act(p, 'pick'); schritte++; return true; }
    if (gunst && await da('.fav.ready')) {
      await p.locator('.fav.ready').first().click(); if (await da('[data-act="fav-use"]')) { await shot(p, 'gunst'); await p.locator('[data-act="fav-use"]').first().click(); return true; }
      await p.keyboard.press('Escape');
    }
    if (await da('#deck.can')) { schritte++; const offen = p.locator('#mid .card.can[data-zone="discard"]'); if (schritte % 3 === 0 && await offen.count()) { await offen.first().tap(); await act(p, 'take'); } else await p.click('#deck'); return true; }
    if (await da('#hand .card.can')) { await p.locator('#hand .card.can').first().tap(); await act(p, 'drop'); return true; }
    return false;
  };
  const stand = p => p.evaluate(() => { const t = s => [...document.querySelectorAll(s)].map(e => e.dataset.cid).join(); return { ablage: t('#mid .card[data-zone="discard"]'), hand: t('#hand .card'), runde: document.querySelector('#track').textContent }; });
  const passt = async (p, tag) => { const r = await p.evaluate(() => { const m = document.querySelector('#mid').getBoundingClientRect(), h = document.querySelector('#hand').getBoundingClientRect(), raus = [...document.querySelectorAll('#mid .slot, #deck')].filter(e => { const b = e.getBoundingClientRect(); return b.top < m.top - 1 || b.bottom > m.bottom + 1 || b.left < 0 || b.right > innerWidth; }).length; return { raus, quer: document.documentElement.scrollWidth > innerWidth, hand: h.bottom > innerHeight + 1, breit: document.querySelector('.slot').offsetWidth }; }); if (r.raus || r.quer || r.hand) await shot(p, 'passt-nicht-' + tag.replace(/\W+/g, '-'));
    assert.deepEqual({ raus: r.raus, quer: r.quer, hand: r.hand }, { raus: 0, quer: false, hand: false }, tag); return r.breit; };
  const spielen = async (R, tag, gunst) => {
    let ruhe = Date.now(), bild = 0;
    for (let i = 0; i < 1500; i++) {
      if ((await Promise.all(R.alle.map(p => p.locator('#layer .darum').count()))).every(Boolean)) break;
      let was = false; for (const p of R.alle) if (await zug(p, gunst)) { was = true; if (bild++ === 9) { await p.waitForTimeout(400); for (const [k, q] of R.alle.entries()) { await passt(q, tag); await shot(q, tag + '-tisch' + k); } } }
      if (was) ruhe = Date.now(); else { await R.A.waitForTimeout(40); if (Date.now() - ruhe > 14000) { for (const [k, p] of R.alle.entries()) { console.log(p.name, await p.textContent('#status'), await stand(p), await p.locator('#layer').textContent()); await shot(p, 'haengt' + k); } throw Error(tag + ': niemand kann ziehen'); } }
    }
    const e = await Promise.all(R.alle.map(p => p.locator('#layer .res .tot').allTextContents())); for (const x of e) assert.deepEqual(x, e[0], 'gleiches Ergebnis auf allen Handys');
    return e[0];
  };
  const teile = {
    async gunst() {
      const R = await raum({ art: 'gunst', best: '3' }); await R.A.fill('#stake', 'zahlt den Kuchen'); await R.G[0].waitForSelector('.einsatz:has-text("zahlt den Kuchen")'); await los(R);
      assert.equal(await R.A.locator('.favs .fav').count(), 2); assert.equal(await R.G[0].locator('.opp .mini img').count(), 2);
      let n = 0, z = [0, 0];
      for (;;) {
        await spielen(R, 'gunst'); n++; await shot(R.A, 'ende' + n); await shot(R.G[0], 'ende-gast' + n);
        const s = (await R.A.textContent('.serie .st')).split(':').map(Number); assert.equal(await R.G[0].textContent('.serie .st'), await R.A.textContent('.serie .st')); assert.ok(s[0] + s[1] >= z[0] + z[1]); z = s;
        const fertig = Math.max(...s) === 2; assert.equal(await R.A.locator('.einsatz:has-text("fällig")').count(), fertig ? 1 : 0); if (fertig) break;
        await act(R.G[0], 'again'); await R.G[0].waitForSelector('button:has-text("Warte auf Hera")'); assert.equal(await R.A.locator('#layer .darum').count(), 1, 'ein Ja allein startet nichts'); await act(R.A, 'again'); for (const p of R.alle) await p.waitForSelector('#layer', { state: 'hidden' });
      }
      const d = await R.A.evaluate(() => JSON.parse(localStorage.getItem('goetterhand-v1'))); assert.equal(d.duels.zeus.w + d.duels.zeus.l >= 2, true); assert.equal(d.stats.played, 0); assert.equal(d.save, null);
      await act(R.A, 'lobby'); await R.G[0].waitForSelector('#online h2:has-text("Hera")'); await los(R); await act(R.G[0], 'menu'); await act(R.G[0], 'home'); await R.G[0].waitForSelector('#btn-room:visible'); await shot(R.G[0], 'titel');
      await act(R.G[0], 'room-back'); await R.G[0].waitForSelector('#scr-game:not([hidden]) #hand .card'); assert.equal((await stand(R.G[0])).ablage, (await stand(R.A)).ablage);
    },
    async wahl() { const R = await raum({ art: 'wahl', best: '0', endat: '8' }); await los(R); assert.equal(await R.A.locator('.pack .card').count(), 8); await passt(R.A, 'Kartenwahl'); await shot(R.A, 'wahl'); await spielen(R, 'wahl'); await shot(R.G[0], 'wahl-ende'); },
    async drei() { const R = await raum({ art: 'wahl', best: '0', endat: '12' }, ['Hera', 'Zeus', 'Io']); await R.A.click('[data-act="ai-add"]'); await los(R); await spielen(R, 'drei'); },
    async einzeln() { // klein und quer, ohne Gunst; dazu allein gegen die KI mit Kartenwahl
      for (const [w, h] of [[320, 568], [375, 667], [844, 390]]) { const R = await raum({ art: 'gunst', best: '0', endat: '8' }, ['Hera', 'Zeus'], { w, h }); await los(R); const br = await passt(R.A, w + ' Start'); assert.ok(br >= 40, `${w}: Ablage nur ${br} breit`); await spielen(R, 'klein' + w); for (const p of R.alle) await p.context().close(); }
      const p = await handy('Solo'); await p.goto(url); await act(p, 'setup'); await p.click('[data-act="art"][data-v="wahl"]'); await p.click('#fein summary'); await p.click('[data-act="set"][data-v="sofort"]'); await p.click('[data-act="best"][data-v="3"]'); await act(p, 'go'); await spielen({ A: p, alle: [p] }, 'solo'); await act(p, 'again'); await p.waitForSelector('.pack .card.can'); await spielen({ A: p, alle: [p] }, 'solo2'); assert.match(await p.textContent('.serie small'), /Partie 2|gewinnt die Serie/);
    },
    async abbruch() {
      const R = await raum({ art: 'klassisch', best: '0' }); await los(R); for (let i = 0; i < 12; i++) for (const p of R.alle) await zug(p), await p.waitForTimeout(30);
      await R.A.waitForTimeout(500); const vorher = await stand(R.G[0]);
      // Gast lädt mitten in der Partie neu
      await R.G[0].reload(); await R.G[0].waitForSelector('#scr-game:not([hidden]) #hand .card'); assert.deepEqual(await stand(R.G[0]), vorher);
      // Gastgeber lädt neu und setzt fort
      const a = await stand(R.A); await R.A.reload(); await act(R.A, 'resume'); await R.A.waitForSelector('#hand .card'); assert.deepEqual(await stand(R.A), a);
      // alle Verbindungen gekappt
      v.trennen(); await R.A.waitForTimeout(1500); for (let i = 0; i < 4; i++) for (const p of R.alle) await zug(p);
      // Zurufe kommen an
      await R.G[0].waitForTimeout(3500); await act(R.G[0], 'rufe'); await shot(R.G[0], 'rufe'); await R.G[0].click('[data-act="ruf"][data-e="👏"]'); await R.A.waitForSelector('#toast.on:has-text("👏")');
      // Gast ist weg, der Computer springt ein, der Gast kommt mit neuem Browser zurück
      await R.G[0].context().close(); await R.A.waitForSelector('.netz:has-text("Zeus")', { timeout: 25000 }); await shot(R.A, 'weg'); await act(R.A, 'menu'); await act(R.A, 'takeover'); await R.A.waitForSelector('#deck.can, #hand .card.can', { timeout: 20000 }); await zug(R.A);
      const neu = await handy('Zeus'); await neu.goto(url + '#raum=' + R.code); await neu.fill('#mein-name', 'Zeus'); await act(neu, 'join'); await neu.waitForSelector('#scr-game:not([hidden]) #hand .card', { timeout: 20000 });
      R.alle = [R.A, neu]; R.G = [neu]; await spielen(R, 'abbruch');
    },
    async enthuellung() { const R = await raum({ art: 'gunst', best: '0', endat: '8' }, ['Hera', 'Zeus'], { bewegt: true }); await los(R); let gesehen = 0, ruf = 0;
      for (let i = 0; i < 900 && !(await R.A.locator('.enth').count()); i++) { for (const p of R.alle) { if (await p.locator('.ruft').count() && gesehen++ < 2) await shot(p, 'ruft' + gesehen); await zug(p).catch(() => {}); } await R.A.waitForTimeout(60); }
      assert.ok(gesehen, 'Gunst wird angekündigt'); await R.A.waitForTimeout(2600); await shot(R.A, 'enthuellung1'); await R.A.waitForTimeout(3600); await shot(R.A, 'enthuellung2'); await shot(R.G[0], 'enthuellung-gast'); await Promise.all(R.alle.map(p => p.waitForSelector('#layer .darum', { timeout: 15000 }))); void ruf; },
    async offline() { // einmal besucht, dann ganz ohne Netz: Seite, Schriften und Bilder kommen aus dem Lager (die Anmeldung läuft sonst nur über https)
      const p = await handy('Funkloch'); await p.goto(url); await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await p.waitForFunction(() => navigator.serviceWorker.controller);
      assert.equal(await p.evaluate(async () => (await (await caches.open((await caches.keys())[0])).keys()).filter(r => r.url.includes('bilder-klein/')).length), 63, 'alle kleinen Kartenbilder im Lager');
      await p.context().setOffline(true); await p.reload(); await act(p, 'setup'); await p.click('#fein summary'); await p.click('[data-act="set"][data-v="sofort"]'); await act(p, 'go'); await p.waitForSelector('#hand .card'); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const b = [...document.querySelectorAll('#hand .card img')]; return { bilder: b.length, geladen: b.filter(x => x.complete && x.naturalWidth).length, schrift: [...document.fonts].filter(f => f.status === 'loaded').length }; }); assert.equal(r.bilder, 7); assert.equal(r.geladen, 7); assert.ok(r.schrift > 1, 'Schriften ohne Netz');
      await shot(p, 'offline'); await spielen({ A: p, alle: [p] }, 'offline'); errs.splice(0, errs.length, ...errs.filter(e => !/ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(e)));
    },
  };
  const t0 = Date.now(); await Promise.all((only ? [only] : Object.keys(teile)).map(async k => { await teile[k](); console.log(`ok  ${k} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); }));
  assert.deepEqual(errs, []); await b.close(); srv.close(); v.zu(); console.log('Duelltest grün');
})().catch(e => { console.error(e); process.exit(1); });
