// F1 GOAT 2.4 research only. No imports from these tools in the rating engine.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {gzipSync, gunzipSync} from 'node:zlib';
import {prepare, firstChances} from '../docs/model.mjs';
import {unpackFit} from '../docs/fit.mjs';

export const draws=10000, seed=24032026;
const points=[0,25,18,15,12,10,8,6,4,2,1];
const sum=a=>a.reduce((s,v)=>s+v,0);
const mean=a=>sum(a)/a.length;
const round=(x,d=3)=>Number(x.toFixed(d));
const read=f=>JSON.parse(gunzipSync(readFileSync(new URL('../docs/'+f,import.meta.url))));
export const archive=()=>unpackFit(prepare(read('archive.json.gz'),true),read('fit-23.json.gz'));
const fieldNames=['fitted','average','p90'];
const rnd=s=>()=>{
  // Mulberry32, mapped to the open interval (0,1).
  s=(s+0x6d2b79f5)|0;
  let t=Math.imul(s^(s>>>15),1|s);
  t^=t+Math.imul(t^(t>>>7),t|61);
  return (((t^(t>>>14))>>>0)+.5)/4294967296;
};
function quantile(hist,q){
  let n=Math.ceil(q*sum(hist));
  for(let k=0;k<hist.length;k++)if((n-=hist[k])<=0)return k;
  throw Error('Empty histogram');
}
const hist=n=>new Uint32Array(n);
function summary(h){
  const n=sum(h),mu=h.reduce((s,v,k)=>s+(points[k]||0)*v,0)/n;
  return [round((h[1]||0)/n,4),round(((h[1]||0)+(h[2]||0)+(h[3]||0))/n,4),
    round(h.reduce((s,v,k)=>s+k*v,0)/n),
    ...[.05,.5,.95].map(q=>quantile(h,q)),
    round(mu),round(h.reduce((s,v,k)=>s+v*((points[k]||0)-mu)**2,0)/n)];
}
export function eventInput(g){
  // Stable order independent of the actual classification. Only classified 
  // cars that 2.3 considers to have finished are resampled.
  const cars=g.finishCars.map(c=>({
    ref:c.map(e=>e.ref).sort().join('+'),team:c[0].entrant,grid:c[0].r[3],pos:c[0].pos,
    fitted:mean(c.map(e=>e.oppSpeed)),average:mean(c.map(e=>e.speed)),p90:mean(c.map(e=>e.top)),
    shared:c.length>1||c.some(e=>e.shared),excluded:c.some(e=>e.excluded23),
    indy:c[0].indy
  })).sort((a,b)=>a.ref<b.ref?-1:a.ref>b.ref?1:a.pos-b.pos);
  const known=cars.filter(c=>c.grid>0).map(c=>c.grid),last=Math.max(...g.rows.map(e=>e.r[3]||0))+1;
  const valid=!cars.some(c=>c.shared||!Number.isInteger(c.grid)||c.grid<0)&&new Set(known).size===known.length&&known.length>0;
  const pit=cars.some(c=>c.grid===0);
  const mode=!valid?'none':pit?'rear':'grid';
  return {year:g.year,round:g.round,mode,cars,grid:cars.map(c=>c.grid||last)};
}
function orderParameters(year,teams,speeds,grid){
  const win=firstChances(speeds,teams,year);
  if(!grid)return {win,rate:speeds};
  const q=win.map((v,i)=>v**.7*grid[i]**(-.805)),n=sum(q);
  return {win:q.map(v=>v/n),rate:speeds.map((v,i)=>v**.546*grid[i]**(-.593))};
}
function cdf(p){
  const out=new Float64Array(p.length);
  let t=0;
  for(let i=0;i<p.length;i++)out[i]=t+=p[i];
  out[p.length-1]=1;
  return out;
}
function locate(c,v){
  let lo=0,hi=c.length-1;
  while(lo<hi){const m=(lo+hi)>>1;if(c[m]<=v)lo=m+1;else hi=m}
  return lo;
}
function plan(race,useGrid){
  const {year,cars}=race,speeds=cars.map(c=>c.fitted),teams=cars.map(c=>c.team);
  const grid=useGrid&&race.mode!=='none'?race.grid:null;
  const field=orderParameters(year,teams,speeds,grid);
  const plans=cars.map((c,i)=>fieldNames.map((name,k)=>{
    const p=k?orderParameters(year,teams,speeds.map((v,j)=>j===i?c[name]:v),grid):field;
    let place=1;
    for(let j=0;j<cars.length;j++)if(i!==j)
      place+=p.win[j]+(1-p.win[i]-p.win[j])*p.rate[j]/(p.rate[i]+p.rate[j]);
    return {cdf:cdf(p.win),ratio:field.rate[i]/p.rate[i],p:p.win[i],place};
  }));
  return {plans,rate:field.rate};
}
export function simulate(race,useGrid=true,totals=[],N=draws){
  const {year,cars}=race,n=cars.length;
  const random=rnd(seed^(year*100+race.round));
  const {plans,rate}=plan(race,useGrid);
  const slots=cars.map(c=>c.pos).sort((a,b)=>a-b);
  assert.equal(slots[0],1);assert.equal(new Set(slots).size,n);
  const h=cars.map(()=>fieldNames.map(()=>hist(slots.at(-1)+1)));
  const order=new Int32Array(n),times=new Float64Array(n),ranks=new Int32Array(n);
  for(let draw=0;draw<N;draw++){
    const u=random(),winner=locate(plans[0][0].cdf,u);
    // One exponential race for the order after P1. Sort once, including
    // the winner as a placeholder. Each substitution needs one reinsertion.
    for(let i=0;i<n;i++){
      const t=times[i]=-Math.log(random())/rate[i];
      let j=i;
      while(j&&times[order[j-1]]>t){order[j]=order[j-1];j--}
      order[j]=i;
    }
    for(let j=0;j<n;j++)ranks[order[j]]=j;
    for(let i=0;i<n;i++){
      let slot=i===winner?0:1+ranks[i]-Number(ranks[winner]<ranks[i]);
      const row=totals[i];
      let p=slots[slot];h[i][0][p]++;
      if(row)row[0][draw]+=points[p]||0;
      for(let k=1;k<=2;k++){
        const variant=plans[i][k],w=locate(variant.cdf,u);
        slot=0;
        if(w!==i){
          const t=times[i]*variant.ratio;
          let lo=0,hi=n;
          while(lo<hi){const m=(lo+hi)>>1;if(times[order[m]]<t)lo=m+1;else hi=m}
          slot=1+lo-Number(times[i]<t)-Number(times[w]<t);
        }
        p=slots[slot];h[i][k][p]++;
        if(row)row[k][draw]+=points[p]||0;
      }
    }
  }
  for(const s of slots)assert.equal(h.reduce((t,z)=>t+z[0][s],0),N);
  const complete=slots.at(-1)===n;
  // Compare empirical moments with exact ones for every scenario.
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){
    const counts=h[i][k],v=plans[i][k];
    assert.equal(sum(counts),N);
    assert.ok(Math.abs(counts[1]/N-v.p)<.5*6/Math.sqrt(N)+1/N);
    if(complete){
      const mu=counts.reduce((s,z,p)=>s+z*p,0)/N;
      assert.ok(Math.abs(mu-v.place)<.5*6*(n-1)/Math.sqrt(N)+1/N);
    }
  }
  return h.map(row=>row.map(summary));
}
function seasonResult(a){
  const h=hist(Math.max(...a)+1);
  for(const v of a)h[v]++;
  return [round(mean(a),2),...[.05,.5,.95].map(q=>quantile(h,q))];
}
function collect(events){
  const rows=[],seasons=[];
  let current=0,map=new Map();
  function flush(){
    for(const s of map.values()){
      seasons.push([s.year,s.ref,s.indy?1:0,s.n,s.over,s.rear,s.missing,s.actual,
        ...s.grid.flatMap(seasonResult),...s.free.flatMap(seasonResult)]);
    }
    map.clear();
  }
  const bank=()=>fieldNames.map(()=>new Uint16Array(draws));
  for(const g of events){
    const r=eventInput(g);
    if(r.year!==current){flush();current=r.year}
    const records=r.cars.map(c=>{
      if(c.excluded||c.shared)return null;
      const key=c.ref+'/'+c.indy;
      if(!map.has(key))map.set(key,{year:g.year,ref:c.ref,indy:c.indy,n:0,over:0,rear:0,missing:0,actual:0,grid:bank(),free:bank()});
      const s=map.get(key);s.n++;s.actual+=points[c.pos]||0;
      if(r.mode==='none')s.missing++;
      if(r.mode==='rear')s.rear++;
      return s;
    });
    const grid=simulate(r,true,records.map(s=>s?.grid));
    simulate(r,false,records.map(s=>s?.free));
    const cars=r.cars.map((c,i)=>{
      if(records[i]&&(points[c.pos]||0)>grid[i][1][6])records[i].over++;
      return [c.ref,c.grid,c.pos,c.shared?2:c.excluded?1:0,...grid[i]];
    });
    rows.push([g.year,g.round,r.mode,cars]);
    if(rows.length%200===0)console.log('GP',rows.length);
  }
  flush();
  const columns=['year','driverRef','indy','races','aboveMean','rearRaces','noGridRaces','actualPoints',
    ...['grid','noGrid'].flatMap(x=>fieldNames.flatMap(y=>['mean','q05','q50','q95'].map(z=>x+'_'+y+'_'+z)))];
  return {races:{seed,draws,event:['year','round','gridMode','cars'],
    car:['driverRef','grid','position','flag',...fieldNames],
    metrics:['win','podium','meanPosition','q05','q50','q95','meanPoints','pointsVariance'],rows},
    csv:[columns,...seasons].map(row=>row.join(',')).join('\n')+'\n'};
}
export function main(){
  const target=new URL('../research24/',import.meta.url);
  const {races,csv}=collect(archive().events);
  const write=(file,raw,gz=false)=>{
    const url=new URL(file,target);
    if(process.argv.includes('--check')){
      const prev=gz?gunzipSync(readFileSync(url)):readFileSync(url);
      assert.equal(Buffer.compare(prev,Buffer.from(raw)),0,file);
    }else{
      mkdirSync(target,{recursive:true});
      writeFileSync(url,gz?gzipSync(raw,{level:9}):raw);
    }
  };
  write('sim-races.json.gz',JSON.stringify(races),true);
  write('sim-seasons.csv',csv);
  console.log('OK',races.rows.length,'GP',csv.trim().split('\n').length-1,'seasons');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
