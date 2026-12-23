// Validate the win component of the research simulation, not new ratings.
// Compare exact probabilities for identical fields. Never score a rounded MC draw.
import assert from 'node:assert/strict';
import {archive,eventInput} from '../tools/sim24.mjs';
import {firstChances} from '../docs/model.mjs';
const sum=a=>a.reduce((s,v)=>s+v,0);
function norm(a){
  const n=sum(a);
  assert.ok(a.every(x=>Number.isFinite(x)&&x>0));
  return a.map(x=>x/n);
}
function score(p,k){
  assert.ok(Math.abs(sum(p)-1)<1e-10);
  const max=Math.max(...p),top=p.filter(v=>v===max).length;
  return {b:sum(p.map((v,i)=>(v-(i===k?1:0))**2)),a:p[k]===max?1/top:0,top};
}
const fields=archive().events.filter(g=>g.year>=1982).map(eventInput).map(r=>{
  const {cars,grid,year,mode}=r;
  const winner=cars.findIndex(c=>c.pos===1);
  assert.equal(cars.filter(c=>c.pos===1).length,1);
  const base=firstChances(cars.map(c=>c.fitted),cars.map(c=>c.team),year);
  return {year,mode,winner,base,grid};
});
const train=fields.filter(r=>r.year<2003&&r.mode!=='none');
// A grid-only benchmark. Fit one exponent by minimising log loss only on 1982-2002.
const front=(grid,x)=>norm(grid.map(z=>z**(-x)));
let lo=0,hi=8;
for(let iter=0;iter<48;iter++){
  const m=(lo+hi)/2;
  const slope=sum(train.map(({grid,winner})=>Math.log(grid[winner])-sum(front(grid,m).map((v,i)=>v*Math.log(grid[i])))));
  if(slope<0)lo=m;else hi=m;
}
const alpha=(lo+hi)/2;
console.log('grid-only fit',train.length,alpha);
const test=fields.filter(r=>r.year>=2003).map(({year,mode,winner,grid,base})=>{
  const gridOnly=mode==='none'?base:front(grid,alpha);
  const power=mode==='none'?base:norm(base.map(p=>p**.7));
  const blend=mode==='none'?base:norm(base.map((p,i)=>p**.7*grid[i]**(-.805)));
  return {year,mode,scores:[base,power,gridOnly,blend].map(p=>score(p,winner))};
});
function average(a){
  const n=a.length,b=sum(a.map(z=>z.b))/n,hit=sum(a.map(z=>z.a));
  return {b,hit,percent:100*hit/n,ties:a.filter(z=>z.top>1).length};
}
function periods(start,end,set=test,control=0){
  const a=set.filter(t=>t.year>=start&&t.year<=end);
  assert.ok(a.length);
  const vals=[0,1,2,3].map(i=>average(a.map(z=>z.scores[i])));
  const base=vals[control],blend=vals[3];
  if(control===0)console.log(start,end,a.length,a.filter(z=>z.mode==='rear').length,a.filter(z=>z.mode==='none').length,
    vals.map(v=>[v.b.toFixed(5),v.hit,v.percent.toFixed(2),v.ties]),(blend.b-base.b).toFixed(5),(blend.percent-base.percent).toFixed(2));
  if(start===2003&&end===2026&&set===test){
    assert.equal(a.length,475);
    assert.deepEqual(vals.map(z=>z.hit),[217,217,280,299]);
    assert.deepEqual(vals.map(z=>z.b.toFixed(5)),['0.66207','0.68663','0.60223','0.54852']);
    assert.ok(vals.every(z=>z.ties===0));
  }
  return {n:a.length,db:(blend.b-base.b)*a.length,da:100*(blend.hit-base.hit)};
}
const last=Math.max(...test.map(z=>z.year));
for(const [i,j] of [[2003,2009],[2010,2013],[2014,2021],[2022,2025],[2026,last],[2003,2025],[2003,last]])periods(i,j);
console.log('Complete positive grids only');
periods(2003,last,test.filter(t=>t.mode==='grid'));
console.log('By year');
const years=Array.from({length:last-2002},(_,i)=>periods(i+2003,i+2003));
function bootstrap(pool){
  let seed=24032026;
  const deltab=[],deltaa=[];
  const samples=20000;
  for(let i=0;i<samples;i++){
    let n=0,db=0,da=0;
    for(let j=0;j<pool.length;j++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const row=pool[Math.floor(pool.length*seed/4294967296)];
      n+=row.n;db+=row.db;da+=row.da;
    }
    deltab.push(db/n);deltaa.push(da/n);
  }
  for(const a of [deltab,deltaa]){
    a.sort((x,y)=>x-y);
    console.log('95% paired season bootstrap',pool.length,a[samples*.025-1],a[samples*.975-1]);
  }
}
bootstrap(years);
bootstrap(years.slice(0,23));
console.log('Against grid only');
bootstrap(Array.from({length:last-2002},(_,i)=>periods(i+2003,i+2003,test,2)));
console.log('OK');

