// Run with node tests/ranking.mjs. Uses the same compressed snapshot as Pages.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compute } from '../docs/model.mjs';
import { combine, former, lists, ranked, strongest, weights } from '../docs/ranking.mjs';

const read = file => readFileSync(new URL('../docs/' + file, import.meta.url));
const data = JSON.parse(gunzipSync(read('archive.json.gz')));
data.incidents = JSON.parse(read('incidenten.json'));
const model = compute(data, true);
const allTime = lists(data, model, {modern:false});
const modern = lists(data, model);
const close = (x, y) => assert.ok(Math.abs(x-y) < 1e-6, `${x} differs from ${y}`);
function checkRows(rows, key = 'pos') {
  assert.ok(rows.length);
  for (const [i, row] of rows.entries()) {
    assert.equal(row[key], i+1, row.ref);
    assert.ok(Number.isFinite(row.value) && row.value >= 0 && row.value <= 10000, row.ref);
    if (i) assert.ok(rows[i-1].value >= row.value, row.ref);
  }
}

// Qualification is a display filter. Everybody must have a profile and a rating.
assert.equal(allTime.byRef.size, 867);
assert.equal(allTime.all.length, 867);
assert.ok(data.drivers.every(d => allTime.byRef.has(d.ref)));
assert.equal(allTime.all.filter(d => d.neutral).length, 25);
assert.equal(allTime.all.filter(d => d.indyOnly).length, 103);
assert.ok(allTime.all.filter(d => d.neutral).every(d => d.value === 5000 && !d.goat));
assert.ok(allTime.all.filter(d => d.indyOnly).every(d => !d.goat));
assert.equal(data.drivers.filter(d => former(d) !== null).length, 189);
close(former(data.drivers.find(d => d.ref === 'max_verstappen')), 8467.9835043);
assert.equal(modern.all.length, 272);
assert.equal(modern.byRef.get('prost').first, 1982);
assert.equal(modern.byRef.get('prost').wins, 48);
assert.equal(allTime.byRef.get('prost').wins, 51);
assert.ok(!modern.byRef.has('ascari'));
assert.equal(allTime.byRef.get('nannini').wins, 1);
assert.ok(!allTime.byRef.get('nannini').goat);
for (const [ref, wins, seasons] of [['ascari', 13, 3], ['rindt', 6, 4]]) {
  const d = allTime.short.find(s => s.ref === ref);
  assert.equal(d.wins, wins);
  assert.equal(d.usable.length, seasons);
  assert.ok(!allTime.byRef.get(ref).goat);
  close(d.value, d.usable.slice(0,3).reduce((a,s) => a+s.value,0)/3);
}

// Verify the qualification predicate independently of the selected year weighting.
for (const [isModern, counts] of [[false,[53,30,9,53]], [true,[32,25,8,32]]]) {
  const first = isModern ? modern : allTime;
  for (const [i,n] of [5,10,15,0].entries()) {
    const b = lists(data, model, {modern:isModern,n});
    assert.equal(b.goat.length, counts[i]);
    checkRows(b.goat); checkRows(b.all); checkRows(b.short);
    for (const d of b.all) {
      const expected = !d.indyOnly && d.wins >= 5 && d.usable.length >= (n || 5);
      assert.equal(d.ok,expected,d.ref);
      assert.equal(Boolean(d.goat),expected,d.ref);
      assert.equal(d.value,first.byRef.get(d.ref).value);
      if (isModern) assert.ok(d.all.every(s => s.year >= 1982));
      if (!expected) continue;
      const row = b.goat[d.goat-1];
      assert.equal(row.ref,d.ref);
      if (n) {
        assert.equal(row.selected.length,n);
        assert.ok(row.selected.every(s => isModern ? s.validModern : s.valid));
        const score = row.selected.reduce((a,s,j) =>
          a + s.value * [15,25,25,20,15][Math.floor(j*5/n)],0)/(20*n);
        close(row.value,score);
      } else {
        close(row.value,d.career);
      }
    }
  }
}

assert.deepEqual(weights(true),[55,25,12,8]);
assert.deepEqual(weights(false),[65,35,0,0]);
assert.equal(combine({race:8200,quali:6600},[60,40,0,0]),7560);
assert.equal(combine({race:8200,quali:null},[30,70,0,0]),8200);
assert.equal(combine({race:8200},[0,0,0,0]),null);
const custom = lists(data,model,{modern:true,n:5,custom:[0,1,0,0]});
checkRows(custom.goat);
assert.ok(custom.goat.every(d => d.selected.every(s => s.value === s.quali)));
const prior = lists(data,model,{modern:false,custom:[0,0,0,0]});
assert.equal(prior.goat.length,0);
assert.ok(prior.all.every(d => d.neutral && d.value === 5000));

// A race row's finishing position must survive sorting by rating.
const result = ranked([{ref:'a',round:2,pos:12,value:9},{ref:'b',round:2,pos:5,value:10}]);
assert.deepEqual(result.map(e => [e.rank,e.pos]),[[1,5],[2,12]]);
const key = e => [e.year,e.round,e.idx].join('/');
const finish = new Map(model.entries.map(e => [key(e),e.pos]));
for (const kind of ['drives','wins','quali','control','pace','weak','seasons']) {
  const rows = strongest(model,true,kind);
  checkRows(rows,kind === 'seasons' ? 'pos' : 'rank');
  for (const e of rows) {
    assert.ok(e.year >= 1982 && !e.indy);
    if (kind === 'seasons') { assert.ok(e.validModern); continue; }
    assert.equal(e.pos,finish.get(key(e)));
    if (kind === 'quali') assert.ok(e.hasQ && e.value === e.quali);
    else assert.ok(e.finish && e.race !== null);
    if (kind === 'wins') assert.equal(e.pos,1);
    if (kind === 'weak') assert.ok(e.weak && e.carN > 0);
    if (kind === 'pace' || kind === 'control') assert.equal(e.value,e[kind]);
  }
}
assert.equal(strongest(model,true,'drives',1970).length,0);
const wins = strongest(model,false,'wins',1970);
assert.ok(wins.length && wins.every(o => o.year === 1970 && o.pos === 1));
const vegas = strongest(model,true,'wins',2026).find(e => e.round === 21);
assert.equal(vegas.ref,'max_verstappen');
const off = compute(data,false);
assert.ok(model.entries.some(e => e.incidentApplied));
assert.ok(off.entries.every(e => !e.incidentApplied && !e.spinApplied));
assert.equal(lists(data,off,{modern:false}).all.length,867);
console.log('Ranking OK: 867 drivers, 25 priors, both eras, four horizons, custom weights, incidents and seven boards.');

