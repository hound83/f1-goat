import {inputs,publish} from './data.mjs';
import {prepare,firstChances} from '../docs/model.mjs';
import {predict,unpackFit,packFit} from '../docs/fit.mjs';
import assert from 'node:assert/strict';
const data=inputs();data.version28=false;
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(v=>(v-m)**2)))};
function proxy(ctx){
 const result=[];
 for(const g of ctx.events){
  if(g.era==='Indy')continue;
  const cars=g.finishCars.map(c=>[c[0].entrant,mean(c.map(e=>e.oppSpeed)),c]);
  for(let i=0;i<cars.length;i++){
    const e=cars[i][2][0];
    if(e.shared||e.excluded23||e.duelBlocked||!e.finish||cars.length<3)continue;
    const a=cars.map(([,s],k)=>k===i?e.speed:s);
    const p=firstChances(a,cars.map(x=>x[0]),g.year);
    let pos=1;
    for(let j=0;j<a.length;j++)if(j!==i)pos+=p[j]+(1-p[i]-p[j])*a[j]/(a[j]+a[i]);
    const rank=1+cars.filter(c=>c[2][0].pos<e.pos).length;
    result.push([g.year,Math.abs(rank-pos),Math.abs(e.levelDelta)]);
  }
 }
 return result;
}
const base=unpackFit(prepare(data,true),data.fit);
const samples=[proxy(base)];
for(const cfg of [{balanced:true},{decay:2,balanced:true}]){
 const alt=predict(prepare(data,true),cfg);
 const a=proxy(alt);assert.equal(a.length,samples[0].length);samples.push(a);
 console.log('Fitted',cfg);
}
const rows=[];
for(const [lo,hi,limit] of [[1950,1981,Infinity],[1982,2013,Infinity],[2014,2026,Infinity],[2014,2026,.25]]){
 const use=samples[0].flatMap(([y,,d],i)=>y>=lo&&y<=hi&&d<=limit?[i]:[]);
 const mae=samples.map(s=>mean(use.map(i=>s[i][1])));
 const diff=samples.slice(1).map(s=>{
   const sums=new Map();
   for(const i of use){let [y,err]=s[i],v=sums.get(y)??[0,0];v[0]+=err-samples[0][i][1];v[1]++;sums.set(y,v)}
   let seed=934;const groups=[...sums.values()];
   const draws=Array.from({length:2000},()=>{let sum=0,n=0;for(let i=0;i<groups.length;i++){
    const g=groups[(seed=seed*16807%2147483647)%groups.length];sum+=g[0];n+=g[1];
   }return sum/n}).sort((a,b)=>a-b);
   return [draws[50],draws[1949]];
 });
 rows.push({lo,hi,near:limit<1,n:use.length,mae,diff});
}
const eras=[];
for(const [lo,hi] of [[1950,1969],[1970,1981],[1982,1999],[2000,2013],[2014,2026]]){
 const groups=base.events.filter(g=>g.era!=='Indy'&&g.year>=lo&&g.year<=hi);
 const a=groups.map(g=>g.rows.filter(e=>e.start&&!e.shared));
 const observed=a.filter(g=>g.length>=6);
 eras.push({lo,hi,n:observed.length,carSpread:mean(observed.map(g=>sd(g.map(e=>e.power)))),driverSpread:mean(observed.map(g=>sd(g.map(e=>e.levelDelta)))),finish:mean(observed.map(g=>g.filter(e=>e.finish&&!e.excluded23).length/g.length))});
}
// Require a repeatable reduction across the field AND near-average drivers.
const passed=[0,1].map(i=>rows.slice(2).every(r=>r.diff[i][1]<0)&&rows[1].mae[i+1]<rows[1].mae[0]);
console.log(JSON.stringify({rows,eras,passed}));
publish('car30.json',{rows,eras,passed});
