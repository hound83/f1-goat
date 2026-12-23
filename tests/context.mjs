import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compute } from '../docs/model.mjs';
import { winDistribution, seasonStats, seasonContext } from '../docs/context.mjs';
import { compareWK, pairedMargin, renderWK } from '../docs/wk.mjs';

const read = file => readFileSync(new URL('../docs/' + file, import.meta.url));
const data = JSON.parse(gunzipSync(read('archive.json.gz')));
data.incidents = JSON.parse(read('incidenten.json'));
const model = compute(data, true);

const max='max_verstappen';
assert.deepEqual(winDistribution([.5,.5],2),{zero:.25,lo:0,hi:2,tail:.25});
assert.equal(winDistribution([.5,.25,.125],2).tail,.1875);
assert.equal(winDistribution([0,1,1],2).tail,1);
assert.deepEqual(winDistribution([0,0],0),{zero:1,lo:0,hi:0,tail:1});
assert.equal(winDistribution([NaN],1),null);
assert.equal(winDistribution([.5],-1),null);
assert.equal(winDistribution([1],2),null);

const values=(events,key)=>events.filter(e=>e[key]).length;
for(const [year,driver,duos,oneTwo,second] of [
  [2016,'hamilton',13,8,15],[2023,max,9,6,13],[2024,max,4,3,5],
  [2024,'norris',3,1,8],[2024,'leclerc',5,2,6]
]){
  const stats=seasonStats(model,driver,year);
  assert.equal(stats.teams.size,1);
  const group=[...stats.teams.values()][0];
  assert.deepEqual(['double','sweep','best'].map(k=>values(group,k)),[duos,oneTwo,second]);
}
const a=seasonStats(model,max,2023),b=seasonStats(model,max,2024);
assert.deepEqual(a.leaders.slice(0,2).map(d=>[d.ref,d.n]),[['perez',6],['norris',5]]);
assert.deepEqual(b.leaders.slice(0,3).map(d=>[d.ref,d.n]),[['norris',8],['leclerc',4],['perez',3]]);
assert.deepEqual(b.teams.get('Red Bull').filter(e=>e.best).map(e=>e.round),[1,2,4,5,6]);
assert.equal(values(b.teams.get('Red Bull').slice(6),'won'),5);
assert.equal(seasonStats(model,max,2016).teams.size,2);
assert.equal(seasonContext(model,'not_in_grid',2023),'');
assert.equal(seasonContext({entries:[{year:2000,start:true,ref:max,indy:true}]},max,2000),'');
assert.equal(pairedMargin(compareWK(max,2023),model.entries,2023).points,273);
assert.equal(pairedMargin(compareWK(max,2024),model.entries,2024).points,277);
assert.equal(pairedMargin(compareWK(max,2016),model.entries,2016),null);
assert.equal(pairedMargin(null,model.entries,2000),null);
assert.match(renderWK(data,max,2023,model.entries),/273 punten gunstiger/);

const fixture = {entries:[1,2,3,4].flatMap(round=>[{ref:'a',team:'<team>',name:'A&B'},{ref:'b',team:'<team>',name:'B'},{ref:'x',team:'Other',name:'X'}]
  .map((x,i)=>({...x,year:2001,round,pos:i+1,start:true,finish:true,shared:round===4 && i===1,win:.1,win75:.25,win90:.5,winPair:.15,carN:3,fieldSize:3})))};
const demo=seasonStats(fixture,'a',2001);
assert.deepEqual([demo.nGP,demo.skipped,demo.dropped],[3,1,3]);
const html=seasonContext(fixture,'a',2001);
assert.ok(!html.includes('<team>') && html.includes('A&amp;B') && html.includes('&lt;team&gt;'));
assert.ok(!/undefined|NaN|Infinity/.test(html));

assert.deepEqual([a.n,b.n,a.actual,b.actual],[22,23,19,9]);
for (const s of [a,b]) {
  const [avg,p75,p90]=s.expected;
  assert.ok(avg>0 && avg<=p75 && p75<=p90 && p90<=s.n);
  assert.ok(s.interval.tail>=0 && s.interval.tail<=1);
  assert.ok(s.interval.lo<=s.interval.hi);
}
assert.equal(a.teams.get('Red Bull').filter(e=>e.pair!==null).length,20);
assert.match(seasonContext(model,max,2024),/Na GP 6/);
console.log('Season context OK: second car, deletion, margin, fixed-probability distribution, starts and shared drives.');
