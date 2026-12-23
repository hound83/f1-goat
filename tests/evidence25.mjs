// Reproduce annual scores and the stability panel on the Pages snapshot.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute} from '../docs/model.mjs';
import {combine,lists} from '../docs/ranking.mjs';
import {seasonScales,seasonDraw,stability,evidenceHTML,evidencePanel} from '../docs/evidence.mjs';
import {seasonal25,deduction25,percent25} from '../docs/calibration25.mjs';
import {renderRace} from '../docs/race.mjs';
const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const packed=f=>JSON.parse(gunzipSync(read(f+'.json.gz')));
const data={...packed('archive'),incidents:JSON.parse(read('incidenten.json')),fit:packed('fit-25'),
  facts25:JSON.parse(read('feiten25.json')),measurements25:packed('meting-25'),context24:packed('context-25')};
const race=[100,0,0,0],quali=[0,100,0,0],normal=[75,25,0,0],custom=[55,45,0,0];
const model=compute(data,true),scales=seasonScales(model);
assert.ok(scales.overall.length>1000);
for(const sample of Object.values(scales))assert.deepEqual(sample,[...sample].sort((a,b)=>a-b));
const fixture={weekends:[[1,.15,.6,false],[2,.45,.2,false],[3,null,.1,true]],
  pre25:{race:5500,quali:5500},race:6123,quali:6798,raceScale:[0,1,1],qualiScale:[0,1,1]};
const rr=seasonal25(.15,2,'race')-deduction25(2,1),qq=seasonal25(1.3/3,3,'quali');
const target={pre25:{race:rr,quali:qq},score:percent25((3*rr+qq)/4,scales.overall),race:percent25(rr,scales.race),quali:percent25(qq,scales.quali)};
for(const w of [normal,race,quali,custom]){
  assert.equal(seasonDraw(fixture,w,[0,2,0,1],scales),combine(target,w));
}
let checked=0;
for(const y of model.seasons){
  if(y.indy||!y.weekends?.length)continue;
  const once=Array(Math.max(...y.weekends.map(w=>w[0]))+1).fill(1);
  for(const w of [race,quali,normal,custom]){
    const a=seasonDraw(y,w,once,scales),b=combine(y,w);
    assert.ok(a===b||a!=null&&b!=null&&Math.abs(a-b)<1e-8,y.ref+' '+y.year+' '+w.join('/')+' '+a+' vs '+b);
  }
  checked++;
}
assert.ok(checked>2000);
for(const [year,round,ref]of [[2022,17,'max_verstappen'],[2023,2,'max_verstappen'],[2016,6,'max_verstappen']]){
  const gp=data.races.find(r=>r[0]===year&&r[1]===round);
  const rows=model.entries.filter(e=>e.year===year&&e.round===round);
  const html=renderRace(data,gp,rows,ref,false);
  assert.doesNotMatch(html,/NaN|undefined|Infinity/);
  if(year===2022)assert.match(html,/brandstof/i);
  if(year===2016)assert.match(html,/aftrek telt alleen in het seizoen/i);
}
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
  assert.doesNotMatch(html,/sterke vervanger/);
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
console.log('OK evidence 2.5',checked,'seasons, shared draws, four horizons, GP explanations');

