import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {grade26,seasonal25,weighted26} from '../docs/calibration26.mjs';
import {combine} from '../docs/ranking.mjs';
import {season29,race29,perfect29,verified29} from '../docs/scale29.mjs';
import {compute} from '../docs/model.mjs';

const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<tol,`${x} vs ${y}`);
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
for(const convert of [season29,race29]){
  assert.equal(convert(null),null);
  assert.equal(convert(NaN),null);
  assert.equal(convert(5500),5000);
  assert.equal(convert(grade26(0)),1000);
  let prev=convert(grade26(0));
  for(let i=1;i<=10000;i++){
    const current=convert(grade26(i));
    assert(current>prev);
    prev=current;
  }
}
assert.equal(race29(grade26(10000)),10000);
assert.equal(season29(grade26(10000)),9990);

const perfect={calendar:21,starts:21,wins:21,poles:21,fastestPaces:21,cleanWins:21,duels:21,duelWins:21,faults25:0};
const cap=weighted26({race:seasonal25(100,21,'race'),quali:seasonal25(100,21,'quali')});
near(cap,9971.770229,1e-5);
assert(perfect29(perfect));
const review=Array.from({length:21},(_,i)=>({round:i+1,pole:true,bestPace:true,unassisted:true,source:'https://example.org/'+i}));
assert.deepEqual(verified29([...review,review[0]]),{});
assert.deepEqual(verified29([{...review[0],pole:false}]),{});
const sample={...perfect,...verified29(review),pre25:{race:9565,quali:9526}};
assert.equal(combine(sample),10000);
assert.equal(season29(combine(sample),sample),10000);
assert(combine({...sample,poles:20})<10000);
assert.equal(season29(cap,perfect),10000);
assert.equal(season29(null,perfect),null);
for(const k of Object.keys(perfect)){
  assert(!perfect29({...perfect,[k]:undefined}));
  assert(season29(cap,{...perfect,[k]:k==='faults25'?1:20})<10000);
}
assert(!perfect29({...perfect,duels:0,duelWins:0}));
assert(perfect29({...perfect,duels:18,duelWins:18}));
assert(perfect29({...perfect,faults25:undefined,faults:0}));

const docs=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const packed=n=>JSON.parse(gunzipSync(docs(n+'.json.gz')));
const d={version28:true,...packed('archive-27'),incidents:JSON.parse(docs('incidenten.json')),
  context24:packed('context-27'),facts25:JSON.parse(docs('feiten27.json')),
  measurements25:packed('meting-25'),fit:packed('fit-27')};
const m=compute(d);
const ss=m.seasons.filter(s=>s.valid&&s.score!=null).sort((a,b)=>b.score-a.score);
const rr=m.entries.filter(e=>!e.indy&&e.finish&&e.race!=null).sort((a,b)=>b.race-a.race);
assert.equal(ss.length,1281);
assert.equal(rr.length,15586);
assert(ss.every(s=>s.wins<s.calendar&&!perfect29(s)));
const sy=ss.map(s=>season29(s.score,s)),ra=rr.map(e=>race29(e.race));
near(mean(sy),5000);near(mean(ra),5000);
assert(sy.every((v,i)=>(v>=9750)===(ss[i].score>=9750)));
assert.equal(sy.filter(v=>v>=9750).length,6);
assert.equal(ra.filter(v=>v>=9750).length,62);
for(const a of [sy,ra])assert(a.every((v,i)=>v<10000&&(!i||v<=a[i-1])));
[9931.8,9921.12,9829.8,9801,9777.6,9771.6].forEach((v,i)=>near(sy[i],v));
near(ra[0],9939);
const base=packed('vergelijk-28').g.map(([ref,,,pos,value])=>{
  const best=ss.filter(s=>s.ref===ref).slice(0,5).map(s=>s.score);
  assert.equal(best.length,5);
  near(mean(best),value,.00501);
  return {ref,pos,shown:season29(mean(best))};
}).sort((a,b)=>a.pos-b.pos);
assert.equal(base.length,52);
assert(base.every((row,i)=>row.pos===i+1&&(!i||row.shown<=base[i-1].shown)));
near(base[0].shown,9771.816389206217);
near(base[1].shown,9650.743360700956);
console.log('2.9 scale OK: 1281 seasons, 15586 race grades, 52 unchanged profile positions, verified perfect season.');

