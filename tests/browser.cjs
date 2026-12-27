// Browsertest: NODE_PATH="$(npm root -g)" node tests/browser.cjs [bildordner]
const { chromium } = require('playwright'), path = require('path'), assert = require('assert/strict');
const out = process.argv[2], url = 'file://' + path.resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (w, h, touch, seed) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, reducedMotion: 'reduce' });
    await c.route(/^https?:/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    if (seed) await p.addInitScript(s => { if (!localStorage.getItem('goetterhand-v1')) localStorage.setItem('goetterhand-v1', s); }, JSON.stringify(seed));
    await p.goto(url); return p;
  };
  const act = (p, a) => p.locator(`[data-act="${a}"]:visible`).last().click();
  const data = p => p.evaluate(() => JSON.parse(localStorage.getItem('goetterhand-v1')));
  // Plätze der Ablage und Stapel, die nicht ganz zu sehen sind
  const cut = p => p.evaluate(() => { const m = document.querySelector('#mid').getBoundingClientRect(); return [...document.querySelectorAll('#mid .slot, #deck')].filter(e => { const b = e.getBoundingClientRect(); return b.top < m.top - 1 || b.bottom > m.bottom + 1 || b.left < 0 || b.right > innerWidth; }).length; });
  // Gegner, Tisch, Meldung und Hand dürfen sich nicht überdecken
  const overlap = p => p.evaluate(() => {
    const box = s => { const r = [...document.querySelectorAll(s)].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()); return r.length && { t: Math.min(...r.map(x => x.top)), b: Math.max(...r.map(x => x.bottom)), l: Math.min(...r.map(x => x.left)), r: Math.max(...r.map(x => x.right)) }; };
    const z = Object.entries({ Gegner: '.opp', Tisch: '#mid .slot, #deck, #mid .cnt', Meldung: '#status > *', Hand: '#hand .card' }).map(([n, s]) => [n, box(s)]).filter(x => x[1]);
    return z.flatMap(([n, a], i) => z.slice(i + 1).filter(([, b]) => Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1 && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1).map(([m]) => n + '/' + m)).join(', ');
  });
  const passt = async (p, tag) => { assert.equal(await cut(p), 0, tag + ': Ablage oder Stapel verdeckt'); assert.equal(await overlap(p), '', tag + ': überdeckt sich'); };
  const only = process.argv[3]; // nur ein Teil: partie, experte, drei, lesbar, tastatur oder stand (so laufen sie nebeneinander)
  const shot = async (p, n) => { if (out) await p.screenshot({ path: path.join(out, n + '.png') }); };
  const noScroll = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  // Maus legt sofort ab, Tippen öffnet erst die Karte: am Handy also immer tap(), click() wäre auch dort eine Maus
  const legAb = async (p, maus) => { const c = p.locator('#hand .card.can').first(); if (maus) await c.click(); else { await c.tap(); await act(p, 'drop'); } };
  const turn = async (p, maus) => {
    await p.waitForSelector('#deck.can, .res', { timeout: 30000 }); if (await p.locator('.res').count()) return false;
    await p.click('#deck'); await p.waitForSelector('#hand .card.can');
    await legAb(p, maus); return true;
  };
  // Tastatur: Vorschau statt versehentlicher Ablage, Fokus bei verschachtelten Dialogen.
  if (!only || only === 'tastatur') {
    const p = await open(390, 844, false);
    const key = async (target, k = 'Enter') => { await target.focus(); await p.keyboard.press(k); };
    const f = sel => p.locator(sel);
    const hand = () => f('#hand .card').count();
    const modal = name => p.getByRole('dialog', { name, exact:true });
    const focuses = async sel => assert.equal(await p.evaluate(s => document.activeElement.matches(s), sel), true, 'Fokus: ' + sel);
    await key(f('[data-act="tut"]:visible'));
    await key(f('#deck.can'));
    const card = f('#hand .card.can[data-cid="loewenfell"]');
    await card.waitFor();
    assert.equal(await hand(), 8);
    await key(card, 'Space');
    await modal('Löwenfell').waitFor();
    assert.equal(await hand(), 8, 'Tastatur darf nicht ohne Bestätigung ablegen');
    await focuses('#layer [data-act="drop"]');
    await p.keyboard.press('Escape');
    await modal('Löwenfell').waitFor({state:'hidden'});
    await focuses('#hand .card.can[data-cid="loewenfell"]');
    assert.equal(await hand(), 8, 'Abbrechen ändert die Hand nicht');
    await p.keyboard.press('Enter');
    await modal('Löwenfell').waitFor();
    await p.keyboard.press('Enter');
    await f('#hand .card[data-cid="loewenfell"]').waitFor({ state:'detached' });
    await f('.card.can[data-cid="skylla"][data-zone="discard"]').waitFor();
    assert.equal(await hand(), 7, 'Bestätigter Abwurf funktioniert');
    await key(f('#status [data-act="home"]'));
    const lex = f('#scr-title [data-act="lexicon"]');
    await key(lex);
    await f('#lex-q').fill('Zeus');
    const zeus = f('#lexgrid [data-cid="zeus"][data-zone="lex"]');
    await key(zeus);
    await modal('Zeus').waitFor();
    await p.keyboard.press('Escape');
    await zeus.waitFor();
    await focuses('#lexgrid [data-cid="zeus"][data-zone="lex"]');
    assert.equal(await p.evaluate(() => document.querySelector('#app').inert), true);
    assert.ok(await p.getByRole('dialog').getAttribute('aria-labelledby'));
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => !!document.activeElement.closest('#layer .sheet')), true);
    await p.keyboard.press('Escape');
    await f('#layer').waitFor({state:'hidden'});
    await focuses('#scr-title [data-act="lexicon"]');
    await p.context().close();
    console.log('ok Tastatur: Vorschau, Abbruch, Bestätigung, benannte Dialoge, Rückkehr zum Auslöser');
    if (only === 'tastatur') { assert.deepEqual(errs, []); await b.close(); return; }
  }
  for (const [w, h, touch] of [[1366, 768, false], [390, 844, true], [320, 640, true]]) {
    if (only && only !== 'partie') break;
    const p = await open(w, h, touch), tag = w + 'px';
    await shot(p, tag + '-titel');
    // Einführung
    await act(p, 'tut'); await p.waitForTimeout(400); await shot(p, tag + '-lernen1');
    const hit = async (sel, drop) => { await p.locator(sel).click(); if (await p.locator('#layer .detail').count()) await act(p, drop); };
    await p.click('#deck'); await p.waitForSelector('.card[data-cid="meer"][data-zone="hand"]'); await passt(p, tag + ' Einführung'); await shot(p, tag + '-lernen2');
    await hit('.card[data-cid="loewenfell"][data-zone="hand"]', 'drop');
    await p.waitForSelector('.card.can[data-cid="skylla"][data-zone="discard"]'); await shot(p, tag + '-lernen3');
    await p.click('#deck'); assert.equal(await p.locator('#hand .card').count(), 7, 'Stapel ist in Schritt 3 gesperrt');
    await hit('.card[data-cid="skylla"][data-zone="discard"]', 'take');
    await hit('.card[data-cid="vlies"][data-zone="hand"]', 'drop');
    await p.waitForSelector('[data-act="tut-play"]'); await shot(p, tag + '-lernen-ende');
    const d0 = await data(p); assert.ok(!d0 || (!d0.save && !d0.stats.played), 'Einführung bleibt ohne Spur');
    await act(p, 'tut-play');
    // Partie
    await p.click('#fein summary'); await p.click('[data-act="set"][data-k="speed"][data-v="sofort"]'); await p.click('[data-act="fair"][data-v="1"]'); await p.click('[data-act="endat"][data-v="12"]'); await shot(p, tag + '-einrichten'); await act(p, 'go');
    await turn(p, !touch); await p.waitForSelector('#deck.can');
    assert.equal(await p.locator('.mid .b-delta').count(), 0, 'Standard zeigt keine Vorschau von selbst');
    if (touch) await act(p, 'breakdown'); // am Handy steckt die Vorschau in der Wertung
    await act(p, 'peek'); assert.ok(await p.locator('.mid .b-delta').count() > 0); await shot(p, tag + '-vorschau');
    await act(p, 'menu'); await p.click('#layer [data-k="help"][data-v="lern"]'); await act(p, 'close'); await act(p, 'tip'); await shot(p, tag + '-tipp'); await act(p, 'close');
    // Neu laden zwischen Ziehen und Ablegen
    await p.click('#deck'); const before = await p.locator('#hand').getAttribute('class') + await p.locator('#hand .card').evaluateAll(e => e.map(x => x.dataset.cid).join());
    await p.reload(); await act(p, 'resume'); assert.equal(await p.locator('#hand').getAttribute('class') + await p.locator('#hand .card').evaluateAll(e => e.map(x => x.dataset.cid).join()), before);
    // Nachfrage vor dem Überschreiben
    await act(p, 'menu'); await act(p, 'home'); await act(p, 'daily'); await p.waitForSelector('[data-act="replace"]'); await p.keyboard.press('Escape'); assert.ok((await data(p)).save, 'Abbrechen behält die alte Partie');
    await act(p, 'resume'); await legAb(p, !touch);
    for (let i = 0; i < 40 && await turn(p, !touch); i++) if (i === 1 && !await p.locator('.res').count()) { await p.waitForSelector('#deck.can, .res'); await passt(p, tag); assert.ok(await noScroll(p), tag + ' scrollt quer'); await shot(p, tag + '-tisch'); }
    await p.waitForSelector('#layer .darum'); await p.waitForTimeout(300); await shot(p, tag + '-ende');
    let d = await data(p); assert.equal(d.stats.played, 1); assert.equal(d.save, null);
    await act(p, 'home'); await act(p, 'daily'); while (await turn(p, !touch)); await p.waitForSelector('#layer .darum');
    d = await data(p); assert.equal(d.stats.played, 1, 'Tagespartie zählt getrennt'); assert.equal(d.daily.tries, 1);
    await act(p, 'home');
    // Letzte Partie wieder öffnen, auch nach dem Neuladen
    await p.reload(); await shot(p, tag + '-titel2'); await act(p, 'last'); await p.waitForSelector('#layer .darum'); await act(p, 'close'); await act(p, 'menu'); await act(p, 'home');
    assert.equal((await data(p)).daily.tries, 1, 'Ansehen zählt nicht als Versuch');
    await p.context().close(); console.log('ok', tag);
  }
  // Experte zu sechst: keine Zahlen zur Hand bis zum Ende, alles passt auf den Schirm
  for (const [w, h, touch] of [[1366, 768, false], [768, 1024, true], [390, 844, true], [320, 568, true], [844, 390, true]]) {
    if (only && only !== 'experte') break;
    const p = await open(w, h, touch, { settings: { help: 'experte', speed: 'sofort' } }), tag = `experte6-${w}px`;
    await act(p, 'setup'); for (let i = 0; i < 3; i++) await act(p, 'seat-add'); await act(p, 'go');
    for (let i = 0; i < 3; i++) await turn(p, !touch);
    await p.waitForSelector('#deck.can, .res'); await shot(p, tag);
    if (!await p.locator('.res').count()) assert.equal(await p.locator('.scorepill, #hand .b-pts, .mid .b-delta, .side .brk').count(), 0, tag + ' zeigt Zahlen');
    assert.ok(await noScroll(p), tag + ' scrollt quer');
    await passt(p, tag);
    while (await turn(p, !touch)); await p.waitForSelector('#layer .darum'); await p.context().close(); console.log('ok', tag);
  }
  // Zu dritt am Handy, hoch und quer: nichts überdeckt sich, die Ablage nutzt den Platz
  for (const [w, h, min] of [[390, 844, 60], [375, 667, 48], [667, 375, 44], [844, 390, 60]]) {
    if (only && only !== 'drei') break;
    const p = await open(w, h, true, { settings: { speed: 'sofort' } }), tag = `drei-${w}px`;
    await act(p, 'setup'); await act(p, 'go');
    for (let i = 0; i < 3 && await turn(p, false); i++) if (!await p.locator('.res').count()) { await p.waitForSelector('#deck.can, .res'); await passt(p, tag); }
    const b = await p.evaluate(() => document.querySelector('.slot').offsetWidth); assert.ok(b >= min, `${tag}: Ablage nur ${b} Pixel breit`);
    await shot(p, tag); await p.context().close(); console.log('ok', tag);
  }
  // Lesekarten auf echten iPhone-Höhen (mit Safari-Leisten und vom Home-Bildschirm): bei jeder der 63 Karten steht die ganze Wirkung lesbar da
  if (!only || only === 'lesbar') {
    const s0 = await open(390, 664, true); await act(s0, 'setup'); await act(s0, 'seat-del'); await act(s0, 'go'); await s0.waitForFunction(() => { const d = JSON.parse(localStorage.getItem('goetterhand-v1')); return d && d.save && d.save.hands; });
    const d0 = await data(s0), a = d0.save, ids = [...a.hands.flat(), ...a.discard, ...a.deck].sort(); await s0.context().close(); assert.equal(ids.length, 63);
    await Promise.all([[390, 664, 11.5], [390, 763, 13], [430, 739, 13], [393, 659, 11.5], [375, 553, 10]].map(async ([w, h, min]) => {
      const p = await open(w, h, true), tag = `lesbar-${w}x${h}`; let klein = 99;
      for (let k = 0; k < 9; k++) {
        const x = [...ids.slice(k * 7), ...ids.slice(0, k * 7)], sv = { ...a, hands: [x.slice(0, 7), x.slice(7, 14)], discard: x.slice(14, 21), deck: x.slice(21), cur: 0, phase: 'draw', drawn: null, taken: null, known: [[], []], log: [] };
        await p.evaluate(([d, sv]) => localStorage.setItem('goetterhand-v1', JSON.stringify({ ...d, save: sv })), [d0, sv]); await p.reload(); await act(p, 'resume'); await p.waitForSelector('#deck.can'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(60);
        const m = await p.evaluate(() => [...document.querySelectorAll('#hand .tx, #scr-game .tile .tn b')].map(e => ({ id: e.closest('.card').dataset.cid, text: e.className === 'tx', px: parseFloat(getComputedStyle(e).fontSize), voll: (e.className === 'tx' && e.scrollHeight > e.clientHeight) || e.scrollWidth > e.clientWidth })));
        assert.equal(m.filter(e => e.text).length, 7); assert.deepEqual(m.filter(e => e.voll), [], tag + ': Text abgeschnitten'); klein = Math.min(klein, ...m.filter(e => e.text).map(e => e.px)); await passt(p, tag); if (!k) await shot(p, tag);
      }
      assert.ok(klein >= min, `${tag}: Schrift nur ${klein} px`); await p.context().close(); console.log('ok', tag, `kleinste Schrift ${klein} px`);
    }));
  }
  const fertig = async () => { assert.deepEqual(errs, []); await b.close(); console.log('Browsertest grün' + (only ? ': ' + only : '')); };
  if (only && only !== 'stand') return fertig();
  // Bekannte Karten am Handy, alter und kaputter Spielstand
  const mk = await open(390, 844, true); await act(mk, 'setup'); await act(mk, 'go'); await mk.waitForFunction(() => { const d = JSON.parse(localStorage.getItem('goetterhand-v1')); return d && d.save; });
  const st = (await data(mk)); await mk.context().close();
  const g = st.save; g.cfg.players[1].name = 'Kassandra'; g.cur = 0; g.phase = 'draw'; g.taken = g.drawn = null; g.known = [[], g.hands[1].slice(0, 3), []]; g.hands[0] = g.hands[0].slice(0, 7); g.log = [];
  const seen = new Set([...g.hands.flat(), ...g.discard, ...g.deck]); // mitten im KI-Zug gespeichert: Hände wieder auf 7 bringen
  if (g.hands.every(h => h.length === 7) && seen.size === 63) {
    const p = await open(390, 844, true, { save: g, settings: { assist: false } }); await act(p, 'resume'); assert.equal((await p.locator('.scorepill').count()), 1, 'alte Einstellung „aus“ behält den Handwert'); await act(p, 'known'); assert.equal(await p.locator('#layer .res-cards .card').count(), 3); await shot(p, 'bekannt');
    await p.locator('#layer .res-cards .card').first().tap(); await p.waitForSelector('#layer .detail'); await act(p, 'close'); assert.equal(await p.locator('#layer .res-cards .card').count(), 3, 'zurück zu den bekannten Karten');
    assert.equal(await p.evaluate(() => document.querySelector('#app').inert), true); await p.context().close();
    console.log('ok bekannte Karten');
  } else throw Error('Testaufbau');
  const bad = structuredClone(g); bad.deck.pop();
  const q = await open(390, 844, true, { save: bad }); assert.ok(await q.locator('#save-note').isVisible()); assert.ok(!await q.locator('#btn-resume').isVisible()); await shot(q, 'kaputt'); await act(q, 'drop-save'); assert.equal((await data(q)).save, null);
  console.log('ok kaputter Spielstand');
  await fertig();
})().catch(e => { console.error(e); process.exit(1); });
