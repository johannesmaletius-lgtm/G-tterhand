// Regeltests ohne Browser: node tests/regeln.mjs   (mit --sim: Statistik zu Tempo und Startplatz)
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = html.slice(html.indexOf('/*RULES-START*/'), html.indexOf('/*RULES-END*/'));
const R = new Function(code + ';return {CARDS,CARD,ALL_IDS,bestResult,score,newGame,drawCard,discardCard,checkState,aiDraw,aiDiscard,aiRnd,daySeed,lastTurns,roundOf,rngFrom,shuffle}')();
const cfg = (n, o = {}) => ({ players: Array.from({ length: n }, (_, k) => ({ name: 'P' + k, kind: 'ai', level: o.level || 'normal' })), endAt: o.endAt || 10, fair: !!o.fair });
const copy = x => JSON.parse(JSON.stringify(x));
let n = 0; const test = (name, f) => { f(); n++; console.log('ok  ' + name); };
const pts = (hand, id) => R.bestResult(hand).S.find(s => s.id === id).pts;
function play(g, check) {
  const turns = g.hands.map(() => 0);
  while (g.phase !== 'end') {
    const p = g.cur, l = g.cfg.players[p].level;
    R.drawCard(g, R.aiDraw(g, p, l, R.aiRnd(g))); check && assert.equal(R.checkState(copy(g)), null);
    R.discardCard(g, R.aiDiscard(g, p, l, R.aiRnd(g))); check && assert.equal(R.checkState(copy(g)), null);
    turns[p]++;
  }
  return turns;
}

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
console.log(`${n} Tests grün`);

// --sim [Partien] [leicht|normal|schwer] [Limit]
const at = process.argv.indexOf('--sim');
if (at > 0) for (const fair of [false, true]) for (const p of [2, 3, 4, 5, 6]) {
  const N = +process.argv[at + 1] || 200, level = process.argv[at + 2] || 'normal', endAt = +process.argv[at + 3] || 10;
  const len = [], own = [], win = Array(p).fill(0), pct = x => Math.round(x / N * 100) + ' %'; let cap = 0;
  for (let s = 0; s < N; s++) {
    const g = R.newGame(cfg(p, { fair, level, endAt }), 1000 + s), t = play(g);
    len.push(t.reduce((a, b) => a + b)); own.push(Math.min(...t)); if (g.over.reason === 'runden') cap++;
    for (const w of g.over.winners) win[(w - g.start + p) % p] += 1 / g.over.winners.length;
  }
  for (const a of [len, own]) a.sort((x, y) => x - y);
  const mid = a => a[Math.floor(N / 2)], soll = N / p, chi = win.reduce((a, w) => a + (w - soll) ** 2 / soll, 0);
  console.log(`${fair ? 'zu Ende ' : 'sofort  '} ${p} Plätze: Züge Median ${mid(len)}, 90 % ${len[Math.floor(N * .9)]}, je Platz mindestens ${mid(own)}, Rundenlimit ${cap}, Siege nach Sitz ab Start: ${win.map(pct).join(' ')} (Chi² ${chi.toFixed(1)}, ${p - 1} Freiheitsgrade)`);
}
