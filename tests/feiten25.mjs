import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {select25, register25} from '../docs/selection25.mjs';
import {incidents as priorQ} from '../docs/qfacts25.mjs';

const read = name => readFileSync(new URL('../docs/'+name,import.meta.url));
const facts25 = JSON.parse(read('feiten25.json'));
const incidents = JSON.parse(read('incidenten.json'));
const {drivers,races} = JSON.parse(gunzipSync(read('archive.json.gz')));
const names = new Map(drivers.map(d=>[d.ref,d.name]));
const registry=register25({incidents,facts25});
const seen = new Set();
const race = new Set(['contact','damage','limited_damage','order','decisive_order','self_crash','technical','neutral','retired']);
const qualifying = new Set(['red_flag','lost_attempt','fuel','technical','external','weather']);
for(const row of facts25){
  const {year,round,ref,phase,kind,note,url,stage}=row;
  const key=[year,round,ref].join('/');
  const id=key+'/'+phase;
  assert(!seen.has(id),'Dubbele vermelding '+id);
  seen.add(id);
  const event=races.find(r=>r[0]===year&&r[1]===round);
  const r=event?.[5].find(d=>d[0]===names.get(ref));
  assert(r,'Geen deelname voor '+id);
  assert(note.trim().length>20,id);
  assert.equal(new URL(url).protocol,'https:',id);
  assert.deepEqual(Object.keys(row).filter(k=>!['year','round','ref','kind','phase','stage','note','url'].includes(k)),[],id);
  if(phase==='race'){
    assert(race.has(kind)&&stage===undefined,id);
  } else {
    assert.equal(phase,'qualifying',id);
    assert(qualifying.has(kind)&&[1,2,3].includes(stage),id);
    assert(!priorQ.has(key),'Dubbel in kwalificatiebronnen '+key);
    if(kind==='lost_attempt')assert(r[6+stage],'Geen eerdere ronde in die sessie '+id);
  }
  const times=r.slice(7,10).map(s=>s?s.split(':').reduce((x,t)=>60*x+Number(t),0):null);
  const e={year,round,ref,r,times:times.slice(),start:true,finish:/^(Finished|\+\d+ Laps?)$/.test(r[14])};
  select25([e],registry,null,true);
  if(phase==='qualifying'){
    assert.equal(e.ignoreQRank,true,id);
    assert.equal(e.lostStage25,kind==='lost_attempt'?stage:undefined,id);
    assert.deepEqual(e.times,kind==='lost_attempt'?times:times.map((t,i)=>i<stage-1?t:null),id);
    assert(!e.duelBlocked,id);
  } else if(kind==='self_crash'){
    assert(e.incidentApplied,id);
  } else if(kind==='retired'){
    assert(!e.finish&&!e.incidentApplied&&e.excluded23,id);
  } else if(kind==='limited_damage'){
    assert(e.paceBlocked25&&e.duelBlocked&&!e.excluded23,id);
  } else if(kind==='order'){
    assert(e.duelBlocked&&!e.excluded23,id);
  } else {
    assert(e.excluded23&&!e.incidentApplied,id);
  }
}
console.log(facts25.length+' feiten gecontroleerd op bron, deelname en sessie.');

