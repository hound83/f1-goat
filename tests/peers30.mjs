import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {prepare} from '../docs/model.mjs';
import {independentPeers,peerData,preparePeers,fitPeers,pairKey} from '../docs/peers30.mjs';
import {lineage} from '../research30/peers-lineage.mjs';

const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const packed=n=>JSON.parse(gunzipSync(read(n+'.json.gz')));
const data={version28:true,...packed('archive-27'),incidents:JSON.parse(read('incidenten.json')),
  context24:packed('context-27'),facts25:JSON.parse(read('feiten27.json')),measurements25:packed('meting-25')};
const ctx=prepare(data,true);
const inputs=peerData(ctx),graph=preparePeers(inputs);
const close=(a,b)=>a===null||b===null?assert.equal(a,b):assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-8,a+' != '+b);
const check=(A,B)=>{
  for(const [id,p] of A){
    for(const field of ['otherLevel','otherQ','otherN','otherQN'])close(p[field],B.get(id)[field]);
  }
};
// Compare optimized rank-one removal to a complete rebuild without the link.
// Some of these pairs also contributed observations to career regression.
for(const [y,a,b] of [[2024,'max_verstappen','perez'],[2012,'hamilton','button'],
  [2013,'vettel','webber'],[2004,'michael_schumacher','barrichello']]){
  const key=pairKey(a,b),query=[key];
  assert(inputs.wanted.get(y).has(key));
  const baseline=fitPeers(y,graph,query).get(key);
  const omit=peerData(ctx,{omit:b+'/'+a});
  const reduced=fitPeers(y,preparePeers(omit),query).get(key);
  check(baseline,reduced);
  const masked=peerData(ctx,{omitYear:y});
  assert.equal(masked.seasons.get(y).length,0);
  assert(masked.wanted.get(y).has(key));
  const past={seasons:new Map([...inputs.seasons].filter(([year])=>year<=y)),
     people:new Map([...inputs.people].filter(([year])=>year<=y))};
  check(fitPeers(y,graph,query,{pastOnly:true}).get(key),fitPeers(y,preparePeers(past),query).get(key));
}
const key='max_verstappen/perez',one=g=>fitPeers(2024,g,[key]).get(key).get('perez');
const base=one(graph);
for(const [drop,isolated,changed] of [['q','otherLevel','otherQ'],['r','otherQ','otherLevel']]){
  const seasons=new Map([...inputs.seasons].map(([y,rows])=>[y,rows.map(o=>({...o,[drop]:null}))]));
  const altered=one(preparePeers({...inputs,seasons}));
  close(base[isolated],altered[isolated]);
  assert.equal(altered[changed],null);
}
assert.equal(lineage('Racing Point',2020),lineage('Aston Martin',2021));
assert.equal(lineage('Force India',2018),lineage('Racing Point',2019));
assert.equal(lineage('Renault',2020),lineage('Alpine F1 Team',2021));
assert.equal(lineage('AlphaTauri',2023),lineage('RB F1 Team',2024));
assert.equal(lineage('Sauber',2025),lineage('Audi',2026));
assert.notEqual(lineage('Red Bull',2025),lineage('RB F1 Team',2025));
independentPeers(ctx);
for(const e of ctx.all){
  for(const k of ['otherLevel','otherQ','peerGap'])assert(e[k]==null||Number.isFinite(e[k]));
  if(!e.peers.length)assert.equal(e.otherLevel,null);
  if(e.peerForm30)assert(e.peerForm30.n>0&&Number.isFinite(e.peerForm30.gap));
}
const e=ctx.all.find(e=>e.year===2024&&e.ref==='perez');
close(base.otherLevel,e.otherLevel);
assert.equal(e.peerForm30.n,14);
close(e.peerForm30.gap,-e.peers[0].peerForm30.gap);
const bt=JSON.parse(read('backtest30.json'));
assert(bt.train[1]<bt.test[0]);
assert(bt.rows.every(r=>r.year>=bt.test[0]&&r.year<=bt.test[1]&&r.n>=5&&r.p>=0&&r.p<=1&&r.oldP>=0&&r.oldP<=1));
for(const [id,f] of [['all',()=>true],['new',r=>r.newPair],['repeat',r=>!r.newPair],['switch',r=>r.switch]]){
  const g=bt.groups.find(d=>d.id===id),rows=bt.rows.filter(f);
  assert.equal(g.marginN,rows.length);
  assert.equal(g.n,rows.filter(r=>2*r.wins!==r.n).length);
  assert.equal(g.duels,rows.reduce((s,r)=>s+r.n,0));
  const mae=rows.reduce((s,r)=>s+Math.abs(r.wins/r.n-r.p),0)/rows.length;
  assert(Math.abs(mae-g.mae)<1e-6);
}
console.log('Teammate network and held-out comparisons passed for',ctx.all.length,'entries.');

