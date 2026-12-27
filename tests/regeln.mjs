// Regeltests ohne Browser: node tests/regeln.mjs   (mit --sim: Statistik zu Tempo und Startplatz)
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = html.slice(html.indexOf('/*RULES-START*/'), html.indexOf('/*RULES-END*/'));
const R = new Function(code + ';return {KURZ,CARDS,CARD,ALL_IDS,bestResult,score,newGame,drawCard,discardCard,checkState,aiDraw,aiDiscard,aiRnd,daySeed,lastTurns,roundOf,rngFrom,shuffle,FAVORS,favorBlock,useFavor,pickLook,pickCard,viewFor,checkView,aiPick,aiFavor,aiLook}')();
const cfg = (n, o = {}) => ({ players: Array.from({ length: n }, (_, k) => ({ name: 'P' + k, kind: 'ai', level: o.level || 'normal' })), endAt: o.endAt || 10, fair: !!o.fair, ...(o.fav && { fav: true }), ...(o.draft && { draft: true }), ...(o.best && { best: o.best }) });
const copy = x => JSON.parse(JSON.stringify(x));
let n = 0; const test = (name, f) => { f(); n++; console.log('ok  ' + name); };
const pts = (hand, id) => R.bestResult(hand).S.find(s => s.id === id).pts;
function play(g, check) {
  const turns = g.hands.map(() => 0);
  const ok = () => { if (!check) return; assert.equal(R.checkState(copy(g)), null); g.hands.forEach((_, p) => assert.equal(R.checkView(copy(R.viewFor(g, p))), null)); };
  while (g.phase === 'draft') { g.hands.map((_, p) => R.aiPick(g, p)).forEach((c, p) => { R.pickCard(g, p, c); ok(); }); }
  while (g.phase !== 'end') {
    const p = g.cur, l = g.cfg.players[p].level, f = R.aiFavor(g, p, l, R.aiRnd(g));
    if (f) { R.useFavor(g, f.f, f.arg); ok(); }
    if (g.phase === 'look') { R.pickLook(g, R.aiLook(g, p)); ok(); }
    if (g.phase === 'draw') { R.drawCard(g, R.aiDraw(g, p, l, R.aiRnd(g))); ok(); }
    R.discardCard(g, R.aiDiscard(g, p, l, R.aiRnd(g))); ok();
    turns[p]++;
  }
  return turns;
}

test('Kurztexte nennen dieselben Zahlen, Typen und Karten wie die vollen Texte', () => {
  const zahl = t => (t.replace(/\([^)]*\)/g, '').match(/[+−]\d+/g) || []).sort().join(), namen = R.CARDS.map(c => c.name.replace(/^Das |^Delphisches |^Ariadnes /, '')), typen = ['Olympier', 'Titan', 'Unterwelt', 'Held', 'Zauberin', 'Monster', 'Artefakt', 'Ort', 'Naturgewalt', 'Schicksal'];
  const wort = (t, w) => new RegExp(`(^|[^A-Za-zÄÖÜäöüß])${w}([^a-zäöüß]|en|e|er|es|nen|$)`).test(t.replace(/\([^)]*\)/g, '').replace('Trojanischem', 'Trojanisches'));
  assert.equal(Object.keys(R.KURZ).length, R.CARDS.length);
  for (const c of R.CARDS) [c.bonus, c.penalty].forEach((voll, k) => {
    const k0 = R.KURZ[c.id][k]; assert.equal(zahl(k0), zahl(voll), c.name); assert.equal(!k0, !voll, c.name); assert.ok(k0.length < 75, c.name);
    for (const w of [...namen, ...typen]) if (wort(k0, w)) assert.ok(wort(voll, w), `${c.name}: „${w}“ steht nicht im vollen Text`);
  });
});
// Erwartete Werte von Hand aus den Kartentexten berechnet
test('Poseidon mit und ohne Meer', () => { assert.equal(pts(['poseidon', 'meer'], 'poseidon'), 40); assert.equal(pts(['poseidon', 'hydra'], 'poseidon'), 6); });
test('Zeus annulliert Kronos', () => { const r = R.bestResult(['zeus', 'kronos', 'herakles']); assert.equal(r.S.find(s => s.id === 'kronos').pts, 0); assert.equal(r.total, 50); });
test('Kronos und Themis stärken sich gegenseitig', () => { assert.equal(R.score(['kronos', 'themis']), 34 + 12 + 16 + 8); });
test('Hades bereinigt die Olympier-Strafe des Styx', () => { assert.equal(pts(['hades', 'styx', 'zeus'], 'styx'), 17); });
test('Perseus: 14 + 30 Medusa + 10 Artefakt, trotz Versteinerung', () => { assert.equal(pts(['perseus', 'medusa', 'leier'], 'perseus'), 54); assert.equal(pts(['herakles', 'medusa'], 'herakles'), 20); });
test('Ambrosia verdoppelt genau einen Grundwert', () => { assert.equal(R.score(['ambrosia', 'herakles', 'achilles']), 4 + 20 + 48); });
test('Proteus kopiert den besten Bonus', () => { assert.equal(pts(['proteus', 'meer', 'poseidon'], 'proteus'), 28); });
test('Löwenfell: 8 + 20 Herakles + 8 je Monster, ohne Held −8', () => { assert.equal(pts(['loewenfell', 'herakles', 'hydra', 'skylla'], 'loewenfell'), 44); assert.equal(pts(['loewenfell', 'hydra'], 'loewenfell'), 8); });
test('Pandoras Büchse: 5 + 10 je Monster, bereinigt Monster, leer −15', () => { assert.equal(pts(['pandora', 'hydra', 'herakles'], 'pandora'), 15); assert.equal(pts(['pandora', 'hydra', 'herakles'], 'hydra'), 16); assert.equal(pts(['pandora', 'zeus'], 'pandora'), -10); });
test('Einführung: Löwenfell ist dort die schwächste Karte', () => { const h = ['poseidon', 'sturm', 'artemis', 'zyklop', 'leier', 'loewenfell', 'vlies', 'meer'], v = d => R.score(h.filter(x => x !== d)); for (const d of h) if (d !== 'loewenfell') assert.ok(v('loewenfell') > v(d), d); });
test('Reihenfolge der Hand ist egal', () => {
  const rnd = R.rngFrom(5);
  for (let i = 0; i < 60; i++) { const h = R.shuffle(R.ALL_IDS.slice(), rnd).slice(0, 7); assert.equal(R.bestResult(h).total, R.bestResult(h.slice().reverse()).total); }
});
test('Verbotene Züge ändern nichts', () => {
  const g = R.newGame(cfg(2), 3); g.discard.push(g.deck.pop());
  const c = g.discard[0]; let b = JSON.stringify(g);
  assert.throws(() => R.discardCard(g, g.hands[g.cur][0])); assert.throws(() => R.drawCard(g, 'gibtsnicht')); assert.equal(JSON.stringify(g), b);
  R.drawCard(g, c); b = JSON.stringify(g); assert.throws(() => R.discardCard(g, c)); assert.throws(() => R.drawCard(g, 'deck')); assert.equal(JSON.stringify(g), b);
});
test('Ganze Partien: jeder Zwischenstand ist gültig', () => { for (const p of [2, 3, 6]) for (const fair of [false, true]) play(R.newGame(cfg(p, { fair }), p * 7), true); });
test('Letzte Runde zu Ende: alle haben gleich viele Züge', () => {
  for (const p of [2, 3, 4, 5, 6]) for (const endAt of [8, 12]) for (let s = 0; s < 3; s++) { const t = play(R.newGame(cfg(p, { fair: true, endAt, level: 'leicht' }), s)); assert.equal(new Set(t).size, 1, `${p} Plätze: ${t}`); }
});
test('Sofort Schluss: die Partie endet genau am Limit', () => { const g = R.newGame(cfg(4), 11); play(g); assert.ok(g.over.reason === 'runden' || g.discard.length === 10); });
test('Partie des Tages ist wiederholbar, auch nach dem Neuladen', () => {
  const a = R.newGame(cfg(3), R.daySeed('2026-12-24')), b = R.newGame(cfg(3), R.daySeed('2026-12-24'));
  play(a); let c = b; while (c.phase !== 'end') { R.drawCard(c, R.aiDraw(c, c.cur, 'normal', R.aiRnd(c))); c = copy(c); R.discardCard(c, R.aiDiscard(c, c.cur, 'normal', R.aiRnd(c))); }
  assert.deepEqual(c, a); assert.notEqual(R.daySeed('2026-12-24'), R.daySeed('2026-12-25'));
});
test('Kaputte Spielstände werden erkannt', () => {
  const ok = R.newGame(cfg(3), 1); assert.equal(R.checkState(ok), null);
  for (const f of [g => g.deck.pop(), g => { g.deck[0] = g.deck[1]; }, g => { g.deck[0] = 'toString'; }, g => { g.cur = 9; }, g => { g.hands[0].pop(); }, g => { g.cfg.players = null; }, g => { g.phase = 'x'; }, g => { g.known[0] = ['zeus', 'hera', 'kronos', 'gaia', 'styx', 'troja', 'meer', 'nyx']; }, g => { g.log = null; }, g => { g.cfg.endAt = 99; }]) { const g = copy(ok); f(g); assert.ok(R.checkState(g), String(f)); }
  for (const x of [null, 5, 'x', {}, { v: 1 }]) assert.ok(R.checkState(x));
});
test('Kartenwahl: Päckchen wandern, am Ende sieben Karten und 63 insgesamt', () => {
  const g = R.newGame(cfg(2, { draft: true }), 4), a = g.packs[0].slice(), b = g.packs[1].slice();
  assert.equal(R.pickCard(g, 0, a[0]), false); assert.throws(() => R.pickCard(g, 0, a[1])); assert.throws(() => R.pickCard(g, 1, a[1])); assert.equal(R.pickCard(g, 1, b[0]), true);
  assert.deepEqual(g.packs[0], b.slice(1)); assert.deepEqual(g.packs[1], a.slice(1)); assert.deepEqual(g.hands, [[a[0]], [b[0]]]);
  while (g.phase === 'draft') for (const p of [0, 1]) R.pickCard(g, p, g.packs[p][0]);
  assert.equal(g.phase, 'draw'); assert.equal(g.deck.length, 63 - 14); assert.equal(R.checkState(g), null);
});
test('Göttergunst: zwei verschiedene pro Person, Austeilen bleibt gleich', () => {
  for (let s = 0; s < 40; s++) { const g = R.newGame(cfg(1 + 1 + s % 5, { fav: true }), s); for (const f of g.fav) { assert.equal(new Set(f).size, 2); assert.ok(!f.includes('apollon')); } assert.deepEqual(g.hands, R.newGame(cfg(2 + s % 5), s).hands); }
});
const mit = (f, n = 2) => { const g = R.newGame(cfg(n, { fav: true }), 21); g.fav = g.fav.map(() => [f]); g.cur = g.start = 0; for (let i = 0; i < 3; i++) g.discard.push(g.deck.pop()); return g; };
test('Weitblick: drei ansehen, eine nehmen, zwei unter den Stapel', () => {
  const g = mit('athene'), top = g.deck.slice(-3), size = g.deck.length; R.useFavor(g, 'athene'); assert.deepEqual([...g.look].sort(), [...top].sort());
  assert.deepEqual(R.viewFor(g, 1).look, [null, null, null]); assert.throws(() => R.drawCard(g, 'deck'));
  const c = g.look[1]; R.pickLook(g, c); assert.ok(g.hands[0].includes(c)); assert.equal(g.deck.length, size - 1); assert.ok(g.deck.slice(0, 2).every(x => top.includes(x))); assert.equal(R.checkState(g), null);
});
test('Verführung: Tausch ohne Ablage, die gezogene Karte bleibt', () => {
  const g = mit('aphrodite'), theirs = g.hands[1].slice(); R.useFavor(g, 'aphrodite', 1); assert.equal(R.checkState(g), null);
  const c = g.taken; assert.ok(theirs.includes(c)); assert.throws(() => R.discardCard(g, c));
  const mine = g.hands[0].find(x => x !== c); R.discardCard(g, mine); assert.ok(g.hands[1].includes(mine)); assert.equal(g.discard.length, 3); assert.equal(g.cur, 1); assert.ok(g.known[0].includes(c) && g.known[1].includes(mine)); assert.equal(R.checkState(g), null);
  const h = mit('aphrodite'); while (h.discard.length < 8) h.discard.push(h.deck.pop()); assert.ok(R.favorBlock(h, 0, 'aphrodite'));
});
test('Zeitschlinge: zweiter Zug ohne neue Gunst, danach die nächste Person', () => {
  const g = mit('kronos'); g.fav[0].push('ares'); R.useFavor(g, 'kronos'); assert.throws(() => R.useFavor(g, 'ares'));
  R.drawCard(g, 'deck'); R.discardCard(g, g.hands[0][0]); assert.equal(g.cur, 0); assert.equal(g.phase, 'draw'); assert.ok(R.favorBlock(g, 0, 'ares'));
  R.drawCard(g, 'deck'); R.discardCard(g, g.hands[0][0]); assert.equal(g.cur, 1);
});
test('Zwist sperrt die Ablage genau einen Zug lang', () => {
  const g = mit('ares'); R.useFavor(g, 'ares'); R.drawCard(g, 'deck'); R.discardCard(g, g.hands[0][0]);
  assert.throws(() => R.drawCard(g, g.discard[0])); R.drawCard(g, 'deck'); R.discardCard(g, g.hands[1][0]);
  R.drawCard(g, 'deck'); R.discardCard(g, g.hands[0][0]); R.drawCard(g, g.discard[0]);
});
test('Verbannung und Orakelblick', () => {
  const g = mit('hades'), c = g.discard[1]; R.useFavor(g, 'hades', c); assert.equal(g.discard.length, 2); assert.equal(g.deck[0], c); assert.equal(g.phase, 'draw'); assert.equal(R.checkState(g), null);
  const h = mit('apollon', 3); assert.throws(() => R.useFavor(h, 'apollon', 0)); R.useFavor(h, 'apollon', 2); assert.deepEqual(h.seen.ids, h.hands[2]); assert.deepEqual(R.viewFor(h, 0).seen.ids, h.hands[2]); assert.equal(R.viewFor(h, 1).seen, undefined);
  R.drawCard(h, 'deck'); R.discardCard(h, h.hands[0][0]); assert.equal(h.seen, undefined);
});
test('Die Sicht des anderen Handys verrät nichts Verdecktes', () => {
  for (const o of [{}, { fav: true }, { draft: true, fav: true }]) for (let s = 0; s < 4; s++) {
    const g = R.newGame(cfg(2, o), s), look = () => { if (g.phase === 'end') return; const t = JSON.stringify(R.viewFor(g, 1)), open = new Set([...g.discard, ...g.known.flat(), ...g.hands[1], ...(g.packs ? g.packs[1] : []), ...g.log.filter(e => e.c && (e.a !== 'deck' || e.p === 1)).map(e => e.c)]); // Namen der Kräfte wie „hades“ stehen in fav und log.f
      const v = JSON.parse(t); delete v.fav; v.log.forEach(e => delete e.f); const u = JSON.stringify(v); for (const id of R.ALL_IDS) if (!open.has(id) && !(g.cur === 1 && (g.look || g.seen))) assert.ok(!u.includes(`"${id}"`), id); };
    while (g.phase === 'draft') for (const p of [0, 1]) { R.pickCard(g, p, R.aiPick(g, p)); look(); }
    while (g.phase !== 'end') { const p = g.cur, f = R.aiFavor(g, p, 'normal', R.aiRnd(g)); if (f) { R.useFavor(g, f.f, f.arg); look(); } if (g.phase === 'look') R.pickLook(g, R.aiLook(g, p)); if (g.phase === 'draw') R.drawCard(g, R.aiDraw(g, p, 'normal')); look(); R.discardCard(g, R.aiDiscard(g, p, 'normal')); look(); }
  }
});
test('Fremde Sichten mit eingeschmuggeltem Text werden abgelehnt', () => {
  const g = R.newGame(cfg(2, { fav: true }), 1), x = '<img src=x onerror=alert(1)>';
  for (const f of [v => { v.discard.push(x); }, v => { v.hands[1][0] = x; }, v => { v.cfg.endAt = x; }, v => { v.fav[1][0] = x; }, v => { v.log.push({ a: 'take', p: 0, c: x }); }, v => { v.log.push({ a: 'fav', p: 0, f: x }); }, v => { v.turn = x; }, v => { v.taken = x; }, v => { v.me = 7; }, v => { v.cfg.players[0].level = x; }, v => { v.series = { wins: [x, 0], best: 3, no: 1 }; }]) { const v = copy(R.viewFor(g, 1)); assert.equal(R.checkView(v), null); f(v); assert.ok(R.checkView(v), String(f)); }
});
test('Ganze Partien mit Gunst, Kartenwahl und Serie', () => { for (const p of [2, 3, 6]) for (const fair of [false, true]) { const g = R.newGame(cfg(p, { fair, fav: true, draft: true, best: 3 }), p * 5 + fair); play(g, true); assert.ok(g.series.wins.reduce((a, b) => a + b) <= 1); } });
console.log(`${n} Tests grün`);

// --sim [Partien] [leicht|normal|schwer] [Limit] [gunst] [wahl]
const at = process.argv.indexOf('--sim');
if (at > 0) for (const fair of [false, true]) for (const p of [2, 3, 4, 5, 6]) {
  const N = +process.argv[at + 1] || 200, level = process.argv[at + 2] || 'normal', endAt = +process.argv[at + 3] || 10;
  const len = [], own = [], win = Array(p).fill(0), pct = x => Math.round(x / N * 100) + ' %'; let cap = 0;
  for (let s = 0; s < N; s++) {
    const g = R.newGame(cfg(p, { fair, level, endAt, fav: process.argv.includes('gunst'), draft: process.argv.includes('wahl') }), 1000 + s), t = play(g);
    len.push(t.reduce((a, b) => a + b)); own.push(Math.min(...t)); if (g.over.reason === 'runden') cap++;
    for (const w of g.over.winners) win[(w - g.start + p) % p] += 1 / g.over.winners.length;
  }
  for (const a of [len, own]) a.sort((x, y) => x - y);
  const mid = a => a[Math.floor(N / 2)], soll = N / p, chi = win.reduce((a, w) => a + (w - soll) ** 2 / soll, 0);
  console.log(`${fair ? 'zu Ende ' : 'sofort  '} ${p} Plätze: Züge Median ${mid(len)}, 90 % ${len[Math.floor(N * .9)]}, je Platz mindestens ${mid(own)}, Rundenlimit ${cap}, Siege nach Sitz ab Start: ${win.map(pct).join(' ')} (Chi² ${chi.toFixed(1)}, ${p - 1} Freiheitsgrade)`);
}
