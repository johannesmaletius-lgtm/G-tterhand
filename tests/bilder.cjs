// Vollständiger Bildbestand + Offline-Fallback. Läuft ohne Browser oder Zusatzpakete.
const { readFileSync, readdirSync } = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const rules = html.slice(html.indexOf('/*RULES-START*/'), html.indexOf('/*RULES-END*/'));
const ids = new Function(rules + ';return ALL_IDS')();
assert.equal(new Set(ids).size, 63);
const expected = ids.map(id => id + '.webp').sort();
function dimensions(b) {
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  assert.equal(b.readUInt32LE(4) + 8, b.length, 'vollständiger RIFF-Container');
  switch (b.toString('ascii', 12, 16)) {
    case 'VP8X': return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3), !(b[20] & 16)];
    case 'VP8 ': return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff, true];
    case 'VP8L': {
      const d = b.readUInt32LE(21);
      return [(d & 0x3fff) + 1, ((d >>> 14) & 0x3fff) + 1, !(d & 0x10000000)];
    }
    default: throw Error('unbekanntes WebP-Format');
  }
}
for (const folder of ['bilder', 'bilder-klein']) {
  const local = path.join(root, folder), files = readdirSync(local).sort();
  assert.deepEqual(files, expected, folder + ': jede Karte hat genau ein Bild');
  const hashes = new Set();
  for (const f of files) {
    const b = readFileSync(path.join(local, f)), [w, h, opaque] = dimensions(b);
    const legacy = folder === 'bilder' && ['zeus.webp', 'hera.webp'].includes(f);
    if (!legacy) assert.deepEqual([w, h], folder === 'bilder-klein' ? [360, 360] : [1024, 1024], f);
    assert.ok(opaque, f + ': kein Alphakanal');
    assert.ok(b.length <= 400 * 1024, f + ': zu groß');
    hashes.add(createHash('sha256').update(b).digest('hex'));
  }
  assert.equal(hashes.size, 63, folder + ': keine doppelten Bilddateien');
  console.log('ok ' + folder + ': alle 63 Motive, Format, Größe, Transparenz und Hashes');
}
const code = html.slice(html.indexOf('/*CARD-ART-START*/'), html.indexOf('/*CARD-ART-END*/'));
const artSrc = (id, big) => `bilder${big ? '' : '-klein'}/${id}.webp`;
const emblem = id => `<svg>${id}</svg>`, IMG_POS = {};
const A = new Function('artSrc', 'IMG_POS', 'emblem', code + ';return {artHTML,cardArtFailed,cardArtLoaded}')(artSrc, IMG_POS, emblem);
const fake = size => {
  const css = new Set(), b = { classList: { add: c => css.add(c), remove: c => css.delete(c) }, innerHTML: '', querySelector: () => ({ remove() {} }) };
  return { tagName: 'IMG', dataset: { art: 'zeus', artSize: size }, src: artSrc('zeus', size === 'gross'), parentElement: b, css };
};
const large = fake('gross');
A.cardArtFailed(large);
assert.equal(large.src, 'bilder-klein/zeus.webp', 'offline: großes Bild fällt auf kleines zurück');
A.cardArtLoaded(large);
assert.ok(large.css.has('img'), 'Fallback bleibt ein echtes Gemälde');
const small = fake('klein');
A.cardArtFailed(small);
assert.equal(small.src, 'bilder/zeus.webp', 'fehlendes Miniaturbild fällt auf Original zurück');
A.cardArtFailed(small);
assert.equal(small.parentElement.innerHTML, emblem('zeus'), 'nach beiden Fehlern kein Endlos-Retry');
const later = A.artHTML('zeus', 'hand', false);
assert.match(later, /src="bilder-klein\/zeus.webp"/, 'erneutes Öffnen versucht das Bild wieder');
assert.match(A.artHTML('zeus', 'lex', true), /src="bilder\/zeus.webp".*loading="lazy"/);
assert.doesNotThrow(() => A.cardArtFailed({tagName:'IMG', dataset:{}, parentElement:{}}), 'andere Bilder bleiben unberührt');
console.log('ok beide Bildgrößen, Offline- und Wiederholungs-Fallback, keine globale Sperre');
