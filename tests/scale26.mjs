import assert from 'node:assert/strict';
import {data,baseline as m,years as list,rd,print} from '../research26/sample.mjs';
import {combine,strongest} from '../docs/ranking.mjs';
import {seasonDraw,seasonSensitivity26} from '../docs/evidence.mjs';
import {centre26,raceWidth} from '../docs/centre26.mjs';
import {grade26} from '../docs/calibration26.mjs';
import {compute} from '../docs/model.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const packed=n=>JSON.parse(gunzipSync(readFileSync(new URL('../docs/start-'+n+'.json.gz',import.meta.url))));
const preview=packed('26');
assert.equal(preview.length,m.seasons.length);
assert.equal(grade26(5000),5500);
assert.ok(Math.abs(grade26(5000+5000/3)-8572.1)<.1);
for(let n=1;n<=10000;n++)assert(grade26(n)>grade26(n-1));
for(const [i,y] of m.seasons.entries()){
 const sample=preview[i];
 assert.equal(sample.ref,y.ref);assert.equal(sample.year,y.year);assert.equal(sample.score,y.score);
 if(!y.valid)continue;
 assert.equal(y.score,combine(y,[75,25]));
 const arr=[0,25,40,60,74,75,76,80,100].map(t=>combine(y,[t,100-t]));
 for(const [j,z] of arr.entries())if(j>0)assert((z-arr[j-1])*(y.pre25.race-y.pre25.quali)>=0);
 assert.equal(arr[0],y.quali);assert.equal(arr.at(-1),y.race);
 assert.equal(combine(y,[3,1]),y.score);
 assert.ok(Math.abs(arr[4]-arr[5])<240&&Math.abs(arr[5]-arr[6])<240);
 const base=y.weekends.map(w=>w[1]).filter(x=>x!=null);
 assert.ok(Math.abs(centre26(base,raceWidth)+centre26(base.map(x=>-x),raceWidth))<1e-8);
}
for(const s of list.filter(x=>x.pos<=30||x.pos%75===0)){
 const sensitivity=seasonSensitivity26(m,s);
 const ranks=s.weekends.filter(([,a,b,c])=>a!=null||b!=null||c).map(([k])=>{
  const draw=Array(Math.max(...s.weekends.map(w=>w[0]))+1).fill(1);draw[k]=0;
  const z=seasonDraw(s,[75,25],draw);
  const rows=list.map(x=>x===s?{...x,value:z}:x);
  rows.sort((a,b)=>b.value-a.value||a.ref.localeCompare(b.ref,'en')||a.year-b.year);
  return 1+rows.findIndex(x=>x.ref===s.ref&&x.year===s.year);
 });
 assert.deepEqual(sensitivity,{lo:Math.min(...ranks),hi:Math.max(...ranks)});
}
const rows=m.entries;
for(const [year,round,driver] of [[2022,15,'hamilton'],[2022,15,'tsunoda'],[2022,15,'russell'],[2023,6,'norris'],[2023,8,'gasly']]){
 const row=rows.find(x=>x.year===year&&x.round===round&&x.ref===driver);
 assert.ok(row.qualNote&&row.qualSource);
}
const half=rows.filter(x=>x.duelMode25==='partial');
assert.ok(half.every(x=>x.terms24&&x.partial26&&x.partial26.n>=8&&x.gap26===x.partial26.gap));
assert.ok(half.length>300);
console.log('Fixed mapping, weights, preview, published data and single-weekend sensitivity verified.');
if(process.argv.includes('--ablate')){
 for(const opts of [{},{career:false},{sparse:false},{raceWidth:Infinity}]){
  const years=Object.keys(opts).length?strongest(compute(data,true,opts),false,'seasons'):list;
  print([Object.keys(opts)[0]??'2.6',...years.filter(s=>s.ref==='max_verstappen'&&s.year>=2020&&s.year<=2025||s.ref==='hamilton'&&s.year===2019||s.ref==='alonso'&&s.year===2012||s.ref==='rindt'&&s.year===1970).map(s=>[s.year,s.pos,rd(s.score/1000)])]);
 }
}