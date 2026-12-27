// Reproduzierbare KI-Messung, bewusst nicht in der PR-CI: node tests/balance.mjs.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = html.slice(html.indexOf('/*RULES-START*/'), html.indexOf('/*RULES-END*/'));
const R = new Function(code + ';return {newGame,drawCard,discardCard,checkState,aiDraw,aiDiscard,aiRnd,aiPick,aiFavor,aiLook,useFavor,pickLook,pickCard,ALL_IDS,bestResult,rngFrom,shuffle}')();
function run(levels, opts, N, startSeed) {
  const wins = Object.fromEntries(levels.map(x => [x, 0])), count = Object.fromEntries(levels.map(x => [x, 0])), points = Object.fromEntries(levels.map(x => [x, 0]));
  const len = [];
  let rounds = 0;
  for (let i = 0; i < N; i++) {
    const order = levels.slice(i % levels.length).concat(levels.slice(0, i % levels.length));
    const g = R.newGame({ players: order.map((l, p) => ({ name:'P' + p, kind:'ai', level:l })), endAt:10, ...opts }, startSeed+i);
    let t = 0;
    while (g.phase === 'draft') {
      for (let p = 0; p < order.length; p++) if (g.phase === 'draft' && !g.picks[p]) R.pickCard(g,p,R.aiPick(g,p));
      assert.equal(R.checkState(g), null, 'Kartenwahl, seed ' + g.seed);
    }
    while (g.phase !== 'end' && t++ < 250) {
      const p = g.cur, l = order[p], f = R.aiFavor(g,p,l,R.aiRnd(g));
      if (f) R.useFavor(g,f.f,f.arg);
      if (g.phase === 'look') R.pickLook(g,R.aiLook(g,p));
      if (g.phase === 'draw') R.drawCard(g,R.aiDraw(g,p,l,R.aiRnd(g)));
      R.discardCard(g,R.aiDiscard(g,p,l,R.aiRnd(g)));
      assert.equal(R.checkState(g), null, 'Spielstand, seed ' + g.seed + ' turn ' + t);
    }
    assert.equal(g.phase, 'end', 'kein Stillstand, seed ' + g.seed);
    if (g.over.reason === 'runden') rounds++;
    len.push(t);
    for (let p = 0; p < order.length; p++) { count[order[p]]++; points[order[p]] += g.over.scores[p]; }
    for (const p of g.over.winners) wins[order[p]] += 1/g.over.winners.length;
  }
  len.sort((a,b) => a-b);
  console.log(JSON.stringify({levels,opts,N,startSeed,wins:Object.fromEntries(Object.entries(wins).map(([k,v])=>[k,Math.round(v/count[k]*1000)/10])),meanPoints:Object.fromEntries(Object.entries(points).map(([k,v])=>[k,Math.round(v/count[k]*10)/10])),median:len[Math.floor(len.length/2)],max:len.at(-1),rounds}));
}
run(['leicht','normal'],{},120,70000);
run(['normal','schwer'],{},120,70000);
run(['leicht','normal','schwer'],{},120,70000);
run(['leicht','normal','schwer'],{fav:true,draft:true,endAt:12},120,70000);
run(Array(6).fill('normal'),{fav:true,draft:true,endAt:12,fair:true},120,70000);
run(['normal','schwer'],{},400,100000);
run(['normal','schwer'],{fav:true,draft:true,endAt:12},400,100000);
const rnd = R.rngFrom(90814);
const common = ['zeus','kronos','proteus','ambrosia','moiren','thanatos','medusa','hades','athene','perseus','achilles','pandora'];
for (let i = 0; i < 3000; i++) {
  const h = R.shuffle((i % 2 ? common : R.ALL_IDS).slice(),rnd).slice(0,7);
  assert.equal(R.bestResult(h).total,R.bestResult(h.slice().reverse()).total,h.join(', '));
}
console.log('ok 3000 Hände unabhängig von der Reihenfolge');
