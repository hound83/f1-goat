// Build weather context from the 2.8 observations and frozen race timing mirrors.
// The third argument is a pristine 2.7 checkout (see weer.md).
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {score} from '../tools/pace27.mjs';
const file=p=>new URL('../'+p,import.meta.url);
const json=f=>JSON.parse(readFileSync(f));
const [wxFile,root,repo]=process.argv.slice(2);
assert(wxFile&&root&&repo,'node research28/weer-build.mjs <weer.json> <timing-root> <2.7 checkout>');
const wx=json(wxFile),src=json(file('research27/pace-sources.json'));
const read=p=>JSON.parse(gunzipSync(readFileSync(resolve(repo,'docs',p+'.json.gz'))));
const {compute}=await import(pathToFileURL(resolve(repo,'docs/model.mjs')));
const {entries}=compute({...read('archive-27'),incidents:json(resolve(repo,'docs/incidenten.json')),facts25:json(resolve(repo,'docs/feiten27.json')),measurements25:read('meting-25'),fit:read('fit-27'),context24:read('context-27')});
const summary={},data=[];
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const clock=t=>Math.round(t*1000);
const median=xs=>score(xs.map(t=>[t]),0);
const strict=xs=>xs.filter(x=>x[1]<=7&&!x[2]&&!x[3]);
function readLaps(row){
  const [gp,sha]=src[row.key];
  assert.equal(gp,row.name);
  const local=resolve(root,row.key.replace(':','-')+'.json');
  if(existsSync(local)&&process.argv.includes('--projection'))return json(local);
  const raw=readFileSync(resolve(root,row.key.slice(0,4),gp,'Race','session_laptimes.json'));
  const hash=s=>createHash('sha1').update('blob '+s.length+'\0').update(s).digest('hex');
  assert(hash(raw)===sha||hash(Buffer.concat([raw,Buffer.from('\n')]))===sha,row.key);
  return JSON.parse(raw);
}
for(const row of wx.rows){
  const {name,key,ok,rain,allMessages}=row;
  const n=rain.length,yes=sum(rain.map(x=>x[1])),changes=rain.filter((x,i)=>i>0&&x[1]!==rain[i-1][1]).length;
  summary[key]=[name,+ok,n,yes,changes,allMessages];
  if(!ok||!yes)continue;
  const times=readLaps(row),flags=new Map(rain.map(([t,v])=>[clock(t),v]));
  const rows=entries.filter(e=>e.year+':'+e.round===key);
  const result={},allLaps={},starts={},neutral=new Set();
  for(let i=0;i<times.lap.length;i++){
    const no=+times.dNum[i],l=+times.lap[i],start=clock(times.lST[i]),end=clock(times.sesT[i]),time=clock(times.time[i]);
    if(!(l>0&&start>0&&end>start))continue;
    (starts[l]??=[]).push([start,no]);
    // One restart-buffer lap after a safety car, virtual safety car or red flag.
    if(/[4567]/.test(times.status[i])){neutral.add(l);neutral.add(l+1)}
    if(l<3||times.status[i]!=='1'||!times.iacc[i]||times.ff1G[i]||times.del[i]||
      Number.isFinite(times.pin[i])||Number.isFinite(times.pout[i])||!(time>0)||
      Math.abs((end-start)-time)>50||!(times.life[i]>0)||
      !/^(?:SOFT|MEDIUM|HARD|WET|INTERMEDIATE|HYPERSOFT|ULTRASOFT|SUPERSOFT|SUPERHARD)$/.test(times.compound[i]))continue;
    // Require at least one active measurement inside each lap. No nearest-neighbour imputation.
    const obs=clock(times.wT[i]);
    if(obs<start||obs>=end||flags.get(obs)!==+times.wR[i])continue;
    const scans=rain.filter(([t])=>clock(t)>=start&&clock(t)<end);
    if(!scans.length||scans.some(([,v])=>v!==flags.get(obs)))continue;
    (allLaps[l]??=[]).push(time);
    const driver=result[no]??={};
    if(driver[l])throw new Error('Duplicate lap '+key+' '+no+' '+l);
    driver[l]={time,compound:times.compound[i],life:times.life[i],rain:flags.get(obs),start,end};
  }
  const traffic={};
  for(const [lap,list] of Object.entries(starts)){
    if(list.length<6)continue;
    list.sort((a,b)=>a[0]-b[0]);traffic[lap]={};
    list.forEach(([start,no],i)=>{traffic[lap][no]=i>0&&start-list[i-1][0]<1500});
  }
  const field={};
  for(const [l,ts] of Object.entries(allLaps))if(!neutral.has(+l)&&ts.length>=6)field[l]=median(ts);
  const pairs=[];
  for(const a of rows){
    if(!a.teammate||a.ref>=a.teammate||a.duelMode25!=='tempo'||!Number.isFinite(a.gap26)||a.duelBlocked||a.excluded23||a.partial26)continue;
    const b=rows.find(x=>x.ref===a.teammate);
    if(!b||b.teammate!==a.ref||b.duelMode25!=='tempo'||b.gap26!==-a.gap26||b.duelBlocked||b.excluded23||b.partial26||a.entrant!==b.entrant)continue;
    const xs=[];
    for(const [l,mid] of Object.entries(field)){
      const x=result[a.number]?.[l],y=result[b.number]?.[l];
      if(!x||!y||x.rain!==y.rain||Math.min(x.end,y.end)<=Math.max(x.start,y.start)||l>row.reportedLaps)continue;
      if(Math.min(x.time,y.time)<.90*mid||Math.max(x.time,y.time)>1.08*mid)continue;
      if(traffic[l]?.[a.number]==null||traffic[l]?.[b.number]==null)continue;
      const trafficDiff=traffic[l][a.number]!==traffic[l][b.number];
      xs.push([+((200*(y.time-x.time)/(x.time+y.time)).toFixed(6)),Math.abs(x.life-y.life),+(x.compound!==y.compound),+trafficDiff,x.rain,+l]);
    }
    if(!xs.length)continue;
    data.push([key,a.ref,b.ref,xs]);
    const split=v=>{
      const sample=strict(xs).filter(x=>x[4]===v);
      return sample.length>=4?[sample.length,+score(sample,0).toFixed(4)]:null;
    };
    const wet=split(1),dry=split(0);
    if(wet||dry)pairs.push([a.ref,b.ref,wet,dry]);
  }
  if(pairs.length)summary[key].push(pairs);
}
const write=(p,s)=>process.argv.includes('--check')?assert.equal(readFileSync(file(p),'utf8').replaceAll('\r',''),s,p):writeFileSync(file(p),s);
write('research28/weer-proef.json','[\n'+data.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
write('docs/weatherRows28.mjs','// TracingInsights. Derived active-session observations. See research28/weer.md.\nexport const weatherRefs28='+JSON.stringify(wx.commits)+';\nexport const weatherRows28={\n'+Object.entries(summary).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n};\n');
console.log(data.length,sum(data.map(x=>x[3].length)),summary['2024:21']);
