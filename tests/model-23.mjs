import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute,firstChances,prepare} from '../docs/model.mjs';
import {predict,packFit} from '../docs/fit.mjs';
import {seasonStats} from '../docs/context.mjs';
import {stability,pairCheck,evidenceHTML} from '../docs/evidence.mjs';
import {lists} from '../docs/ranking.mjs';
const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const data=JSON.parse(gunzipSync(read('archive.json.gz')));
data.incidents=JSON.parse(read('incidenten.json'));
const fit=JSON.parse(gunzipSync(read('fit-23.json.gz')));
const model=compute({...data,fit});
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
for(const year of [1954,2023]){
 const dist=firstChances([1,1,1,1],['A','B','B','A'],year);
 dist.forEach(p=>close(p,.25));
 let prev=0;
 for(const x of [.01,.1,.5,1,2,5,50]){
  const p=firstChances([x,1,3,2],['A','A','B','B'],year);
  close(p.reduce((a,b)=>a+b),1);
  assert.ok(p[0]>prev);prev=p[0];
 }
}
for(const e of model.entries){
 for(const k of ['win','win75','win90','teamWin'])assert.ok(e[k]>=0&&e[k]<=1+1e-12,[k,e.name,e.year,e[k]].join(' '));
 assert.ok(e.win75<=e.win90+1e-9);
 assert.ok(e.car>=1-1e-9&&e.car<=e.fieldSize+1.00001);
}
for(const [year,n,count] of [[2023,22,19],[2024,23,9]]){
 const s=seasonStats(model,'max_verstappen',year);
 assert.equal(s.n,n);assert.equal(s.actual,count);
 for(const e of model.entries.filter(t=>t.year===year&&t.ref==='max_verstappen'&&t.winPair!=null)){
  const mate=model.entries.find(t=>t.year===year&&t.round===e.round&&t.ref==='perez');
  close(e.winPair,mate.winPair);close(e.teamWin,mate.teamWin);
 }
}
const jeddah=model.entries.find(e=>e.year===2023&&e.round===2&&e.ref==='max_verstappen');
assert.ok(jeddah.duelFiltered&&jeddah.hasQ&&jeddah.qualSource&&jeddah.race>5000);
assert.ok(model.entries.find(e=>e.year===2023&&e.round===2&&e.ref==='perez').duelFiltered);
const p=pairCheck(model,'max_verstappen',false);
assert.ok(p.connected&&p.mate==='Sergio Pérez'&&p.a!==p.b);
for(const [modern,n,custom] of [[false,5,null],[true,5,null],[true,10,[100,0,0,0]],[false,0,[0,100,0,0]]]){
 const dist=stability(model,modern,n,custom);
 assert.equal(dist.size,lists(data,model,{modern,n,custom}).goat.length);
 close([...dist.values()].reduce((s,d)=>s+d.one,0),100);
 close([...dist.values()].reduce((s,d)=>s+d.three,0),300);
 for(const e of dist.values())assert.ok(e.lo>=1&&e.hi<=dist.size&&e.lo<=e.hi&&Number.isFinite(e.value??e.d.value));
 assert.doesNotMatch(evidenceHTML(model,'michael_schumacher',modern,n,custom),/NaN|undefined/);
}
// The current weekend must not predict itself. Reverse P1 and P2 for one
// held-out race, keeping all other weekends, finishers and entries unchanged.
const mini={...data,races:structuredClone(data.races.filter(r=>r[0]===2023))};
const fitted=()=>predict(prepare(mini,true)).events[0].rows.map(e=>[e.power,e.levelDelta,e.carN]);
const original=fitted();
const [u,v]=mini.races[0][5];[u[4],v[4]]=[v[4],u[4]];
assert.deepEqual(fitted(),original);
assert.throws(()=>compute({...data,fit:[...fit,0]}),/mismatch/);
console.log('2.3 OK • distribution, team, reference, selection, other teammates and holdout');

