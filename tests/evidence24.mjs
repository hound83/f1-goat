// Reproduce annual scores and the stability panel on the Pages snapshot.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute,indexScore} from '../docs/model.mjs';
import {combine,lists} from '../docs/ranking.mjs';
import {seasonDraw,stability,evidenceHTML,evidencePanel} from '../docs/evidence.mjs';
import {redrawRace} from '../docs/performance23.mjs';
import {redraw24} from '../docs/performance24.mjs';
const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const packed=f=>JSON.parse(gunzipSync(read(f)));
const data={...packed('archive.json.gz'),incidents:JSON.parse(read('incidenten.json')),fit:packed('fit-23.json.gz'),context24:packed('context-24.json.gz')};
const race=[100,0,0,0],quali=[0,100,0,0],normal=[75,25,0,0];
const sample={race:7123,quali:6241,raceScale:[0,1,1],qualiScale:[0,1,1],weekends:[
  [1,.75,-.4,.5,.75,25,10,14,9],
  [2,-1,null,-1,null,null,null,null,null],
  [3,null,.25,null,null,null,null,null,null],
  [4,.3,.2,.1,.4,8,7,10,11]
]};
const draws=[0,2,1,1,0];
const raw=redraw24(sample.weekends,draws);
assert.equal(seasonDraw(sample,race,draws),indexScore(raw));
assert.equal(seasonDraw(sample,quali,draws),indexScore((-.8+.25)/3));
assert.equal(seasonDraw(sample,race,[0,0,3]),indexScore(-1));
assert.equal(seasonDraw(sample,quali,[0,0,3]),sample.quali);
assert.equal(seasonDraw(sample,race,[0,0,0,3]),sample.race);
assert.equal(seasonDraw(sample,normal,[]),combine(sample,normal));
assert.equal(seasonDraw({...sample,race:null},race,draws),null);
const repeated=sample.weekends.flatMap((w,i)=>Array(draws[i+1]).fill(w));
assert.ok(Math.abs(raw-redraw24(repeated,[0,1,1,1,1]))<1e-10);
const legacy={...sample,weekends:sample.weekends.map(w=>w.slice(0,7))};
const previous=redrawRace(legacy.weekends,draws);
assert.equal(seasonDraw(legacy,race,draws),indexScore(previous));
assert.notEqual(indexScore(previous),indexScore(raw));

// A draw containing every weekend exactly once should reproduce the displayed
// unrounded combination, including seasons with censored races and incidents.
const model=compute(data,true);
let checked=0;
for(const y of model.seasons){
  if(y.indy||!y.weekends?.length)continue;
  assert.ok(y.weekends.every(w=>w.length>=9));
  const once=Array(Math.max(...y.weekends.map(w=>w[0]))+1).fill(1);
  for(const w of [race,quali,normal]){
    assert.equal(seasonDraw(y,w,once),combine(y,w),y.ref+' '+y.year+' '+w.join('/'));
  }
  checked++;
}
assert.ok(checked>2000);
const rows=a=>[...a].map(([ref,{lo,hi,one,three}])=>[ref,lo,hi,one,three]);
for(const [modern,n,w] of [[false,5,normal],[true,10,race],[false,15,quali],[true,0,[55,45,0,0]]]){
  const dist=stability(model,modern,n,w);
  const base=lists(data,model,{modern,n,custom:w}).goat;
  assert.equal(dist.size,base.length);
  assert.equal(stability(model,modern,n,w),dist);
  for(const d of base){
    const row=dist.get(d.ref);
    assert.equal(row.d.value,d.value);
    assert.ok(1<=row.lo&&row.lo<=row.hi&&row.hi<=dist.size);
    assert.ok(0<=row.one&&row.one<=row.three&&row.three<=100);
  }
  for(const [key,total] of [['one',100],['three',300]]){
    assert.ok(Math.abs([...dist.values()].reduce((s,z)=>s+z[key],0)-total)<1e-7);
  }
  const html=evidenceHTML(model,base[0].ref,modern,n,w);
  assert.doesNotMatch(html,/NaN|undefined|Infinity/);
  assert.match(html,/600/);
  assert.equal(html.includes('sterke vervanger'),!!w[0]);
}
// Changing the display order must leave weekend blocks and the seed intact.
const reordered={...model,entries:[...model.entries].reverse()};
assert.deepEqual(rows(stability(model,false,5,normal)),rows(stability(reordered,false,5,normal)));
// Mimic a profile render. Opening triggers the work, closing pauses it and
// resuming must produce the same panel as a synchronous calculation.
const pairArgs=[model,'max_verstappen',false,5,normal];
const fresh={...model};
let done;
const completed=new Promise(resolve=>{done=resolve});
const progress={value:0};
const panel=new EventTarget();
panel.open=false;
const slot={parentElement:panel,isConnected:true,querySelector:()=>progress,set innerHTML(value){done(value)}};
globalThis.document={getElementById:()=>slot};
try{
  assert.doesNotMatch(evidencePanel(model,'ascari',false,5,null,false),/<progress/);
  const placeholder=evidencePanel(fresh,...pairArgs.slice(1),true);
  assert.match(placeholder,/<progress/);
  await Promise.resolve();
  assert.equal(progress.value,0);
  panel.open=true;panel.dispatchEvent(new Event('toggle'));
  panel.open=false;
  await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(progress.value,0);
  panel.open=true;panel.dispatchEvent(new Event('toggle'));
  const ready=await completed;
  assert.equal(progress.value,600);
  assert.ok(evidenceHTML(...pairArgs).includes(ready));
}finally{delete globalThis.document}
console.log('OK evidence 2.4',checked,'seasons, 2.3 fallback, shared draws, four horizons');
