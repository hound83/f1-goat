// Rebuild the 2.5 measurement packet directly from the five RaceData CSV files
// identified in tools/metingen25.mjs and the original docs/archive.json.gz.
// node research25/bouw.mjs <RaceData/data> --check   (compare against release)
// node research25/bouw.mjs <RaceData/data> <new directory>   (export summaries)
// node tools/metingen25.mjs <new directory>         (pack the new summaries)
//
// The accompanying JSON records neutralized lap numbers and alias corrections,
// not scores. SC ends before the withdrawal lap, VSC includes the withdrawal
// lap, red flags mask only the marked lap when the race does not restart.
// The report-checked windows in that file take precedence over the feed.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pack,inspect} from '../tools/metingen25.mjs';
const readJSON=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)));
const unzip=file=>JSON.parse(gunzipSync(readFileSync(new URL(file,import.meta.url))));
const {neutral,aliases}=readJSON('./rondeselectie.json');
const cap=(x,c)=>Math.max(-c,Math.min(c,x));
const median=xs=>{
  const a=xs.slice().sort((x,y)=>x-y);
  return (a[a.length>>1]+a[(a.length-1)>>1])/2;
};

// CSV fields in use are leading identifiers, integer values or lap times.
// Quoted free text further to the right in races and drivers is never read.
function* csv(dir,file){
  const data=readFileSync(resolve(dir,file+'.csv'),'utf8');
  for(const [line] of data.slice(data.indexOf('\n')+1).matchAll(/[^\n\r]+/g))
    yield line.split(',').map(s=>s.replaceAll('"',''));
}

export function sources(dir){
  const races=Object.fromEntries(Array.from(csv(dir,'races'),([id,y,r])=>[id,y+':'+r]));
  const names=Object.fromEntries(Array.from(csv(dir,'drivers'),([id,name])=>[id,name]));
  const ref=(key,id)=>aliases[key]?.[names[id]]??names[id];
  const pit={},teams={},times={};
  for(const [id,d,,lap] of csv(dir,'pit_stops')){
    const key=races[id];
    ((pit[key]??={})[ref(key,d)]??=[]).push(+lap);
  }
  for(const [,id,d,team] of csv(dir,'results')){
    const key=races[id];
    if(pit[key])((teams[key]??={})[team]??=[]).push(ref(key,d));
  }
  for(const [id,d,l,,,ms] of csv(dir,'lap_times')){
    const key=races[id];
    if(!pit[key])continue;
    const series=((times[key]??={})[ref(key,d)]??=[]);
    if(series[+l]==null)series[+l]=+ms;
    else if(series[+l]!==+ms)series[+l]=-1;
  }
  return {pit,times,teams};
}

export function timing({pit,times,teams}){
  const cleaned={},alleduels=[];
  for(const [key,cars] of Object.entries(times)){
    const mask=new Set(neutral[key]);
    const field=[],age={};
    for(const [ref,series] of Object.entries(cars)){
      const stops=pit[key][ref]??[];
      let last=0;
      age[ref]=[];
      for(let lap=1;lap<series.length;lap++){
        if(stops.includes(lap)){last=lap;continue;}
        if(lap<3||lap-last<2||!(series[lap]>0))continue;
        age[ref][lap]=lap-last;
        (field[lap]??=[]).push({ref,ms:series[lap]});
      }
    }
    const mids=field.map(a=>a.length<6?null:median(a.map(x=>x.ms)));
    // Keep the historical distinction between the two baselines. Both exclude
    // neutral laps from observations. Paired comparisons also exclude them
    // when estimating the reference percentile and local minimum.
    function usable(paired){
      const windows=mids.map((x,i)=>paired&&mask.has(i)?null:x);
      const pool=windows.filter(Boolean).sort((a,b)=>a-b);
      const normal=pool[Math.floor(pool.length*.20)];
      const result=[];
      for(let l=3;l<windows.length;l++){
        if(!windows[l]||mask.has(l))continue;
        const best=Math.min(...windows.slice(Math.max(3,l-4),l+5).filter(Boolean));
        if(windows[l]<=normal*1.30&&windows[l]<=best*1.14)result.push(l);
      }
      return result;
    }
    const free=usable(false),samples={};
    for(const l of free){
      const peers=field[l].filter(t=>t.ms>=.90*mids[l]&&t.ms<=1.08*mids[l]);
      for(const x of peers){
        const others=peers.filter(o=>o!==x&&Math.abs(age[o.ref][l]-age[x.ref][l])<=100);
        if(others.length>=4)(samples[x.ref]??=[]).push(100*Math.log(median(others.map(o=>o.ms))/x.ms));
      }
    }
    const eligible=Object.entries(samples).filter(([,xs])=>xs.length>=Math.max(8,free.length*.2));
    if(eligible.length>=6){
      const speeds=eligible.map(([,xs])=>median(xs)),center=median(speeds);
      const sd=Math.max(.35,1.4826*median(speeds.map(v=>Math.abs(v-center))));
      cleaned[key]=Object.fromEntries(eligible.map(([ref,xs],i)=>[ref,[
        +cap((speeds[i]-center)/sd,3).toFixed(5),xs.length,free.length,+speeds[i].toFixed(5)
      ]]));
    }
    const matched=usable(true);
    for(const team of Object.values(teams[key])){
      if(team.length!==2)continue;
      const [a,b]=team.slice().sort((a,b)=>a.localeCompare(b)),pairs=[];
      for(const l of matched){
        if(!age[a]?.[l]||!age[b]?.[l])continue;
        const x=cars[a][l],y=cars[b][l];
        if(Math.min(x,y)<.90*mids[l]||Math.max(x,y)>1.08*mids[l])continue;
        pairs.push([x,y,Math.abs(age[a][l]-age[b][l])]);
      }
      const stats=p=>p.length?[p.length,p.filter(([x,y])=>x<y).length,p.filter(([x,y])=>x===y).length,
        +median(p.map(([x,y])=>(y-x)/1000)).toFixed(4),
        +median(p.map(([x,y])=>200*(y-x)/(x+y))).toFixed(5)]:[0,0,0,null,null];
      if(pairs.length>=8)alleduels.push([key,a,b,...stats(pairs),...stats(pairs.filter(t=>t[2]<=7))]);
    }
  }
  return {cleaned,alleduels};
}
export function progress(data,pit,mask=neutral){
const refs=new Map(data.drivers.map(d=>[d.name,d.ref])),cap=(x,c)=>Math.max(-c,Math.min(x,c));
const out={},groups=[],counts={};
for(let [year,round,name,date,track,rows] of data.races){
 const key=year+':'+round,stops=pit[key];
 const grid=rows.filter(r=>r[10]?.length>=14).map(r=>({team:r[1],ref:refs.get(r[0]),grid:r[3],pos:r[10],f:r[14]==='Finished'||String(r[14]).startsWith('+'),ps:stops?.[refs.get(r[0])]||[],up:new Set(),down:new Set(),passed:[],beaten:[],pitGain:[],pitLoss:[],skipped:0,turn:0,front:0}));
 if(grid.length<6)continue;
 const last=Math.max(...grid.map(a=>a.pos.length)),end=grid.filter(a=>a.f&&a.pos.length>=.80*last);
 let linked=false,missing=[];
 if(stops){missing=Object.keys(stops).filter(r=>!rows.some(d=>refs.get(d[0])===r));linked=!missing.length}
 if(missing.length)counts.missing=(counts.missing||[]).concat([key+' '+missing.join(',')]);
 if(!linked){(counts.uncovered??=[]).push(key);continue;}
 counts.linked=(counts.linked||0)+1;
 const start=end.length>=6&&end.every(a=>a.grid>0&&a.pos[0]>0);
 if(start)for(let a of end)a.front=end.filter(b=>b.grid<a.grid).length-end.filter(b=>b.pos[0]<a.pos[0]).length;
 let events=0,exposure=0;
 for(let a of grid)for(let b of grid){
   if(a===b)continue;
   for(let i=1;i<Math.min(a.pos.length,b.pos.length);i++){
    if(mask[key]?.includes(i+1))continue;
    let p=a.pos[i-1],q=b.pos[i-1],u=a.pos[i],v=b.pos[i];
    if(!p||!q||!u||!v||p>=q)continue;
    if(q-p===1)exposure++;
    if(u<=v)continue;
    a.turn++;b.turn++;
    // A pit stop registered on lap L commonly swaps the order at end of L or L+1.
    if([a,b].some(d=>d.ps.includes(i)||d.ps.includes(i+1))){
      a.pitLoss.push([i+1,b.ref]);b.pitGain.push([i+1,a.ref]);continue;
    }
    // Require one more observation unless the actual race ends. Exclude a big fall.
    if(u-p>2||q-p>3||q-v>3||i+1<last&&(!(a.pos[i+1]>b.pos[i+1])||!b.pos[i+1])){
       a.skipped++;b.skipped++;continue;
    }
    b.passed.push([i+1,a.ref]);a.beaten.push([i+1,b.ref]);events++;
    b.up.add(a.ref);a.down.add(b.ref);
   }
 }
 groups.push({year,round,key,track,grid,end,start,events,exposure});
}
for(const {year,round,key,track,grid,end,start} of groups){
 // Shrink the track rate towards that of the preceding five years. No future inputs.
 let tot=0,ev=0,n=0,m=0;
 for(let g of groups)if(g.year<year&&g.year>=year-5){
  tot+=g.exposure;ev+=g.events;
  if(g.track===track){n+=g.exposure;m+=g.events}
 }
 const base=tot&&ev?ev/tot:0;
 const difficulty=base?cap(Math.sqrt((n+1000)*base/(m+1000*base)),1.6):1;
 for(let a of grid){
   const gain=a.up.size-a.down.size;
   const seen=new Set(grid.filter(b=>b.team!==a.team).map(o=>o.ref));
   const other=x=>Array.from(x).filter(t=>seen.has(t)).length;
   const uncross=other(a.up)-other(a.down);
   let first=start?end.filter(b=>b.team!==a.team&&b.grid<a.grid).length-end.filter(b=>b.team!==a.team&&b.pos[0]<a.pos[0]).length:0;
   let share=a.pos.filter(p=>p===1).length/a.pos.filter(p=>p>0).length;
   let external=cap(.32*cap(first,5)+.85*difficulty*uncross/3,2.5);
   const value=cap(.32*cap(a.front,5)+.85*difficulty*gain/3,2.5);
   out[key+':'+a.ref]={value,external,share,start:start?a.front:null,gain,passing:a.passed.length,lost:a.beaten.length,pitGain:a.pitGain.length,pitLoss:a.pitLoss.length,skipped:a.skipped,turn:a.turn,difficulty};
 }
}
return out;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out]=process.argv.slice(2);
  assert(dir&&out,'Usage: node research25/bouw.mjs <CSV directory> <--check|new directory>');
  const raw=sources(dir);
  const {cleaned,alleduels}=timing(raw);
  const moves=progress(unzip('../docs/archive.json.gz'),raw.pit);
  const packet=pack(cleaned,alleduels,moves);
  console.log(inspect(packet));
  if(out==='--check')assert.deepEqual(packet,unzip('../docs/meting-25.json.gz'));
  else{
    mkdirSync(out);
    for(const [name,v] of Object.entries({cleaned,alleduels,moves}))
      writeFileSync(resolve(out,name+'.json'),JSON.stringify(v));
  }
}

