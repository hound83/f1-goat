// node tools/build28.mjs [--check]. Use the reviewed sources from 2.4,
// never the old estimates or sampled results as a new score.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {compute,prepare} from '../docs/model.mjs';
import {predict,packFit} from '../docs/fit.mjs';

import {lists,strongest} from '../docs/ranking.mjs';
const file=f=>new URL('../docs/'+f,import.meta.url);
const json=f=>JSON.parse(readFileSync(file(f+'.json')));
const read=f=>JSON.parse(gunzipSync(readFileSync(file(f+'.json.gz'))));
const save=(name,data)=>{
  const raw=JSON.stringify(data);
  if(process.argv.includes('--check'))assert.ok(JSON.stringify(read(name))===raw,name);
  else writeFileSync(file(name+'.json.gz'),gzipSync(raw,{level:9}));
};
const facts25=[...json('feiten25'),...json('early26'),...json('../research26/qualifying'),...json('../research27/oldfacts'),...json('../research27/facts')];
const facts=JSON.stringify(facts25,null,2)+'\n';
if(process.argv.includes('--check'))assert.deepEqual(json('feiten27'),facts25);
else assert.deepEqual(json('feiten27'),facts25);
const context24=read('context-24');
const survey=json('../research27/coverage');
for(const [k,row] of Object.entries(context24)){
  row.cars={};const {refs,direct,extra}=survey[k];row.survey27={refs,direct,extra};

  if(row.year===2002)row.season='https://en.wikipedia.org/wiki/2002_Formula_One_World_Championship';
}
const arch=read('archive');
// Official F1 classification and STATS F1 give 70 laps, not 78 in a 75-lap race.
const taylor=arch.races.find(r=>r[0]===1960&&r[1]===4)[5].find(x=>x[0]==='Henry Taylor');
assert.ok([78,70].includes(taylor[5]));taylor[5]=70;
assert.deepEqual(arch,read('archive-27'));
const data={version28:true,...arch,incidents:json('incidenten'),facts25,measurements25:read('meting-25'),context24};
// Experimental autoschatting for backtests only. The site uses the verified
// 2.7 fit and its matching simulations. Never mix a new fit with stale probabilities.
save('fit-28',packFit(predict(prepare(data,true))));
data.fit=read('fit-27');data.context24=read('context-27');
const result=compute(data),{seasons}=result;
const rows=seasons.map(({weekends,raceScale,qualiScale,util,...s})=>s);
save('start-28',rows);
const top=strongest(result,false,'seasons');
console.log('Valid',top.length,'Faults',seasons.reduce((s,x)=>s+x.faults25,0));
console.table(top.slice(0,15).map(s=>[s.pos,s.ref,s.year,s.nRace,(s.value/1000).toFixed(3)]));
console.table(lists(data,result,{modern:false}).goat.slice(0,8).map(d=>[d.ref,(d.value/1000).toFixed(3)]));


