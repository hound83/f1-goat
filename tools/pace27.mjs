// Rebuild the 2.7 timing summaries from immutable source files.
// node tools/pace27.mjs <RaceData/data> <session-root> [--check]
// The second folder mirrors TracingInsights/<year>/<event>/Race/session_laptimes.json.
// Provenance and blob IDs for the 195 supplements: research27/pace-sources.json.
// RaceData CSV blobs: tools/metingen25.mjs. See research27/pace.md.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {windows26} from '../docs/paired26.mjs';

export function measure27(read,session,{aliases,neutral}){
  const median=xs=>{
    const a=xs.slice().sort((x,y)=>x-y);
    return (a[a.length>>1]+a[(a.length-1)>>1])/2;
  };
  const races={},names={},namesByRace={},teams={},pit={},distance={},timings={};
  const each=(name,cb)=>read(name,line=>{if(/^\d/.test(line))cb(line.split(',').map(s=>s.replaceAll('"','')))});
  each('races',([id,y,r])=>{races[id]=y+':'+r});
  each('drivers',([id,ref])=>{names[id]=ref});
  const ref=(key,id)=>aliases[key]?.[names[id]]??names[id];
  each('pit_stops',([id,d,,lap])=>{((pit[races[id]]??={})[ref(races[id],d)]??=[]).push(+lap)});
  each('results',([,id,d,t,no,,pos,,,,laps])=>{
    const k=races[id];
    if(!k||!pit[k])return;
    if(+pos===1)distance[k]=+laps;
    (namesByRace[k]??={})[no]=ref(k,d);
    ((teams[k]??={})[t]??=[]).push(ref(k,d));
  });
  each('lap_times',([id,d,l,,,ms])=>{
    const key=races[id],name=ref(key,d);
    if(!key)return;
    const series=((timings[key]??={})[name]??=[]);
    if(series[+l]==null)series[+l]=+ms;
    else if(series[+l]!==+ms)series[+l]=-1;
  });
  const pairs=[],metadata=[],coverage={};
  const comp=new Set(['SOFT','MEDIUM','HARD','WET','INTERMEDIATE','HYPERSOFT','ULTRASOFT','SUPERSOFT','SUPERHARD']);
  for(const [key,cars] of Object.entries(timings)){
    const mask=new Set(neutral[key]);
    const field=[],age={},cumulative=[],traffic={},tyres={};
    const summaries=Object.entries(cars).map(([name,s])=>[name,s.filter(t=>t>0).length,s.length-1]);
    coverage[key]=summaries;
    if(!pit[key])continue;
    const info=session(key);
    if(info){
      const {time,lap,dNum,life,compound}=info;
      let n=0;
      for(let i=0;i<time.length;i++){
        const name=namesByRace[key][+dNum[i]],l=+lap[i];
        if(!(name&&cars[name]?.[l]>0&&+life[i]>0&&comp.has(compound[i])))continue;
        if(Math.round(time[i]*1000)!==cars[name][l])continue;
        (tyres[name]??=[])[l]=[compound[i],+life[i]]; n++;
      }
      metadata.push([key,n,time.length]);
      if(n<100)for(const d of Object.keys(tyres))delete tyres[d];
    }
    for(const [name,series] of Object.entries(cars)){
      const stops=pit[key][name]??[]; let last=0,elapsed=0;
      age[name]=[];traffic[name]=[];
      for(let l=1;l<series.length;l++){
        // Gaps at the start of this lap only. Never accumulate through a missing split.
        if(l>1&&elapsed>0)(cumulative[l]??=[]).push([name,elapsed]);
        if(!(series[l]>0))elapsed=NaN;
        else elapsed+=series[l];
        if(stops.includes(l)){last=l;continue;}
        if(l<3||l-last<2||!(series[l]>0))continue;
        age[name][l]=l-last;
        (field[l]??=[]).push(series[l]);
      }
    }
    for(let l=3;l<cumulative.length;l++){
      const rows=cumulative[l]?.sort((a,b)=>a[1]-b[1]);
      if(!rows||rows.length<6)continue;
      for(let i=0;i<rows.length;i++){
        const [name,t]=rows[i];
        traffic[name][l]=i>0&&t-rows[i-1][1]<1500;
      }
    }
    const mids=field.map((a,i)=>mask.has(i)||a.length<6?null:median(a));
    const pool=mids.filter(Boolean).sort((a,b)=>a-b);
    const normal=pool[Math.floor(pool.length*.20)],matched=[];
    for(let l=3;l<mids.length;l++){
      if(!mids[l])continue;
      const best=Math.min(...mids.slice(Math.max(3,l-4),l+5).filter(Boolean));
      if(mids[l]<=normal*1.30&&mids[l]<=best*1.14)matched.push(l);
    }
    for(const team of Object.values(teams[key])){
      if(team.length!==2)continue;
      const [a,b]=team.slice().sort(),samples=[];
      for(const l of matched){
        if(!age[a]?.[l]||!age[b]?.[l]||l>distance[key])continue;
        const x=cars[a][l],y=cars[b][l];
        if(Math.min(x,y)<.90*mids[l]||Math.max(x,y)>1.08*mids[l])continue;
        const ta=tyres[a]?.[l],tb=tyres[b]?.[l],both=!!(ta&&tb);
        const diff=both?Math.abs(ta[1]-tb[1]):Math.abs(age[a][l]-age[b][l]);
        const trafficDiff=traffic[a][l]!=null&&traffic[b][l]!=null&&traffic[a][l]!==traffic[b][l];
        samples.push([200*(y-x)/(x+y),diff,both&&ta[0]!==tb[0],trafficDiff,both,l]);
      }
      if(samples.length>=8)pairs.push([key,a,b,samples]);
    }
  }
  return {pairs,coverage,metadata};
}

export function score(samples,mode=1){
 const weighted=[];
 for(const [gap,diff,cross,traffic] of samples){
   const mismatched=diff>7||cross;
   let factor=mode===0 ? 1 : (mismatched ? .5 : 1)*(traffic ? .5 : 1);
   weighted.push([gap,factor]);
 }
 weighted.sort((a,b)=>a[0]-b[0]);let w=0,t=weighted.reduce((s,[x,v])=>s+v,0);
 for(let i=0;i<weighted.length;i++){
   w+=weighted[i][1];
   if(2*w===t)return .5*(weighted[i][0]+weighted[i+1][0]);
   if(2*w>t)return weighted[i][0];
 }
}

export function summarize(result,windows,archive){
 const slots={},prefix={},bad={},messages=[];
 const cuts=new Map(windows.map(([k,a,b,n,last,gap,stop])=>[[k,a,b].join('/'),{n,last,stop,gap}]));
 const summary=xs=>[+score(xs).toFixed(5),xs.length,xs.filter(x=>x[1]<=7&&!x[2]).length,xs.filter(x=>x[3]).length,xs.filter(x=>x[4]).length];
 for(const [k,a,b,xs] of result.pairs){
   (slots[k]??=[]).push([a,b,...summary(xs),+score(xs,0).toFixed(5)]);
   const id=[k,a,b].join('/'),cut=cuts.get(id);
   if(!cut)continue;
   const earlier=xs.filter(x=>x[5]<cut.stop-3);
   if(earlier.length!==cut.n||earlier.at(-1)?.[5]!==cut.last||+score(earlier,0).toFixed(5)!==cut.gap){
     messages.push(id);continue;
   }
   prefix[id]=[cut.stop,cut.last,...summary(earlier)];
 }
 for(const [k,rows] of Object.entries(archive)){
   const available=result.coverage[k];
   if(!available)continue;
   const dist=rows.find(x=>x[7]===1)[1];
   const measured=Math.max(...available.map(x=>x[2]));
   const insufficient={};
   if(measured!==dist)insufficient.event=[measured,dist];
   for(const [ref,n] of rows){
     if(!n)continue;
     const count=available.find(x=>x[0]===ref)?.[1]??0;
     if(count<.9*n)insufficient[ref]=[count,n];
   }
   if(Object.keys(insufficient).length)bad[k]=insufficient;
 }
 return {slots,prefix,bad,messages};
}

export function render({slots,prefix,bad}){
 const body=a=>'{\n'+Object.entries(a).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}';
 return '// Generated by tools/pace27.mjs. Measured values only.\nexport const slots='+body(slots)+';\nexport const prefix='+body(prefix)+';\nexport const bad='+body(bad)+';\n';
}

const file=rel=>new URL('../'+rel,import.meta.url);
const json=rel=>JSON.parse(readFileSync(file(rel)));
const digest=x=>createHash('sha1').update('blob '+x.length+'\0').update(x).digest('hex');
export function run(){
  const [csv,root]=process.argv.slice(2);
  assert(csv&&root,'Supply the RaceData CSV directory and the session folder');
  const data=JSON.parse(gunzipSync(readFileSync(file('docs/archive.json.gz'))));
  const refs=new Map(data.drivers.map(d=>[d.name,d.ref]));
  const archive={};
  for(const [year,round,,,,rows] of data.races)if(year>=1982){
    archive[year+':'+round]=rows.map(r=>[refs.get(r[0]),r[5],null,null,null,null,null,+r[4]]);
  }
  const sources=json('research27/pace-sources.json');
  const session=k=>{
    if(!sources[k])return null;
    const [name,sha]=sources[k];
    const raw=readFileSync(resolve(root,k.slice(0,4),name,'Race','session_laptimes.json'));
    assert(digest(raw)===sha||digest(Buffer.concat([raw,Buffer.from('\n')]))===sha,'Unexpected timing source '+k);
    return JSON.parse(raw);
  };
  const read=(name,cb)=>{
    const rows=readFileSync(resolve(csv,name+'.csv'),'utf8');
    for(const [line] of rows.matchAll(/[^\n\r]+/g))cb(line);
  };
  const result=measure27(read,session,json('research25/rondeselectie.json'));
  assert.equal(result.metadata.length,Object.keys(sources).length);
  for(const [key,n,count] of result.metadata)assert.deepEqual([n,count],sources[key].slice(2),key);
  const output=summarize(result,windows26,archive);
  assert.deepEqual(output.messages,[]);
  const target=file('docs/paceRows27.mjs');
  if(process.argv.includes('--check'))assert.equal(readFileSync(target,'utf8').replaceAll('\r',''),render(output));
  else writeFileSync(target,render(output));
  console.log('Events, supplemental sources, full and partial summaries:',Object.keys(result.coverage).length,result.metadata.length,result.pairs.length,Object.keys(output.prefix).length);
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run();
