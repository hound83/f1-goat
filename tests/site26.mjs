import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {compute} from '../docs/model.mjs';
import {lists,strongest,group,combine} from '../docs/ranking.mjs';
import {renderRace} from '../docs/race.mjs';
import {classify} from '../tools/context24.mjs';
const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url));
const packed=f=>JSON.parse(gunzipSync(read(f+'.json.gz')));
const data={...packed('archive'),incidents:JSON.parse(read('incidenten.json')),fit:packed('fit-26'),context24:packed('context-26'),facts25:JSON.parse(read('feiten26.json')),measurements25:packed('meting-25')};
const model=compute(data),ref=lists(data,model,{modern:false}),modern=lists(data,model,{modern:true});
const gp=strongest(model,false,'drive'),weekend=strongest(model,false,'weekend'),qual=strongest(model,false,'quali');
assert.equal(ref.all.length,867);
for(const d of modern.goat){
  const all=ref.byRef.get(d.ref);
  if(all.first>=1982)assert.equal(all.peak,d.value);
}
assert.ok(gp.every(e=>e.value===e.race));
assert.ok(qual.every(e=>e.value===e.quali));
assert.ok(weekend.every(e=>e.hasQ&&e.quali!=null&&e.race!=null&&e.value===combine(e,[75,25,0,0])));
const byRace=group(model.entries,e=>e.year+'-'+e.round);
let counts=[0,0,0];
for(const r of data.races){
  const id=r[0]+'-'+r[1],rows=byRace.get(id),report=data.context24[id];
  assert.ok(report&&report.url&&report.second&&report.season&&report.status==='report');
  assert.equal(rows.length,r[5].length);
  for(const e of rows){
    for(const k of ['race','quali','score','pace','control'])if(e[k]!=null)assert.ok(Number.isFinite(e[k])&&e[k]>=0&&e[k]<=10000);
    if(e.terms24){
      assert.ok(report.cars[e.ref]&&e.finish&&!e.shared&&!e.excluded23);
      const [,pace,duel,move]=e.terms24;
      const weight=30+(pace==null?0:25)+(duel==null?0:15)+(move==null?0:15*(1-(e.control24??0)));
      assert.ok(Math.abs(e.terms24[5]-weight)<1e-8);
      counts[0]++;if(e.terms24[1]!=null)counts[1]++;if(e.control24!=null)counts[2]++;
    }
  }
  const html=renderRace(data,r,rows,rows[0].ref,false);
  assert.ok(html.includes('rp-refs')&&html.includes('rp-report')&&!/\bNaN\b|\bundefined\b|javascript:/.test(html),id);
}
const pair=(year,round,driver)=>byRace.get(year+'-'+round).find(e=>e.ref===driver);
const suzuka=pair(2003,16,'barrichello'),interlagos=pair(2024,21,'max_verstappen');
assert.equal(pair(2003,16,'michael_schumacher').quali,null);
assert.equal(suzuka.hasQ,false);
// Contact on lap seven left fewer than eight safe laps to compare.
assert.equal(pair(2003,16,'michael_schumacher').contact25,true);
assert.equal(suzuka.duelMode25,null);
assert.equal(suzuka.terms24[2],null);
assert.equal(suzuka.partial26,null);
assert.equal(data.context24['2003-16'].cars.barrichello[1],1);
assert.ok(data.context24['2003-16'].cars.barrichello[5][2]<4);
assert.ok(data.context24['2024-21'].cars.max_verstappen[5][2]>7);
assert.ok(interlagos.terms24[3]>0);
assert.ok(pair(2016,20,'max_verstappen').terms24[3]>0);
assert.equal(pair(2012,20,'alonso').duelFiltered,true);
assert.equal(pair(2021,12,'max_verstappen').race,null);
const text=classify(['# Example GP','## Qualifying','The rain began just before qualifying and several drivers retired during the session.',
'## Race','### Race report','The two cars changed the lead twice before the final lap, while a safety car was on the track.']);
assert.deepEqual(text.qual,['regen']);assert.deepEqual(text.tags,['safetycar']);
console.log('2.6 web pages',byRace.size,counts,'races',gp.length,'complete weekends',weekend.length);
