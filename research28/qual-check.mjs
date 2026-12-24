// Offline, no fitted scores used. node research28/qual-check.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {strict as assert} from 'node:assert';
import {entrant27,chassis27} from '../docs/entrants27.mjs';
import {register25,select25} from '../docs/selection25.mjs';
import {candidate28,qualGap28} from '../docs/qual28.mjs';
import sessions from '../docs/qrows28.mjs';
const file=name=>new URL('../docs/'+name,import.meta.url);
const json=name=>JSON.parse(readFileSync(file(name+'.json'),'utf8'));
const packed=name=>JSON.parse(gunzipSync(readFileSync(file(name+'.json.gz'))));
const data=packed('archive-27'),context=packed('context-27');
const names=new Map(data.drivers.map(d=>[d.name,d.ref]));
const facts=register25({...data,incidents:json('incidenten'),facts25:json('feiten27')});
const seconds=s=>s?String(s).split(':').reduce((n,x)=>60*n+Number(x),0):null;
const gap=(x,y)=>200*(y-x)/(x+y);
const key=e=>[e.y,e.r,e.a,e.b].join(':');
const times=Object.values(sessions).flatMap(Object.values);
assert.equal(times.length,6634);
const raw={extraRows:times.length,long:times.filter(x=>Math.max(...x)>=300000).length,
  largeSpread:times.filter(x=>Math.max(...x)/Math.min(...x)>=1.3).length};
const obs=[];
let matched=0;
for(const [year,round,name,,,raw] of data.races){
  if(name==='Indianapolis 500'||year<1980||year>=1996&&year<2003||year===2005)continue;
  const rows=raw.map(r=>{
    const ref=names.get(r[0]),team=r[1],status=r[4];
    return {r,year,round,ref,team,start:status!=null&&!['W','E','F'].includes(status),
      entrant:entrant27(year,round,team,ref),chassis:chassis27(year,round,team,ref),times:r.slice(7,10).map(seconds)};
  });
  for(const row of rows.filter(r=>r.start)){
    const pair=sessions[year+'/'+round]?.[row.ref];
    if(pair){matched++;assert.equal(Math.round(row.times[0]*1000),year<=1995?Math.min(...pair):pair[1])}
  }
  select25(rows,facts,context[year+'-'+round],true);
  const runners=rows.filter(x=>x.start&&!x.qualNote&&!x.ignoreQRank&&!x.lostStage25&&x.chassis);
  for(const a of runners)for(const b of runners){
    if(a.ref>=b.ref||a.entrant!==b.entrant||a.chassis!==b.chassis)continue;
    const k=[2,1,0].find(i=>a.times[i]&&b.times[i]&&
      Math.max(a.times[i],b.times[i])/Math.min(a.times[i],b.times[i])<1.3);
    if(k==null)continue;
    const previous=gap(a.times[k],b.times[k]);
    const q=candidate28(a,b);
    const result=qualGap28(a,b,previous);
    assert.equal(result,q?.gap??previous);
    const entry={y:year,r:round,a:a.ref,b:b.ref,entrant:a.entrant,previous,result,n:q?.sessions??0};
    if(q){
      assert.equal(a.qual28.at(-1).mate,b.ref);
      assert(Math.abs(a.qual28.at(-1).gap+b.qual28.at(-1).gap)<1e-10);
      assert.equal(q.gaps.length,q.sessions);
      assert.equal(qualGap28(a,b,null),null);
      for(const field of [{qualNote:'interrupted'},{shared:true},{ignoreQRank:true},{lostStage25:2},{start:false},{entrant:'other'},{chassis:null},{chassis:'other'},{round:0}])
        assert.equal(qualGap28({...a,...field},b,previous),previous);
    }
    if(year>=2006&&k===2){
      const trimmed=candidate28({...a,times:a.times.slice(0,2)},{...b,times:b.times.slice(0,2)});
      if(trimmed)entry.masked={previous:trimmed.gaps[1],result:trimmed.gap,target:previous};
    }
    obs.push(entry);
  }
}
assert.equal(matched,6634);
const index=new Map(obs.map(x=>[key(x),x]));
assert.equal(index.size,obs.length);
for(const e of obs){
  const next=index.get(key({...e,r:e.r+1}));
  if(next?.entrant===e.entrant)e.target=next.previous;
}
// Within each period sample entire weekends, so simultaneous duels stay together.
function measure(rows){
  const map=new Map();
  for(const x of rows){
    const id=x.y*100+x.r;
    const block=map.get(id)??[0,0];
    block[0]+=Math.abs(x.previous-x.target);
    block[1]+=Math.abs(x.result-x.target);
    map.set(id,block);
  }
  const blocks=[...map.values()],n=blocks.length;
  assert(n>0);
  let seed=280422;
  function sample(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return blocks[Math.floor(seed*n/4294967296)]}
  const deltas=[];
  for(let i=0;i<10000;i++){
    let a=0,b=0;
    for(let j=0;j<n;j++){const v=sample();a+=v[0];b+=v[1]}
    deltas.push(100*(1-b/a));
  }
  deltas.sort((a,b)=>a-b);
  const mae=j=>blocks.reduce((s,v)=>s+v[j],0)/rows.length;
  const a=mae(0),b=mae(1),round=x=>Number(x.toFixed(5));
  return {duels:rows.length,gp:n,before:round(a),after:round(b),gain:round(100*(1-b/a)),interval:[round(deltas[250]),round(deltas[9749])]};
}
const periods=[[1980,1987],[1988,1995],[1980,1995],[2003,2004],[2006,2009],[2010,2017],[2018,2026],[2006,2026],[1980,2026]];
const used=obs.filter(x=>x.n>0);
const checks=periods.map(([start,end])=>{
  const rows=used.filter(e=>e.y>=start&&e.y<=end);
  const eligible=rows.filter(e=>Number.isFinite(e.target));
  const result={start,end,updated:rows.length,gp:new Set(rows.map(r=>r.y*100+r.r)).size,
    two:rows.filter(r=>r.n===2).length,three:rows.filter(r=>r.n===3).length,
    nextGP:measure(eligible)};
  if(start>=2006){
    result.nextTwo=measure(eligible.filter(e=>e.n===2));
    result.nextThree=measure(eligible.filter(e=>e.n===3));
    result.maskedQ3=measure(obs.filter(e=>e.y>=start&&e.y<=end&&e.masked).map(e=>({...e,...e.masked})));
  }
  return result;
});
for(const p of checks.filter(x=>['1980-1995','2003-2004','2006-2026'].includes(x.start+'-'+x.end)))assert(p.nextGP.interval[0]>0);
const byYear=Array.from({length:47},(_,i)=>1980+i).map(y=>{
  const rows=used.filter(e=>e.y===y);
  return [y,rows.length,new Set(rows.map(r=>r.r)).size];
});
const report={raw,checks,byYear};
const dst=new URL('./qual-validation.json',import.meta.url);
if(process.argv.includes('--check'))assert.deepEqual(JSON.parse(readFileSync(dst,'utf8')),report);
else writeFileSync(dst,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({raw,checks}));

