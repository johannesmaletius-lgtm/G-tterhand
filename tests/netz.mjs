// Test der Verbindung zwischen zwei Handys ohne Browser: node tests/netz.mjs            mit eigenem kleinen Vermittler
//                                                        node tests/netz.mjs --echt     mit den öffentlichen Vermittlern aus index.html
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const vermittler = createRequire(import.meta.url)('./vermittler.cjs');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const N = new Function(html.slice(html.indexOf('/*NET-START*/'), html.indexOf('/*NET-END*/')) + ';return {BROKERS,openRoom,newCode,newId,cleanCode,qrMatrix}')();
const bis = async (f, was, ms = 15000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw Error('Zeit abgelaufen: ' + was); await new Promise(r => setTimeout(r, 20)); } return Date.now() - t; };

if (process.argv.includes('--echt')) {
  let ok = 0;
  await Promise.all(N.BROKERS.map(async url => {
    const got = []; let a, b;
    const G = new Function('GH_BROKERS', `const globalThis = { GH_BROKERS, crypto };${html.slice(html.indexOf('/*NET-START*/'), html.indexOf('/*NET-END*/'))};return openRoom`)([url]);
    try {
      const code = N.newCode(); a = await G(code, 'a', () => {}, () => {}); b = await G(code, 'b', m => got.push(m.x), () => {});
      const auf = await bis(() => a.up && b.up, 'Verbindung', 12000); await new Promise(r => setTimeout(r, 300)); a.send({ x: 'ä'.repeat(4000) });
      const lauf = await bis(() => got.length, 'Nachricht', 8000); assert.equal(got[0].length, 4000); ok++; console.log(`ok   ${url}: verbunden nach ${auf} ms, 8 KB in ${lauf} ms`);
    } catch (e) { console.log(`aus  ${url}: ${e.message}`); }
    a && a.close(); b && b.close();
  }));
  console.log(`${ok} von ${N.BROKERS.length} Vermittlern erreichbar`); process.exit(ok ? 0 : 1);
}

const v = process.env.VERMITTLER ? { url: process.env.VERMITTLER, gesehen: [], zu() {} } : await vermittler(), w = process.env.VERMITTLER ? null : await vermittler();
globalThis.GH_BROKERS = w ? [v.url, w.url] : [v.url];
const A = [], B = [], C = [], code = N.newCode(); let stand = 0;
assert.match(code, /^[A-HJ-NP-Z2-9]{5}$/); assert.equal(N.cleanCode(' ab-c1o '), 'ABCLQ');
const a = await N.openRoom(code, 'a', m => A.push(m), n => { stand = n; }), b = await N.openRoom(code, 'b', m => B.push(m), () => {}), c = await N.openRoom('QQQQQ', 'c', m => C.push(m), () => {});
await bis(() => a.up && b.up && c.up && stand === globalThis.GH_BROKERS.length, 'Verbindung');
a.send({ x: 1, text: 'Götterhand' }); b.send({ x: 2, to: 'z' }); b.send({ x: 3, to: 'a' }); a.send({ x: 'x'.repeat(70000) });
await bis(() => B.length === 2 && A.length === 1, 'Nachrichten'); await new Promise(r => setTimeout(r, 200));
assert.deepEqual([B.length, A.length, C.length], [2, 1, 0], 'keine doppelten, keine fremden Nachrichten'); assert.equal(A[0].x, 3); assert.equal(B[0].text, 'Götterhand'); assert.equal(B[1].x.length, 70000);
console.log('ok  Nachrichten kommen genau einmal an, fremde Räume hören nichts');
if (w) {
  assert.ok(!v.gesehen.join().includes('Götterhand') && !v.gesehen.join().includes('text') && !v.gesehen.join().includes(code)); console.log('ok  der Vermittler sieht nur Verschlüsseltes');
  v.zu(); await new Promise(r => setTimeout(r, 100)); a.send({ x: 4 }); await bis(() => B.length === 3, 'zweiter Vermittler'); console.log('ok  fällt ein Vermittler aus, läuft es über den anderen');
  w.trennen(); await bis(() => !a.up && !b.up, 'Trennung'); a.wake(); b.wake(); await bis(() => a.up && b.up, 'neu verbunden'); await new Promise(r => setTimeout(r, 100)); a.send({ x: 5 }); await bis(() => B.length === 4, 'nach dem Abbruch'); console.log('ok  verbindet sich nach einem Abbruch neu');
}
for (const t of ['A', 'https://johannesmaletius-lgtm.github.io/G-tterhand/#raum=ABCDE', 'x'.repeat(106)]) { const q = N.qrMatrix(t); assert.ok(q.every(r => r.length === q.length && r.every(x => x === 0 || x === 1))); }
assert.equal(N.qrMatrix('x'.repeat(107)), null);
if (process.env.JSQR) { const jsQR = createRequire(import.meta.url)(process.env.JSQR); for (const n of [1, 14, 26, 42, 62, 84, 106]) { const t = 'https://beispiel.de/#raum=ABCDE-äö'.repeat(5).slice(0, n - (n > 32 ? Math.floor(n / 34) * 2 + (n % 34 > 32 ? 1 : 0) : 0)), q = N.qrMatrix(t), k = 4, m = 4, s = (q.length + 2 * m) * k, px = new Uint8ClampedArray(s * s * 4).fill(255); q.forEach((r, y) => r.forEach((x, z) => { if (x) for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const p = (((y + m) * k + i) * s + (z + m) * k + j) * 4; px[p] = px[p + 1] = px[p + 2] = 0; } })); const d = jsQR(px, s, s); assert.equal(d && d.data, t, `QR mit ${n} Zeichen`); } console.log('ok  QR-Codes lassen sich lesen'); }
a.close(); b.close(); c.close(); w && w.zu(); console.log('Netztest grün'); setTimeout(() => process.exit(0), 100);
