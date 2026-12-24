import {perfect29} from './scale29.mjs?v=29';
import {weighted26} from './calibration26.mjs?v=27';
export const components=['race','quali','pace','control'];
export const weights=()=>[75,25,0,0];
const sum=a=>a.reduce((s,v)=>s+v,0);
export const avg=a=>a.length?sum(a)/a.length:null;
export function group(a,key){
  const m=new Map();
  for(const x of a){const k=key(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)}
  return m;
}
export function combine(row,w){
  if(row.pre25){
    const value=weighted26(row.pre25,w);
    if(value!=null&&row.calendar&&perfect29(row))return 10000;
    return value;
  }
  let n=0,value=0;
  components.forEach((k,i)=>{if(row[k]!=null&&w[i]>0){n+=w[i];value+=row[k]*w[i]}});
  return n?value/n:null;
}
export function former(d){
  if(!d.eligible)return null;
  let row={};
  ['race','quali','pace','control'].forEach((k,i)=>{
    const a=d.parts[['race','quali','peak','weak'][i]];
    if(a)row[k]=.6*a[0]+.4*a[1];
  });
  return combine(row,[40,25,20,15]);
}
export function ranked(rows){
  return rows.sort((a,b)=>b.value-a.value||a.ref.localeCompare(b.ref,'en')).map((d,i)=>d.round?{...d,rank:i+1}:{...d,pos:i+1});
}
const evidence=s=>Math.min(1,Math.max(1,s.starts,s.nRace,s.nQuali)/Math.max(3,s.calendar*.6));
function measure(chosen,career=false){
  if(!chosen.length)return null;
  const w=chosen.map(s=>career?evidence(s):1);
  return sum(chosen.map((s,i)=>s.value*w[i]))/sum(w);
}
function profile(driver,years,modern,n,custom){
  const w=custom||weights(modern);
  const rows=years.filter(s=>modern?s.year>=1982:!s.indy);
  const indyOnly=!modern&&!rows.length;
  const all=(indyOnly?years:rows).map(s=>({...s,value:combine(s,w)})).sort((a,b)=>a.year-b.year);
  const measured=all.filter(s=>s.value!=null&&!s.neutral);
  const usable=measured.filter(s=>s.valid).sort((a,b)=>b.value-a.value||a.year-b.year);
  const need=n||5;
  const wins=sum(all.map(s=>s.wins)),starts=sum(all.map(s=>s.starts));
  const ok=!indyOnly&&wins>=5&&usable.length>=need;
  const short=!indyOnly&&wins>=5&&usable.length>=3&&usable.length<5;
  const selected=n?usable.slice(0,n):measured;
  // A prior is shown as a starting value only. It never grants eligibility.
  const career=measure(measured,true)??5500;
  const alternative=n&&usable.length>n?measure(usable.slice(1,n+1)):null;
  let withinSeven=null;
  if(n===5&&usable.length>=5){
    const active=all.filter(s=>s.starts>0);
    for(let i=0;i<active.length;i++){
      const window=active.slice(i,i+7),picked=usable.filter(s=>window.includes(s)).slice(0,5);
      if(picked.length===5)withinSeven=Math.max(withinSeven||0,measure(picked));
    }
  }
  return {ref:driver.ref,name:driver.name,all,usable,wins,starts,selected,ok,short,need,career,
    value:measure(selected,!n)??career,neutral:!measured.length,indyOnly,alternative,withinSeven,
    first:all[0]?.year,last:all.at(-1)?.year,previous:former(driver)};
}
export function lists(data,model,{modern=true,n=5,custom=null}={}){
  const sets=group(model.seasons,s=>s.ref);
  const drivers=data.drivers.map(d=>profile(d,sets.get(d.ref)||[],modern,n,custom)).filter(d=>d.all.length);
  const goat=ranked(drivers.filter(d=>d.ok));
  const lookup=new Map(goat.map(d=>[d.ref,d.pos]));
  const all=ranked(drivers.map(d=>({...d,peak:d.value,value:d.career,goat:lookup.get(d.ref)})));
  const short=ranked(drivers.filter(d=>d.short).map(d=>({...d,value:measure(d.usable.slice(0,3))})));
  return {goat,all,short,byRef:new Map(all.map(d=>[d.ref,d]))};
}
export function strongest(model,modern,kind,year=0,custom=null){
  const w=custom||weights(modern);
  if(kind==='seasons')return ranked(model.seasons.filter(s=>s.valid&&(!modern||s.year>=1982)&&(!year||s.year===year)).map(s=>({...s,value:combine(s,w)})).filter(s=>s.value!=null));
  // A fastest lap or a pole alone is not a complete race performance.
  const a=model.entries.filter(e=>!e.indy&&(!modern||e.year>=1982)&&(!year||year===e.year)&&
    (kind==='quali'?e.quali!=null&&e.hasQ:e.finish&&e.race!=null)&&
    (kind!=='weekend'||e.hasQ&&e.quali!=null)&&(kind!=='wins'||e.pos===1)&&(kind!=='weak'||e.weak&&e.carN>0)&&
    (kind!=='control'||e.control!=null)&&(kind!=='pace'||e.pace!=null));
  return ranked(a.map(e=>({...e,value:kind==='quali'?e.quali:kind==='control'?e.control:kind==='pace'?e.pace:kind==='weekend'?combine(e,w):e.race})).filter(e=>e.value!=null));
}

