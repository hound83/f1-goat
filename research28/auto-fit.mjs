// Refit the 2.7 estimator with every focal driver removed from the comparison sample.
// node research28/auto-fit.mjs <path to clean 2.7 checkout>
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
assert(process.argv[2],'Supply the path to a clean 2.7 checkout');
const dir=resolve(process.argv[2],'docs');
const {prepare}=await import(pathToFileURL(resolve(dir,'model.mjs')));
const {predict}=await import(pathToFileURL(resolve(dir,'fit.mjs')));
const file=f=>read(resolve(dir,f));
const packed=n=>JSON.parse(gunzipSync(file(n+'.json.gz')));
const data={...packed('archive-27'),incidents:JSON.parse(file('incidenten.json')),
  facts25:JSON.parse(file('feiten27.json')),measurements25:packed('meting-25'),context24:packed('context-27')};
const all=prepare(data,true).events.filter(g=>g.era!=='Indy'&&g.year<=2025);
const ok=e=>e.start&&e.finish&&!e.shared&&!e.excluded23&&!e.duelBlocked;
const rank=(i,n)=>Math.log((n+.5-i)/(i-.5));
const clean=v=>Math.round(v*1e5)/1e5;
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const frac=(e,rivals)=>rivals.filter(b=>b.pos>e.pos).length/rivals.length;
const observations=[];
for(const g of all){
  for(const [a,b] of g.pairs) {
    if(!a.start||!b.start||a.shared||b.shared||g.teams.get(a.entrant).length!==2||a.entrant!==b.entrant||a.ref===b.ref)continue;
    if(a.chassis&&b.chassis&&a.chassis!==b.chassis)continue;
    const rivals=g.rows.filter(e=>ok(e)&&e.entrant!==a.entrant);
    if(rivals.length<5)continue;
    for(const [x,y] of [[a,b],[b,a]])if(ok(x))observations.push({g,x,y,rivals});
  }
}
function masked(block,ref){
  const events=block.map(g=>{
    const rows=g.rows.filter(e=>e.ref!==ref).map(e=>({...e}));
    const original=new Map(g.rows.filter(e=>e.ref!==ref).map((e,i)=>[e,rows[i]]));
    const teams=new Map();
    for(const e of rows){if(!teams.has(e.entrant))teams.set(e.entrant,[]);teams.get(e.entrant).push(e)}
    const pairs=g.pairs.filter(([a,b])=>original.has(a)&&original.has(b)).map(([a,b,q])=>[original.get(a),original.get(b),q,1/(teams.get(a.entrant).length-1)]);
    // Re-rank the field, including the pace ordering. Never use a raw classification
    // gap from a race in which the removed driver could shift a lap or finishing rank.
    for(const [key,fn] of [['qField',e=>+e.r[6]],['rField',e=>e.pos],['pField',e=>-e.pField]]){
      const f=rows.filter(e=>e[key]!=null).sort((a,b)=>fn(a)-fn(b));
      for(const [i,e] of f.entries())e[key]=rank(i+1,f.length);
    }
    return {year:g.year,era:g.era,round:g.round,rows,teams,pairs};
  });
  const ctx={events,all:events.flatMap(g=>g.rows)};
  assert(ctx.all.every(e=>e.ref!==ref));
  predict(ctx);
  return new Map(events.map(g=>[g.year+'/'+g.round,g]));
}
// Prior teammate form uses only earlier seasons, never a direct meeting with the focal driver.
function prior(ref){
  const scores=new Map(),output=new Map();
  let year;
  for(const g of all){
    if(year!==g.year){
      year=g.year;
      output.set(year,new Map([...scores].map(([d,[w,n]])=>[d,(w+5)/(n+10)-.5])));
    }
    for(const [a,b] of g.pairs){
      if(a.ref===ref||b.ref===ref||!ok(a)||!ok(b)||g.teams.get(a.entrant).length!==2)continue;
      for(const [x,y] of [[a,b],[b,a]]){
        if(!scores.has(x.ref))scores.set(x.ref,[0,0]);
        const z=scores.get(x.ref);z[0]+=+(x.pos<y.pos);z[1]++;
      }
    }
  }
  return output;
}
const full=[];
for(let lo=1950;lo<=2020;lo+=10){
  const block=all.filter(g=>g.year>=lo&&g.year<lo+10);
  const pairs=observations.filter(o=>o.g.year>=lo&&o.g.year<lo+10);
  const out=[];
  for(const ref of new Set(pairs.map(o=>o.x.ref))){
    const maskedEvents=masked(block,ref), levels=prior(ref);
    for(const {g,x,y,rivals} of pairs.filter(o=>o.x.ref===ref)){
      const sample=maskedEvents.get(g.year+'/'+g.round);
      const car=sample.teams.get(x.entrant);
      assert.equal(car.length,1);assert.equal(car[0].ref,y.ref);
      const power=car[0].power;
      // Power relative to typical opposition. All estimates exclude the same fifth of GPs.
      const estimate=avg(rivals.map(b=>1/(1+Math.exp(sample.teams.get(b.entrant)[0].power-power))));
      // Season-local changes. No GP inside the baseline holdout fold is included here.
      const path=[...maskedEvents.values()].filter(z=>z.year===g.year&&z.fold!==sample.fold&&z.teams.has(x.entrant)).map(z=>{
        const values=z.teams.get(x.entrant).filter(e=>!e.shared&&e.qField!=null&&!e.ignoreQRank).map(e=>1/(1+Math.exp(-e.qField)));
        return values.length?[z.round,avg(values)]:null;
      }).filter(Boolean);
      const near=path.filter(([r])=>Math.abs(r-g.round)<=3);
      const delta=near.length&&path.length?avg(near.map(r=>r[1]))-avg(path.map(r=>r[1])):0;
      const previous=levels.get(g.year).get(y.ref)||0;
      out.push([g.year,g.round,x.ref,y.ref,...[frac(x,rivals),estimate,ok(y)?frac(y,rivals):null,previous,delta].map(v=>v==null?null:clean(v))]);
    }
  }
  out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2].localeCompare(b[2]));
  console.log(lo,out.length);
  full.push(...out);
}
assert.equal(full.filter(r=>r[6]!=null).length,9152);
write(new URL('./auto-masked.json.gz',import.meta.url),gzipSync(JSON.stringify(full),{level:9}));
