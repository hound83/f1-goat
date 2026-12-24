// Counterfactuals are downstream of the ratings. They never alter the source model.
import {centre26,raceWidth} from './centre26.mjs?v=27';
import {seasonal25,deduction25} from './calibration26.mjs?v=27';
import {lists} from './ranking.mjs';
import {standing} from './wk.mjs';

export const proxy='__champion__';
export const trio=['michael_schumacher','hamilton','max_verstappen'];
export const grids=[[2000,2004,'Ferrari'],[2014,2021,'Mercedes'],[2021,2024,'Red Bull']];
export const scoring={current:[25,18,15,12,10,8,6,4,2,1],classic:[10,6,4,3,2,1],wins:[1]};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const same=(a,b)=>a-b;
const blend=(r,q)=>((r==null?q:q==null?r:.75*r+.25*q)??5000)*.0006-3;
const B=400;
function stream(seed){
  let x=seed|0;
  return ()=>{
    x=x+0x6d2b79f5|0;
    let a=Math.imul(x^x>>>15,1|x);
    a^=a+Math.imul(a^a>>>7,61|a);
    return ((a^a>>>14)>>>0)+.5;
  };
}
const uniform=seed=>{const draw=stream(seed);return ()=>draw()/4294967296};
const seedYear=year=>Math.imul(0x9e3779b1,Number(year)+3001)>>>0;

// Recalculate the two channels from a paired sample of qualifying and race weekends.
// Use the original reference scales. Zero observations leave the channel unavailable.
function sample(s,rounds){
  const r=[],q=[];
  let faults=0;
  for(const n of rounds){
    const row=s.at[n];
    if(!row)continue;
    if(row[1]!=null)r.push(row[1]);
    if(row[2]!=null)q.push(row[2]);
    if(row[3])faults++;
  }
  const score=(xs,scale,part,width)=>xs.length&&scale?.[1]>0?
    seasonal25((centre26(xs,width)-scale[0])/scale[1],xs.length,part):null;
  const race=score(r,s.raceScale,'race',raceWidth);
  return blend(race==null?null:Math.max(0,race-deduction25(r.length,faults)),score(q,s.qualiScale,'quali',Infinity));
}

export function packSim(model){
  const years={},titles={},names=Object.fromEntries(model.drivers.map(d=>[d.ref,d.name]));
  names[proxy]='Meervoudig kampioen';
  for(const s of model.seasons){
    if(s.indy||!s.starts)continue;
    const y=years[s.year]??={entries:{},drivers:{},champion:null};
    const {ref,year,starts,raceScale,qualiScale,weekends=[],pre25={}}=s;
    y.drivers[ref]={ref,year,starts,raceScale,qualiScale,at:Object.fromEntries(weekends.map(w=>[w[0],w])),
      z:blend(pre25.race,pre25.quali),neutral:pre25.race==null&&pre25.quali==null};
    if(standing(ref,year)?.champion){
      y.champion=ref;titles[ref]=(titles[ref]??0)+1;
    }
  }
  for(const e of model.entries){
    if(e.indy||!e.start)continue;
    const y=years[e.year];
    if(!y?.drivers[e.ref])continue;
    if(e.shared){y.skipped=(y.skipped??0)+1;continue}
    const field=y.entries[e.round]??=[];
    if(field.some(a=>a.ref===e.ref)){y.skipped=(y.skipped??0)+1;continue}
    if(!Number.isFinite(e.power))throw Error('De autogegevens ontbreken. Vernieuw de pagina.');
    field.push({ref:e.ref,team:e.entrant,label:e.team,car:e.power,finish:e.finish,
      pos:e.finish&&!e.duelBlocked&&!e.excluded23?e.pos:null});
  }
  const selected=modern=>lists(model,model,{modern,n:5}).goat.map(d=>[d.ref,d.selected.map(x=>x.year)]);
  const all=selected(false),peaks=Object.fromEntries(all),modern=Object.fromEntries(selected(true).slice(0,50));
  const champions=all.filter(([ref])=>titles[ref]>=2).map(([ref])=>ref);
  return {years,names,peaks,modern,champions};
}

// Pairwise fit of two coefficients for the race simulator, independent of GOAT grades.
// Each comparable pair is oriented towards the higher finisher. Driver form is
// reconstructed without this weekend. The reference scales and car fits stay fixed.
export function calibrateSim(data){
  const x=[],y=[];
  for(const year of Object.values(data.years)){
    const calendar=Object.keys(year.entries);
    for(const n of calendar){
      const other=calendar.filter(k=>k!==n);
      const rows=year.entries[n].filter(e=>e.pos>0&&year.drivers[e.ref].starts>=4)
        .map(e=>[e.pos,e.car,sample(year.drivers[e.ref],other)]).sort((a,b)=>a[0]-b[0]);
      for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
        if(rows[i][0]===rows[j][0])continue;
        x.push(rows[i][1]-rows[j][1]);y.push(rows[i][2]-rows[j][2]);
      }
    }
  }
  if(!x.length)throw Error('Geen bruikbare vergelijkingen beschikbaar.');
  let car=0,driver=0;
  for(let iter=0;iter<15;iter++){
    let a=1,b=0,c=1,g=-car,h=-driver;
    for(let i=0;i<x.length;i++){
      const u=x[i],v=y[i],p=1/(1+Math.exp(u*car+v*driver)),w=p*(1-p);
      g+=u*p;h+=v*p;a+=u*u*w;b+=u*v*w;c+=v*v*w;
    }
    const det=a*c-b*b,dc=(c*g-b*h)/det,dd=(a*h-b*g)/det;
    car+=dc;driver+=dd;
    if(Math.max(Math.abs(dc),Math.abs(dd))<1e-7)break;
  }
  if(!(car>0&&driver>0))throw Error('Geen positieve kalibratie gevonden.');
  return {driver,car,n:x.length};
}

function profiles(data){
  const cache=new Map();
  function season(ref,year){
    const k=ref+'/'+year;
    if(cache.has(k))return cache.get(k);
    const y=data.years[year],s=y.drivers[ref],calendar=Object.keys(y.entries);
    // Reset each driver to the same calendar draws in this year.
    const rng=uniform(seedYear(year)),draws=new Float64Array(B);
    for(let i=0;i<B;i++)draws[i]=sample(s,calendar.map(()=>calendar[Math.floor(rng()*calendar.length)]));
    const offset=s.z-mean(draws);
    for(let i=0;i<B;i++)draws[i]=Math.max(-3,Math.min(3,draws[i]+offset));
    cache.set(k,draws);
    return draws;
  }
  function peak(ref,modern=false){
    const k=ref+(modern?'/modern':'/all');
    if(cache.has(k))return cache.get(k);
    const group=ref===proxy?data.champions.map(id=>peak(id)):
      (modern?data.modern:data.peaks)[ref].map(year=>season(ref,year));
    const d=new Float64Array(B);
    for(let i=0;i<B;i++){
      const a=group.map(g=>g[i]);
      if(ref===proxy){a.sort(same);d[i]=(a[(a.length-1)>>1]+a[a.length>>1])/2}
      else d[i]=mean(a);
    }
    cache.set(k,d);
    return d;
  }
  return {season,peak};
}

// Swap physical seats if the incoming driver was already active. The target's
// original season profile goes to the vacated car. Single-car mode removes
// teammates from both the scenario and its matched baseline.
export function gridFor(data,options){
  const {mode,year,seat,guest,solo,modern}=options;
  if(mode==='peak'){
    const refs=Object.keys(modern?data.modern:data.peaks).slice(0,50);
    const field=refs.map(ref=>({ref,original:ref,car:0,finish:true}));
    return Array(24).fill(field);
  }
  const swap=mode==='swap';
  return Object.values(data.years[year].entries).map(rows=>{
    const target=swap&&rows.find(r=>r.ref===seat);
    return rows.filter(r=>!solo||!target||r.team!==target.team||r.ref===seat).map(r=>({
      original:r.ref,ref:!swap?r.ref:r.ref===seat?guest:r.ref===guest?seat:r.ref,
      car:options.equal?0:r.car,finish:r.finish
    }));
  });
}

function simulate(data,opt,grid,forms,fit,base=false){
  const count=opt.count,peak=opt.mode==='peak',rules=scoring[opt.rules];
  const id=e=>base?e.original:e.ref;
  const refs=[...new Set(grid.flatMap(rows=>rows.map(id)))];
  const size=refs.length,slots=new Map(refs.map((ref,i)=>[ref,i]));
  const sampled=refs.map(ref=>peak||(!base&&opt.mode==='swap'&&ref===opt.guest)?
    forms.peak(ref,peak&&opt.modern):forms.season(ref,opt.year));
  const field=grid.map(rows=>rows.filter(r=>!opt.fixed||r.finish).map(r=>[slots.get(id(r)),Math.exp(-r.car*fit.car)]));
  if(!field.some(r=>r.length>=2))throw Error('Geen bruikbaar startveld voor deze selectie.');
  const points=new Float64Array(size),levels=points.slice(),value=points.slice();
  const finishes=refs.map(()=>new Uint16Array(size)),totals=refs.map(()=>new Uint16Array(count));
  const titles=points.slice(),wins=points.slice(),sum=points.slice(),tie=points.slice();
  const rng=uniform(seedYear(peak?0:+opt.year)),ties=uniform(8381);
  // Exponential races are equivalent to ordering log ability plus Gumbel noise.
  const order=(a,b)=>value[a]-value[b];
  const beats=(i,j)=>{
    if(points[i]!==points[j])return points[i]>points[j];
    for(let k=0;k<size;k++)if(finishes[i][k]!==finishes[j][k])return finishes[i][k]>finishes[j][k];
    return tie[i]>tie[j];
  };
  const ranking=[];
  for(let t=0;t<count;t++){
    points.fill(0);
    for(let i=0;i<size;i++){
      levels[i]=Math.exp(-fit.driver*sampled[i][t%B]);finishes[i].fill(0);tie[i]=ties();
    }
    for(const rows of field){
      ranking.length=rows.length;
      for(let j=0;j<rows.length;j++){
        const [i,car]=rows[j];
        ranking[j]=i;value[i]=-Math.log(rng())*car*levels[i];
      }
      ranking.sort(order);
      for(let p=0;p<ranking.length;p++){
        const i=ranking[p];finishes[i][p]++;points[i]+=rules[p]??0;
      }
    }
    let best=0;
    for(let i=0;i<size;i++){
      wins[i]+=finishes[i][0];sum[i]+=points[i];totals[i][t]=points[i];
      if(beats(i,best))best=i;
    }
    titles[best]++;
  }
  const rows=refs.map((ref,i)=>{
    const a=totals[i].slice().sort();
    return {ref,name:data.names[ref],titles:titles[i],wins:wins[i]/count,points:sum[i]/count,
      lo:a[Math.floor(.05*count)],hi:a[Math.ceil(.95*count)-1]};
  }).sort((a,b)=>b.titles-a.titles||b.points-a.points||b.wins-a.wins||a.name.localeCompare(b.name,'nl'));
  return {rows,totals:totals[slots.get(base?opt.seat:opt.guest)]};
}
export function engine(data,fit=calibrateSim(data)){
  const forms=profiles(data);
  function run(o){
    const opt={mode:'peak',rules:'current',count:10000,...o};
    if(opt.mode==='peak'){opt.fixed=false;opt.solo=false}
    const grid=gridFor(data,opt);
    const {rows,totals}=simulate(data,opt,grid,forms,fit);
    const peak=opt.mode==='peak',year=peak?null:data.years[opt.year];
    const starts=grid.flat();
    const out={rows,count:opt.count,fit,rounds:grid.length,starters:starts.length,
      retirements:starts.filter(r=>!r.finish).length,skipped:year?.skipped??0,
      champion:year?.champion,bench:null};
    if(opt.mode==='swap'){
      const bench=simulate(data,opt,grid,forms,fit,true);
      let better=0,tied=0;
      for(let t=0;t<opt.count;t++){
        better+=Number(totals[t]>bench.totals[t]);tied+=Number(totals[t]===bench.totals[t]);
      }
      out.bench={before:bench.rows.find(d=>d.ref===opt.seat),after:rows.find(d=>d.ref===opt.guest),
        better,tied,starts:starts.filter(r=>r.original===opt.seat).length,
        exchange:opt.guest!==opt.seat&&starts.some(r=>r.original===opt.guest)};
    }
    return out;
  }
  return {run,fit,series(opt,progress=()=>{}){
    const groups=[];
    for(const [j,[from,to,team]] of grids.entries()){
      const seat=trio[j],results=[];
      for(let year=from;year<=to;year++){
        const chart=trio.map(guest=>{
          const p={...opt,year,mode:'swap',seat,guest,count:2000,equal:false};
          const {rows}=simulate(data,p,gridFor(data,p),forms,fit);
          return rows.find(r=>r.ref===guest).titles;
        });
        results.push({year,chart});progress(team,year);
      }
      groups.push({seat,team,results});
    }
    return {groups,count:2000,fit};
  }};
}

