import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
const file=f=>new URL('../'+f,import.meta.url);
const json=f=>JSON.parse(readFileSync(file('research24/'+f+'.json')));
const compressed=f=>JSON.parse(gunzipSync(readFileSync(file(f+'.json.gz'))));
const key=e=>e.year+'-'+e.round;
const wiki=json('wiki'),second=json('second'),notes=json('reviewed'),seasons=json('seasons');
const sim=compressed('research24/sim-races'),archive=compressed('docs/archive');
const secondary=new Map(second.map(a=>[key(a),a]));
const primary=new Map(wiki.map(a=>[key(a),a]));
const years=new Map(seasons.map(s=>[s.year,s]));
const context={};
assert.equal(sim.draws,10000);
for(const [year,round,mode,cars] of sim.rows){
  const k=year+'-'+round;
  const a=primary.get(k),b=secondary.get(k);
  assert(!context[k]&&a&&b&&b.status==='report'&&a.url!==b.url,k);
  assert.ok([a.url,b.url,years.get(year).url].every(u=>new URL(u).protocol==='https:'));
  const d={...a,season:years.get(year).url,second:b.url,status:b.status,mode,
    notes:notes.filter(m=>key(m)===k),cars:{}};
  for(const car of cars){
    if(car[3]===2)continue;
    assert.ok(!d.cars[car[0]]&&Number.isFinite(car[6][7])&&car[6][7]>=0,k);
    d.cars[car[0]]=car;
  }
  context[k]=d;
}
assert.equal(archive.races.length,primary.size);
assert.equal(primary.size,secondary.size);
assert.equal(new Set(second.map(s=>s.url)).size,secondary.size);
assert.equal(new Set(wiki.map(s=>s.url)).size,primary.size);
for(const [year,round,name,date,,rows] of archive.races){
  const r=context[year+'-'+round];
  assert.equal(r.date,date);
  assert.ok(date===r.sourceDate||(name==='Las Vegas Grand Prix'&&Date.parse(date)-Date.parse(r.sourceDate)===86400000));
  const drivers=new Set(rows.map(t=>archive.drivers.find(d=>d.name===t[0])?.ref));
  for(const n of r.notes)assert.ok((n.driver==='*'||drivers.has(n.driver))&&new URL(n.url).protocol==='https:',key(n));
}
assert.equal(Object.values(context).flatMap(r=>r.notes).length,notes.length);
for(const s of seasons)assert.equal(archive.races.filter(r=>r[0]===s.year).length,s.races);
const path=file('docs/context-24.json.gz'),raw=JSON.stringify(context);
if(process.argv.includes('--check'))assert.equal(gunzipSync(readFileSync(path)).toString()===raw,true);
else writeFileSync(path,gzipSync(raw,{level:9}));
console.log(seasons.length,'seasons',primary.size,'race reports',notes.length,'notes');
