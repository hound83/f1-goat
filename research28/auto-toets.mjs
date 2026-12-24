// node research28/auto-toets.mjs
// Test of held-driver race rank conditional on a two-car finish.
// Inputs are the frozen 2.7 masked fits and independently recorded practice times.
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const read=n=>JSON.parse(file(new URL('./auto-'+n+'.json',import.meta.url)));
const archive=JSON.parse(gunzipSync(file(new URL('../docs/archive-27.json.gz',import.meta.url))));
const codes=new Map(archive.drivers.map(d=>[d.name,d.ref]));
const times=read('training').times;
const practices=new Map();
const counts=[0,0];
for(const [year,round,,,,entries] of archive.races){
  const key=year+'-'+round;
  if(!times[key])continue;
  const session=times[key].map((row,i)=>{
    if(!row)return new Map();
    assert.equal(row.length,entries.length);
    counts[i]+=row.filter(Boolean).length;
    return new Map(row.map((t,j)=>[codes.get(entries[j][0]),t]).filter(([,t])=>t>0));
  });
  practices.set(key,session);
}
assert.deepEqual(counts,[14740,7637]);
const rows=JSON.parse(gunzipSync(file(new URL('./auto-masked.json.gz',import.meta.url))))
 .map(([year,r,d,m,y,car,mate,prior,trend])=>{
    const rank=t=>{
      if(!t?.has(m))return null;
      const other=[...t].filter(([ref])=>ref!==d&&ref!==m);
      if(other.length<5)return null;
      return other.filter(([,v])=>v>t.get(m)).length/other.length;
    };
    const [fp,warm]=(practices.get(year+'-'+r)||[]).map(rank);
    return {year,r,d,m,y,car,mate,prior,trend,fp,warm};
 });
assert.equal(rows.filter(e=>e.mate!=null).length,9152);
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
const round=n=>+n.toFixed(5);
const groups=(a,k)=>{
  const g=new Map();
  for(const x of a){const key=k(x);if(!g.has(key))g.set(key,[]);g.get(key).push(x)}
  return [...g.values()];
};
// Unweighted least squares, intercept included. Fit all variables only on older blocks.
function solve(train,predictors){
 const vec=e=>[1,...predictors.map(p=>e[p])];
 const k=predictors.length+1;
 const m=Array.from({length:k},()=>Array(k+1).fill(0));
 for(const e of train){
   const v=[...vec(e),e.y];
   for(let i=0;i<k;i++)for(let j=0;j<=k;j++)m[i][j]+=v[i]*v[j];
 }
 for(let i=0;i<k;i++){
   const h=m[i][i];assert(Math.abs(h)>1e-8);
   for(let j=i;j<=k;j++)m[i][j]/=h;
   for(let u=0;u<k;u++)if(u!==i){
     const x=m[u][i];for(let j=i;j<=k;j++)m[u][j]-=x*m[i][j];
   }
 }
 const b=m.map(r=>r[k]);
 return {b,estimate:e=>Math.max(0,Math.min(1,vec(e).reduce((s,v,j)=>s+v*b[j],0)))};
}
function boost(data){
 const pool=groups(data,x=>x.e.year+'-'+x.e.r).map(g=>[g.reduce((s,x)=>s+x.err0,0),g.reduce((s,x)=>s+x.err,0)]);
 let seed=202812;
 const picks=[];
 for(let i=0;i<2000;i++){
   let a=0,b=0;
   for(let j=0;j<pool.length;j++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const v=pool[Math.floor(seed/4294967296*pool.length)];
    a+=v[0];b+=v[1];
   }
   picks.push(100*(1-b/a));
 }
 picks.sort((a,b)=>a-b);
 return [round(picks[50]),round(picks[1949])];
}
function test(start,cutoff,end,session,both=true){
 const all=rows.filter(e=>e.year>=start&&e.year<=end&&(!session||e[session]!=null)&&(!both||e.mate!=null));
 const train=all.filter(e=>e.year<cutoff),hold=all.filter(e=>e.year>=cutoff);
 const options={baseline:['car'],trend:['car','trend'],prior:['car','prior']};
 if(session){options.practiceOnly=['car',session];options.practice=['car',session,'prior']}
 if(both){options.teammate=['mate','prior'];options.mixed=['car','mate','prior'];}
 options.combined=['car',...(both?['mate']:[]),'prior','trend',...(session?[session]:[])];
 const base=solve(train,options.baseline),stats={};
 for(const [k,cols] of Object.entries(options)){
  const model=solve(train,cols);
  const pred=hold.map(e=>({e,err:Math.abs(e.y-model.estimate(e)),err0:Math.abs(e.y-base.estimate(e))}));
  const mae=avg(pred.map(z=>z.err)),mae0=avg(pred.map(z=>z.err0));
  stats[k]={cols,weights:model.b.map(round),mae:round(100*mae),gain:round(100*(1-mae/mae0)),
   interval:k==='baseline'?null:boost(pred),seasonsWon:groups(pred,t=>t.e.year).filter(g=>avg(g.map(z=>z.err-z.err0))<0).length};
 }
 return {start,cutoff,end,session,both,train:train.length,test:hold.length,gps:groups(hold,e=>e.year+'-'+e.r).length,stats};
}
const output=[
 test(1950,1960,1981),test(1950,1980,1999),test(1984,1990,2003,'warm'),
 test(1988,2000,2009,'fp'),test(1988,2010,2025,'fp'),test(1950,2010,2025),
 test(1984,1990,2003,'warm',false),test(1988,2000,2009,'fp',false),test(1988,2010,2025,'fp',false)
];
if(process.argv.includes('--json')) console.log(JSON.stringify(output));
else for(const v of output){
 console.log(v.start,v.cutoff,v.end,v.session,v.both,v.train,v.test,v.gps);
 for(const [k,s] of Object.entries(v.stats))console.log(' ',k,s.mae,s.gain,s.interval,s.seasonsWon);
}

