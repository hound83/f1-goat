// node research28/auto-vervanger.mjs
// Test a single FP1 update to the car against actual finishing position.
// Only the OTHER car's practice performance is used for the adjustment.
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {prepare,firstChances} from '../docs/model.mjs';
import {predict,unpackFit} from '../docs/fit.mjs';
import assert from 'node:assert/strict';
const docs=f=>file(new URL('../docs/'+f,import.meta.url));
const packed=n=>JSON.parse(gunzipSync(docs(n+'.json.gz')));
const fp=JSON.parse(file(new URL('./auto-training.json',import.meta.url))).times;
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const rnd=n=>+n.toFixed(5);
const scales=[0,.25,.5,.75,1,1.25,1.5,2];
const fields=[['alles',()=>true],['gemiddeld',e=>Math.abs(e.levelDelta)<=.15],['nieuwTeam',e=>e.newTeam]];
function position(s,rivals,teams,year){
 const p=firstChances([s,...rivals],teams,year);
 let v=1;
 for(let j=0;j<rivals.length;j++)v+=p[j+1]+(1-p[0]-p[j+1])*rivals[j]/(rivals[j]+s);
 return v;
}
function collect(ver,isolate=false){
 const data={...packed('archive-27'),version28:ver===28,incidents:JSON.parse(docs('incidenten.json')),
  facts25:JSON.parse(docs('feiten27.json')),measurements25:packed('meting-25'),context24:packed('context-27')};
 const ctx=isolate?predict(prepare(data,true,{qual28:false})):unpackFit(prepare(data,true),packed('fit-'+ver)),out=[];
 const history=new Set(ctx.all.filter(e=>e.start).map(e=>[e.ref,e.year,e.entrant].join('/')));
 for(const g of ctx.events){
  const practice=fp[g.year+'-'+g.round]?.[0];
  if(!practice||g.year<1988||g.year>2025)continue;
  const finishers=g.finishCars.map(crew=>({crew,pos:crew[0].pos,oppSpeed:mean(crew.map(x=>x.oppSpeed))}));
  for(const e of g.rows){
   if(!e.start||!e.finish||e.shared||e.excluded23||e.duelBlocked||e.peers.length!==1)continue;
   const m=e.peers[0];
   if(!m.start||m.shared||!practice[m.idx]||(e.chassis&&m.chassis&&e.chassis!==m.chassis))continue;
   const field=g.rows.filter(z=>z.entrant!==e.entrant&&z.start&&!z.shared&&practice[z.idx]>0);
   if(field.length<5)continue;
   const score=mean(field.map(z=>+(practice[m.idx]<practice[z.idx])));
   const expected=mean(field.map(z=>m.oppSpeed/(m.oppSpeed+z.oppSpeed)));
   const signal=score-expected;
   const rest=finishers.filter(x=>!x.crew.includes(e));
   if(rest.length<5)continue;
   const teams=[e.entrant,...rest.map(x=>x.crew[0].entrant)],strengths=rest.map(x=>x.oppSpeed);
   const actual=1+rest.filter(x=>x.pos<e.pos).length;
   const err=scales.map(b=>Math.abs(position(e.speed*Math.exp(b*signal),strengths,teams,g.year)-actual));
   out.push({year:e.year,gp:e.year+'-'+e.round,ref:e.ref,levelDelta:e.levelDelta,
     newTeam:!history.has([e.ref,e.year-1,e.entrant].join('/')),err});
  }
 }
 return out;
}
function study(rows,cutoff,end,compare=false){
 const train=rows.filter(e=>e.year<cutoff);
 const fitted=scales.map((b,j)=>mean(train.map(r=>r.err[j])));
 const j=compare?1:fitted.indexOf(Math.min(...fitted));
 const test=rows.filter(e=>e.year>=cutoff&&e.year<=end);
 const result={cutoff,end,b:compare?null:scales[j],train:compare?0:train.length};
 for(const [name,choose] of fields){
  const sample=test.filter(choose);
  const a=mean(sample.map(r=>r.err[0])),b=mean(sample.map(r=>r.err[j]));
  const blocks=new Map();
  for(const row of sample){
   if(!blocks.has(row.gp))blocks.set(row.gp,[0,0]);
   const p=blocks.get(row.gp);p[0]+=row.err[0];p[1]+=row.err[j];
  }
  let seed=18002;const gps=[...blocks.values()],values=[];
  for(let turn=0;turn<5000;turn++){
   let x=0,y=0;
   for(let z=0;z<gps.length;z++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const u=gps[Math.floor(seed/4294967296*gps.length)];x+=u[0];y+=u[1];
   }
   values.push(100*(1-y/x));
  }
  values.sort((a,b)=>a-b);
  result[name]={n:sample.length,gps:gps.length,from:rnd(a),to:rnd(b),gain:rnd(100*(1-b/a)),ci:[rnd(values[125]),rnd(values[4874])]};
 }
 return result;
}
const samples={};
for(const v of [27,28]){
 const rows=samples[v]=collect(v);assert(rows.length>7000);
 console.log(v===27?'2.7':'2.8 experimental',JSON.stringify([study(rows,2000,2009),study(rows,2010,2025)]));
}
const key=e=>e.gp+'/'+e.ref,old=new Map(samples[27].map(e=>[key(e),e.err[0]]));
for(const [label,sample] of [['experimental',samples[28]],['without changed quali in fit',collect(28,true)]]){
 const paired=sample.filter(e=>old.has(key(e))).map(e=>({...e,err:[old.get(key(e)),e.err[0]]}));
 console.log('2.7 -> 2.8 '+label,JSON.stringify([study(paired,2000,2009,true),study(paired,2010,2025,true)]));
}

