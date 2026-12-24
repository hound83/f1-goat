// node tools/build26.mjs [--check]. Use the reviewed sources from 2.4,
// never the old estimates or sampled results as a new score.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {compute,prepare} from '../docs/model.mjs';
import {predict,packFit,unpackFit} from '../docs/fit.mjs';
import {simulate,eventInput} from './sim24.mjs';
import {lists,strongest} from '../docs/ranking.mjs';
const file=f=>new URL('../docs/'+f,import.meta.url);
const json=f=>JSON.parse(readFileSync(file(f+'.json')));
const read=f=>JSON.parse(gunzipSync(readFileSync(file(f+'.json.gz'))));
const save=(name,data)=>{
  const raw=JSON.stringify(data);
  if(process.argv.includes('--check'))assert.ok(JSON.stringify(read(name))===raw,name);
  else writeFileSync(file(name+'.json.gz'),gzipSync(raw,{level:9}));
};
const facts25=[...json('feiten25'),...json('early26'),...json('../research26/qualifying')];
const facts=JSON.stringify(facts25,null,2)+'\n';
if(process.argv.includes('--check'))assert.deepEqual(json('feiten26'),facts25);
else writeFileSync(file('feiten26.json'),facts);
const context24=read('context-24');
for(const row of Object.values(context24))row.cars={};
const data={...read('archive'),incidents:json('incidenten'),facts25,measurements25:read('meting-25'),context24};
const ctx=prepare(data,true);
data.fit=packFit(predict(ctx));
unpackFit(ctx,data.fit);
console.log('Fit',ctx.events.length,'GP');
let i=0;
for(const g of ctx.events){
  const r=eventInput(g),d=context24[g.year+'-'+g.round];
  const grid=simulate(r,true);
  d.mode=r.mode;
  r.cars.forEach((c,j)=>{
    if(!c.shared)d.cars[c.ref]=[c.ref,c.grid,c.pos,c.excluded?1:0,...grid[j]];
  });
  if(++i%300===0)console.log(i,'GP');
}
const result=compute(data),{seasons}=result;
const rows=seasons.map(({weekends,raceScale,qualiScale,util,...s})=>s);
save('fit-26',data.fit);save('context-26',context24);save('start-26',rows);
const top=strongest(result,false,'seasons');
console.log('Valid',top.length,'Faults',seasons.reduce((s,x)=>s+x.faults25,0));
console.table(top.slice(0,15).map(s=>[s.pos,s.ref,s.year,s.nRace,(s.value/1000).toFixed(3)]));
console.table(lists(data,result,{modern:false}).goat.slice(0,8).map(d=>[d.ref,(d.value/1000).toFixed(3)]));


